/**
 * Game state — Zustand store + engine.
 *
 * Phases:
 *   menu         → main menu
 *   cutscene     → playing a video / placeholder overlay
 *   milestone    → showing a milestone card (after its cutscene)
 *   playing      → showing a normal event card
 *   result       → showing the result-text after a choice
 *   ending       → final report card
 *
 * The engine plays cutscenes by:
 *   1) setting `pendingAfterCutscene` to the next phase to enter
 *   2) setting `phase = "cutscene"` and `cutsceneId = "..."`
 *   3) when the overlay finishes (or is skipped), `endCutscene()` is
 *      called which advances to `pendingAfterCutscene`.
 */

import { create } from "zustand";
import { CFG, ENDINGS, EVENTS, KEYS, type GameEvent, type Key } from "../data/events";
import { EVENT_CUTSCENE, getMilestone, type Milestone } from "../data/milestones";
import { recordSeen } from "./collection";
import { loadSave, writeSave, clearSave, hasSave, type SaveData } from "./saveSlot";

export type Phase = "menu" | "achievements" | "database" | "intro" | "cutscene" | "milestone" | "playing" | "result" | "ending";

/** A pending chain trigger — fires when round >= triggerRound. */
interface PendingChain {
  id: string;
  triggerRound: number;
}

interface GameState {
  /* pillars */
  eco: number;
  econ: number;
  cult: number;
  trust: number;
  round: number;

  /* runtime */
  phase: Phase;
  deck: string[];
  current: GameEvent | null;
  milestone: Milestone | null;
  cutsceneId: string | null;
  /** what phase to switch to once the current cutscene ends */
  pendingAfterCutscene: Phase | null;
  lastDeltas: Partial<Record<Key, number>> | null;
  lastResult: string | null;
  endingKey: string | null;
  /** count of how many times trust dropped below 20 — used for revolution ending */
  trustCrisisCount: number;
  /** Cards seen recently — used to dampen repeats in weighted draw. */
  recentSeen: string[];
  /**
   * Special / one-shot cards that have already fired this run.
   * Includes:
   *   • all `cond`-gated storyline cards (cult_letter, cri_engineer_save, …)
   *   • all `cond`-gated high-pillar warnings (hi_eco, hi_econ, …)
   *   • all chain consequence cards
   * These NEVER repeat within a single run.
   */
  seenSpecial: string[];
  /** Queued chain consequences waiting to fire. */
  pendingChains: PendingChain[];

  /* actions */
  /** Start a brand-new run (overwrites any existing save). */
  start: () => void;
  /** Resume from the saved slot. No-op + falls through to start() if no save. */
  continueGame: () => void;
  /** Manually persist the current state to the save slot. */
  saveNow: () => void;
  /** Whether a save is currently on disk. Cheap to call (touches localStorage). */
  hasSave: () => boolean;
  /** Read the saved round/year for the menu summary; null if no save. */
  saveSummary: () => { round: number; year: number; savedAt: number } | null;
  toMenu: () => void;
  openAchievements: () => void;
  openDatabase: () => void;
  /** Dismiss the intro briefing → land on milestone M1. */
  finishIntro: () => void;
  choose: (side: "L" | "R") => void;
  /** Called when a milestone choice button is clicked (variable index). */
  chooseMilestone: (index: number) => void;
  advance: () => void;
  endCutscene: () => void;
}

/** Build a SaveData snapshot from current state. */
function snapshot(s: GameState): SaveData {
  return {
    v: 1,
    savedAt: Date.now(),
    eco: s.eco,
    econ: s.econ,
    cult: s.cult,
    trust: s.trust,
    round: s.round,
    deck: s.deck,
    recentSeen: s.recentSeen,
    seenSpecial: s.seenSpecial,
    pendingChains: s.pendingChains,
    trustCrisisCount: s.trustCrisisCount,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(): string[] {
  // Exclude:
  //  • cond-only cards (high-pillar warnings)        — handled by pickCurrent
  //  • storyline cards with cond                     — handled by pickCurrent
  //  • chainOnly consequence cards                   — drawn only via chains
  return shuffle(
    EVENTS.filter(e => !e.cond && !e.chainOnly).map(e => e.id),
  );
}

/**
 * Draw the next card.
 * Priority:
 *   1) A pending chain consequence is due → forced draw.
 *   2) A storyline / high-pillar card is eligible → drawn from triggered set.
 *      ALL cond-gated cards are one-shot (filtered by `seenSpecial`).
 *   3) Otherwise weighted random from the regular deck:
 *      • cards in `recentSeen` (last 6 seen) get weight 0.15
 *      • everything else gets weight 1
 */
function pickCurrent(
  state: { eco: number; econ: number; cult: number; trust: number; round: number },
  deck: string[],
  recentSeen: string[],
  seenSpecial: string[],
  pendingChains: PendingChain[],
): { event: GameEvent; deck: string[]; consumedChainId: string | null } {
  // Priority 0 — chain consequences that have come due
  const dueChain = pendingChains.find(c => c.triggerRound <= state.round);
  if (dueChain) {
    const ev = EVENTS.find(e => e.id === dueChain.id);
    if (ev) return { event: ev, deck, consumedChainId: dueChain.id };
  }

  // Priority 1 — storyline / high-pillar conditional cards.
  // One-shot per run: anything in `seenSpecial` is permanently excluded.
  const triggered = EVENTS.filter(
    e =>
      e.cond &&
      !e.chainOnly &&
      !seenSpecial.includes(e.id) &&
      e.cond({ eco: state.eco, econ: state.econ, cult: state.cult, trust: state.trust }),
  );
  if (triggered.length) {
    const story = triggered.filter(e =>
      ["cult_letter", "cri_engineer_save", "econ_investor_return", "cri_protest", "eco_whale", "cult_youth"].includes(e.id),
    );
    const pool = story.length ? story : triggered;
    const ev = pool[Math.floor(Math.random() * pool.length)];
    return { event: ev, deck, consumedChainId: null };
  }

  // Priority 2 — weighted random from the regular deck
  let d = deck;
  if (!d.length) d = buildDeck();

  // Weight: cards seen recently get a heavy penalty so they almost never repeat.
  const weights = d.map(id => (recentSeen.includes(id) ? 0.15 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  let pickIdx = 0;
  for (let i = 0; i < d.length; i++) {
    r -= weights[i];
    if (r <= 0) { pickIdx = i; break; }
  }
  const id = d[pickIdx];
  const newDeck = [...d.slice(0, pickIdx), ...d.slice(pickIdx + 1)];
  const ev = EVENTS.find(e => e.id === id)!;
  return { event: ev, deck: newDeck, consumedChainId: null };
}

/** Cards which, once seen, must never repeat within the same run. */
function isOneShot(ev: GameEvent | null | undefined): boolean {
  if (!ev) return false;
  return Boolean(ev.cond) || Boolean(ev.chainOnly);
}

/**
 * Final ending judgement, with hidden / multi-condition endings.
 * Order matters — most specific first.
 */
function judgeFinalEnding(s: {
  eco: number; econ: number; cult: number; trust: number; round: number; trustCrisisCount: number;
}): string {
  const [lo, hi] = CFG.PERFECT_BAND;
  const allKeysInBand = KEYS.every(k => s[k] >= lo && s[k] <= hi);
  const lowCount = KEYS.filter(k => s[k] <= 10).length;

  // Hidden 1: legacy — perfect balance + high trust + high cult
  if (allKeysInBand && s.trust >= 80 && s.cult >= 80) return "legacy";

  // Hidden 2: exodus — survived to round 20 but with 2+ pillars near death
  if (s.round >= 18 && lowCount >= 2) return "exodus";

  // Hidden 3: revolution — survived but trust stayed low for a long time
  if (s.trust <= 20 && s.trustCrisisCount >= 5) return "revolution";

  // Standard
  if (allKeysInBand) return "perfect";
  let top: Key = KEYS[0];
  KEYS.forEach(k => { if (s[k] > s[top]) top = k; });
  return "best_" + top;
}

export const useGame = create<GameState>((set, get) => ({
  ...CFG.START,
  round: 1,
  phase: "menu",
  deck: [],
  current: null,
  milestone: null,
  cutsceneId: null,
  pendingAfterCutscene: null,
  lastDeltas: null,
  lastResult: null,
  endingKey: null,
  trustCrisisCount: 0,
  recentSeen: [],
  seenSpecial: [],
  pendingChains: [],

  start: () => {
    // Initial state + open with A1 cutscene → then milestone M1 (round 1)
    recordSeen("cutscenesSeen", "A1");
    clearSave(); // a brand-new run wipes the previous save
    set({
      ...CFG.START,
      round: 1,
      deck: buildDeck(),
      current: null,
      milestone: null,
      lastDeltas: null,
      lastResult: null,
      endingKey: null,
      trustCrisisCount: 0,
      recentSeen: [],
      seenSpecial: [],
      pendingChains: [],
      // play opening cutscene; afterwards we land on the intro briefing,
      // then the briefing transitions to milestone M1.
      cutsceneId: "A1",
      phase: "cutscene",
      pendingAfterCutscene: "intro",
    });
  },

  continueGame: () => {
    const save = loadSave();
    if (!save) {
      // No save → behave like start()
      get().start();
      return;
    }
    // Restore state and resume directly into a fresh card draw at the
    // saved round. No cutscene replay (player already saw it).
    const drawn = pickCurrent(
      { eco: save.eco, econ: save.econ, cult: save.cult, trust: save.trust, round: save.round },
      save.deck,
      save.recentSeen,
      save.seenSpecial,
      save.pendingChains,
    );
    if (isOneShot(drawn.event)) {
      recordSeen("storyEventsSeen", drawn.event.id);
    }
    set({
      eco: save.eco,
      econ: save.econ,
      cult: save.cult,
      trust: save.trust,
      round: save.round,
      deck: drawn.deck,
      recentSeen: [drawn.event.id, ...save.recentSeen].slice(0, 6),
      seenSpecial: isOneShot(drawn.event)
        ? [...save.seenSpecial, drawn.event.id]
        : save.seenSpecial,
      pendingChains: drawn.consumedChainId
        ? save.pendingChains.filter(c => c.id !== drawn.consumedChainId)
        : save.pendingChains,
      trustCrisisCount: save.trustCrisisCount,
      milestone: null,
      cutsceneId: null,
      pendingAfterCutscene: null,
      lastDeltas: null,
      lastResult: null,
      endingKey: null,
      current: drawn.event,
      phase: "playing",
    });
  },

  saveNow: () => {
    const st = get();
    // Don't save if we're not actively in a run
    if (st.phase === "menu" || st.phase === "ending" || st.phase === "achievements") return;
    writeSave(snapshot(st));
  },

  hasSave: () => hasSave(),

  saveSummary: () => {
    const s = loadSave();
    if (!s) return null;
    return { round: s.round, year: s.round, savedAt: s.savedAt };
  },

  toMenu: () =>
    set({
      phase: "menu",
      cutsceneId: null,
      pendingAfterCutscene: null,
      milestone: null,
      current: null,
    }),

  openAchievements: () => set({ phase: "achievements" }),
  openDatabase: () => set({ phase: "database" }),

  finishIntro: () => {
    const st = get();
    const m = getMilestone(st.round); // round=1 → M1
    if (m) {
      set({ phase: "milestone", milestone: m });
    } else {
      set({ phase: "playing" });
    }
  },

  endCutscene: () => {
    const st = get();
    const next = st.pendingAfterCutscene;
    if (next === "intro") {
      // A1 just finished — show the world-and-rules briefing
      set({ phase: "intro", cutsceneId: null, pendingAfterCutscene: null });
      return;
    }
    if (next === "milestone") {
      const m = getMilestone(st.round);
      if (m) {
        set({ phase: "milestone", milestone: m, cutsceneId: null, pendingAfterCutscene: null });
        return;
      }
      // no milestone? fall through to playing
    }
    if (next === "playing") {
      // current already prepared
      set({ phase: "playing", cutsceneId: null, pendingAfterCutscene: null });
      return;
    }
    if (next === "ending") {
      set({ phase: "ending", cutsceneId: null, pendingAfterCutscene: null });
      return;
    }
    // Default: try to draw a card
    const drawn = pickCurrent(
      { eco: st.eco, econ: st.econ, cult: st.cult, trust: st.trust, round: st.round },
      st.deck,
      st.recentSeen,
      st.seenSpecial,
      st.pendingChains,
    );
    // record permanent collection
    if (isOneShot(drawn.event)) {
      recordSeen("storyEventsSeen", drawn.event.id);
    }
    set({
      phase: "playing",
      current: drawn.event,
      deck: drawn.deck,
      cutsceneId: null,
      pendingAfterCutscene: null,
      recentSeen: [drawn.event.id, ...st.recentSeen].slice(0, 6),
      seenSpecial: isOneShot(drawn.event)
        ? [...st.seenSpecial, drawn.event.id]
        : st.seenSpecial,
      pendingChains: drawn.consumedChainId
        ? st.pendingChains.filter(c => c.id !== drawn.consumedChainId)
        : st.pendingChains,
    });
  },

  choose: (side) => {
    const st = get();
    if (st.phase !== "playing" || !st.current) return;

    const opt = side === "L" ? st.current.L : st.current.R;
    const next = { eco: st.eco, econ: st.econ, cult: st.cult, trust: st.trust };
    KEYS.forEach(k => {
      if (opt.e[k] != null) next[k] = next[k] + (opt.e[k] as number);
    });

    // Reigns-style death lines: any pillar at the extremes ends the run.
    let dead: string | null = null;
    for (const k of KEYS) {
      if (next[k] <= 5)  { next[k] = 0;   dead = `${k}_low`;  break; }
      if (next[k] >= 95) { next[k] = 100; dead = `${k}_high`; break; }
    }

    const trustCrisis = next.trust < 20 ? st.trustCrisisCount + 1 : st.trustCrisisCount;

    // Queue any chain consequences from this option
    const newChains: PendingChain[] = (opt.chain ?? []).map(c => ({
      id: c.id,
      triggerRound: st.round + c.afterRounds,
    }));
    const pendingChains = [...st.pendingChains, ...newChains];

    if (dead) {
      recordSeen("endingsUnlocked", dead);
      recordSeen("cutscenesSeen", `end_${dead}`);
      clearSave();
      set({
        ...next,
        lastDeltas: opt.e,
        lastResult: opt.res,
        phase: "cutscene",
        cutsceneId: `end_${dead}`,
        pendingAfterCutscene: "ending",
        endingKey: dead,
        trustCrisisCount: trustCrisis,
        pendingChains,
      });
      return;
    }

    set({
      ...next,
      lastDeltas: opt.e,
      lastResult: opt.res,
      phase: "result",
      trustCrisisCount: trustCrisis,
      pendingChains,
    });
    // Auto-save after every successful choice (post-resolution).
    get().saveNow();
  },

  chooseMilestone: (index) => {
    const st = get();
    if (st.phase !== "milestone" || !st.milestone) return;
    const m = st.milestone;
    const opt = m.choices[index];
    if (!opt) return;

    const next = { eco: st.eco, econ: st.econ, cult: st.cult, trust: st.trust };
    KEYS.forEach(k => {
      if (opt.e[k] != null) next[k] = next[k] + (opt.e[k] as number);
    });
    KEYS.forEach(k => {
      next[k] = Math.max(0, Math.min(100, next[k]));
    });

    // M4 → end of game; immediately judge ending and play ending cutscene
    if (m.id === "M4") {
      const endingKey = judgeFinalEnding({
        eco: next.eco, econ: next.econ, cult: next.cult, trust: next.trust,
        round: st.round, trustCrisisCount: st.trustCrisisCount,
      });
      recordSeen("endingsUnlocked", endingKey);
      recordSeen("cutscenesSeen", `end_${endingKey}`);
      clearSave();
      set({
        ...next,
        phase: "cutscene",
        cutsceneId: `end_${endingKey}`,
        pendingAfterCutscene: "ending",
        endingKey,
        milestone: null,
        lastDeltas: opt.e,
        lastResult: opt.res,
      });
      return;
    }

    // Other milestones → show result screen, then advance
    set({
      ...next,
      phase: "result",
      milestone: null,
      lastDeltas: opt.e,
      lastResult: opt.res,
      // attach the milestone speaker to `current` so the result card has a header
      current: {
        id: m.id, role: m.role, tag: m.tag, icon: m.icon,
        text: m.text,
        L: { label: "", e: {}, res: "" },
        R: { label: "", e: {}, res: "" },
      } as GameEvent,
    });
  },

  advance: () => {
    const st = get();
    const nextRound = st.round + 1;

    // Year 20 = milestone M4 (final audit) — handled differently:
    if (nextRound > CFG.MAX_ROUND) {
      const key = judgeFinalEnding({
        eco: st.eco, econ: st.econ, cult: st.cult, trust: st.trust,
        round: CFG.MAX_ROUND, trustCrisisCount: st.trustCrisisCount,
      });
      recordSeen("endingsUnlocked", key);
      recordSeen("cutscenesSeen", `end_${key}`);
      clearSave();
      set({
        round: CFG.MAX_ROUND,
        phase: "cutscene",
        cutsceneId: `end_${key}`,
        pendingAfterCutscene: "ending",
        endingKey: key,
      });
      return;
    }

    // Milestone? play its cutscene first, then enter milestone phase
    const milestone = getMilestone(nextRound);
    if (milestone) {
      recordSeen("cutscenesSeen", milestone.cutscene);
      set({
        round: nextRound,
        phase: "cutscene",
        cutsceneId: milestone.cutscene,
        pendingAfterCutscene: "milestone",
      });
      return;
    }

    // Regular round — pick a card; if it has a special cutscene, play that first
    const drawn = pickCurrent(
      { eco: st.eco, econ: st.econ, cult: st.cult, trust: st.trust, round: nextRound },
      st.deck,
      st.recentSeen,
      st.seenSpecial,
      st.pendingChains,
    );
    const event = drawn.event;
    const d2 = drawn.deck;
    const cs = EVENT_CUTSCENE[event.id] ?? null;

    // Persistent collection
    if (isOneShot(event)) recordSeen("storyEventsSeen", event.id);
    if (cs) recordSeen("cutscenesSeen", cs);

    const recentSeen = [event.id, ...st.recentSeen].slice(0, 6);
    const seenSpecial = isOneShot(event)
      ? [...st.seenSpecial, event.id]
      : st.seenSpecial;
    const pendingChains = drawn.consumedChainId
      ? st.pendingChains.filter(c => c.id !== drawn.consumedChainId)
      : st.pendingChains;

    if (cs) {
      set({
        round: nextRound,
        deck: d2,
        current: event,
        lastDeltas: null,
        lastResult: null,
        phase: "cutscene",
        cutsceneId: cs,
        pendingAfterCutscene: "playing",
        recentSeen,
        seenSpecial,
        pendingChains,
      });
    } else {
      set({
        round: nextRound,
        deck: d2,
        current: event,
        lastDeltas: null,
        lastResult: null,
        phase: "playing",
        recentSeen,
        seenSpecial,
        pendingChains,
      });
    }
    // Auto-save the new round (player has just confirmed advancement).
    get().saveNow();
  },
}));

export { ENDINGS };
