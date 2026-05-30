import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useGame } from "../state/store";
import { loadCollection } from "../state/collection";
import { Stage } from "./Stage";
import { CUTSCENES } from "../data/cutscenes";
import { EVENTS, ENDINGS } from "../data/events";
import { CornerBracketsLite } from "./icons-extra";
import { ScreenTitle } from "./ui-frames";

const HUD_CYAN = "#25fff6";

type Tab = "events" | "cutscenes" | "endings";

/** Cards that are part of the "story collection" (one-shots). */
const STORY_EVENT_IDS = [
  "cult_letter",
  "cri_engineer_save",
  "econ_investor_return",
  "cri_protest",
  "eco_whale",
  "cult_youth",
  "hi_econ",
  "hi_eco",
  "hi_cult",
  "hi_trust",
  "chain_strike",
  "chain_capital_demands",
  "chain_dead_zone",
  "chain_overcrowding",
  "chain_whistleblower",
];

/** Cutscene ids in display order. */
const CUTSCENE_IDS = [
  "A1",
  "B1", "B2", "B3",
  "C1", "C2", "C3", "C4", "C5",
  "D1", "D2", "D3",
  "end_perfect",
  "end_best_eco", "end_best_econ", "end_best_cult", "end_best_trust",
  "end_eco_low", "end_eco_high",
  "end_econ_low", "end_econ_high",
  "end_cult_low", "end_cult_high",
  "end_trust_low", "end_trust_high",
  "end_legacy", "end_exodus", "end_revolution",
];

/** Ending keys in display order. */
const ENDING_IDS = [
  "perfect",
  "best_eco", "best_econ", "best_cult", "best_trust",
  "eco_low", "eco_high",
  "econ_low", "econ_high",
  "cult_low", "cult_high",
  "trust_low", "trust_high",
  "legacy", "exodus", "revolution",
];

const ENDING_HINTS: Record<string, string> = {
  perfect:    "Keep all four pillars in the safe band right to year 20.",
  best_eco:   "Survive 20 years with Ecology as your strongest pillar.",
  best_econ:  "Survive 20 years with Economy as your strongest pillar.",
  best_cult:  "Survive 20 years with Culture as your strongest pillar.",
  best_trust: "Survive 20 years with Trust as your strongest pillar.",
  eco_low:    "Let Ecology touch the floor. The bloom takes the city.",
  eco_high:   "Push Ecology to the ceiling. Pristine — and lifeless.",
  econ_low:   "Let Economy touch the floor. The lights go out.",
  econ_high:  "Push Economy to the ceiling. The neon takes everything.",
  cult_low:   "Let Culture touch the floor. The plazas go silent.",
  cult_high:  "Push Culture to the ceiling. The temples seal up.",
  trust_low:  "Let Trust touch the floor. They recall you.",
  trust_high: "Push Trust to the ceiling. The faith bubble cracks.",
  legacy:     "Reach year 20 with all four pillars in the safe band, plus high Trust and Culture.",
  exodus:     "Reach year 20, but with two or more pillars near the floor.",
  revolution: "Survive low Trust for many crisis rounds — they take their power back peacefully.",
};

export function AchievementsScreen() {
  const toMenu = useGame(s => s.toMenu);
  const [tab, setTab] = useState<Tab>("events");

  // Read collection once on mount; will refresh whenever this screen is opened
  // (it's mounted/unmounted per visit because of AnimatePresence in App.tsx).
  const collection = useMemo(() => loadCollection(), []);

  const totals = {
    events:    { have: collection.storyEventsSeen.length, total: STORY_EVENT_IDS.length },
    cutscenes: { have: collection.cutscenesSeen.length, total: CUTSCENE_IDS.length },
    endings:   { have: collection.endingsUnlocked.length, total: ENDING_IDS.length },
  };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Stage background="radial-gradient(ellipse 1400px 800px at 50% 30%, #0a3b48 0%, #04121a 80%)">
        {/* faint hex grid */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(255,255,255,0.6) 1px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* slow scan-line */}
        <div className="absolute pointer-events-none scan-down-slow" style={{ left: 0, top: 0, width: "100%", height: 240 }} />

        {/* Header — big bg ghost title + foreground hero title */}
        <div className="absolute" style={{ left: 80, top: 50 }}>
          <ScreenTitle
            kicker="ALGAETOPIA · ARCHIVE"
            title="Achievements"
            subtitle="Everything you've witnessed across all runs."
          />
        </div>

        {/* Back button */}
        <button
          onClick={toMenu}
          className="absolute px-5 py-2 text-[12px] tracking-[0.4em] text-white/85 transition hover:text-white data-card"
          style={{
            left: 80, top: 220,
            border: `1px solid ${HUD_CYAN}66`,
            background: "rgba(0,0,0,0.4)",
            borderRadius: 2,
          }}
        >
          ← BACK
        </button>

        {/* Tab bar */}
        <div
          className="absolute flex gap-2"
          style={{ right: 80, top: 100 }}
        >
          {([
            { id: "events"    as Tab, label: "Story Events" },
            { id: "cutscenes" as Tab, label: "Cinematics" },
            { id: "endings"   as Tab, label: "Endings" },
          ]).map(t => {
            const active = tab === t.id;
            const totals_ = totals[t.id];
            const pct = Math.round((totals_.have / totals_.total) * 100);
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="relative px-5 py-3 text-[12px] tracking-[0.3em] transition data-card"
                style={{
                  background: active ? `${HUD_CYAN}22` : "rgba(8,28,36,0.6)",
                  border: `1px solid ${active ? HUD_CYAN : `${HUD_CYAN}55`}`,
                  color: active ? HUD_CYAN : "white",
                  fontWeight: 500,
                  borderRadius: 2,
                  minWidth: 180,
                }}
              >
                <div className="flex items-center justify-between gap-3">
                  <span>{t.label.toUpperCase()}</span>
                  <span className="text-[10px] opacity-70">{totals_.have}/{totals_.total}</span>
                </div>
                {/* progress bar */}
                <div className="mt-2 h-[2px] bg-white/10 relative overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
                    className="absolute inset-y-0 left-0"
                    style={{ background: active ? HUD_CYAN : `${HUD_CYAN}77`, boxShadow: active ? `0 0 6px ${HUD_CYAN}` : "none" }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Body — grid of cards */}
        <div
          className="absolute overflow-y-auto archive-scroll"
          style={{ left: 80, right: 80, top: 290, bottom: 80 }}
        >
          {tab === "events" && (
            <EventGrid seen={collection.storyEventsSeen} ids={STORY_EVENT_IDS} />
          )}
          {tab === "cutscenes" && (
            <CutsceneGrid seen={collection.cutscenesSeen} ids={CUTSCENE_IDS} />
          )}
          {tab === "endings" && (
            <EndingGrid seen={collection.endingsUnlocked} ids={ENDING_IDS} />
          )}
        </div>
      </Stage>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  Grids                                                              */
/* ------------------------------------------------------------------ */

function ItemCard({
  unlocked,
  title,
  subtitle,
  hint,
}: {
  unlocked: boolean;
  title: string;
  subtitle?: string;
  hint?: string;
}) {
  return (
    <div
      className="relative p-5"
      style={{
        background: unlocked
          ? "linear-gradient(180deg, rgba(8,30,38,0.92) 0%, rgba(4,18,26,0.95) 100%)"
          : "rgba(8,18,24,0.55)",
        border: `1px solid ${unlocked ? `${HUD_CYAN}55` : "rgba(120,140,150,0.20)"}`,
        borderRadius: 4,
        boxShadow: unlocked
          ? `0 4px 24px rgba(0,0,0,0.45), inset 0 0 24px ${HUD_CYAN}0d`
          : "none",
        minHeight: 120,
      }}
    >
      {unlocked && <CornerBracketsLite accent={HUD_CYAN} />}

      <div
        className="text-[10px] tracking-[0.4em] mb-2"
        style={{ color: unlocked ? HUD_CYAN : "rgba(150,165,170,0.55)", fontWeight: 500 }}
      >
        {unlocked ? "▸ UNLOCKED" : "▢ LOCKED"}
      </div>

      <div
        className="mb-1"
        style={{
          fontFamily: "Sora",
          fontWeight: 700,
          fontSize: 18,
          color: unlocked ? "white" : "rgba(180,190,195,0.45)",
          letterSpacing: "0.02em",
        }}
      >
        {unlocked ? title : "???"}
      </div>

      {subtitle && (
        <div className="text-[12px]" style={{ color: unlocked ? "rgba(220,240,240,0.75)" : "rgba(150,160,165,0.4)", fontWeight: 300 }}>
          {unlocked ? subtitle : "—"}
        </div>
      )}

      {hint && !unlocked && (
        <div className="mt-3 text-[11px] italic" style={{ color: "rgba(140,180,180,0.55)" }}>
          Hint: {hint}
        </div>
      )}
    </div>
  );
}

function EventGrid({ seen, ids }: { seen: string[]; ids: string[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 pb-8">
      {ids.map(id => {
        const ev = EVENTS.find(e => e.id === id);
        const unlocked = seen.includes(id);
        if (!ev) return null;
        return (
          <ItemCard
            key={id}
            unlocked={unlocked}
            title={`${ev.icon}  ${ev.role}`}
            subtitle={unlocked ? ev.text.slice(0, 110) + (ev.text.length > 110 ? "…" : "") : undefined}
            hint={!unlocked ? "Encounter this character during a run." : undefined}
          />
        );
      })}
    </div>
  );
}

function CutsceneGrid({ seen, ids }: { seen: string[]; ids: string[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 pb-8">
      {ids.map(id => {
        const cs = CUTSCENES[id];
        const unlocked = seen.includes(id);
        if (!cs) return null;
        return (
          <ItemCard
            key={id}
            unlocked={unlocked}
            title={`[${id}]  ${cs.title}`}
            subtitle={unlocked ? cs.subtitle : undefined}
            hint={!unlocked ? "Trigger this scene during a run." : undefined}
          />
        );
      })}
    </div>
  );
}

function EndingGrid({ seen, ids }: { seen: string[]; ids: string[] }) {
  return (
    <div className="grid grid-cols-3 gap-4 pb-8">
      {ids.map(id => {
        const e = ENDINGS[id];
        const unlocked = seen.includes(id);
        if (!e) return null;
        return (
          <ItemCard
            key={id}
            unlocked={unlocked}
            title={`${e.badge}  ${e.title}`}
            subtitle={unlocked ? e.desc : undefined}
            hint={!unlocked ? ENDING_HINTS[id] : undefined}
          />
        );
      })}
    </div>
  );
}
