/**
 * Milestones — fixed plot beats triggered at specific rounds.
 *
 * Unlike normal events:
 *   • Triggered by round number, not by deck draw.
 *   • Each plays a cutscene before the choice.
 *   • Some have 3 options instead of 2 (e.g. M3).
 *   • Always overrides the regular deck for that round.
 */

import type { Effects, Key } from "./events";

export interface MilestoneChoice {
  label: string;
  e: Effects;
  res: string;
}

export interface Milestone {
  id: string;
  /** The round on which this fires (1-indexed). */
  round: number;
  /** Cutscene id to play before the card appears. */
  cutscene: string;
  /** Heading shown above the card. */
  chapter: string;
  /** Speaker / source. */
  role: string;
  tag: string;
  icon: string;
  /** Card text. */
  text: string;
  /** 2 or 3 choices. */
  choices: MilestoneChoice[];
}

export const MILESTONES: Milestone[] = [
  /* ---------------- M1 · Inauguration (Round 1) ---------------- */
  {
    id: "M1",
    round: 1,
    cutscene: "A1",
    chapter: "Year 01 · Inauguration",
    role: "Senior Inspector",
    tag: "Mainland Authority",
    icon: "🕴️",
    text: "The Inspector hands you the keys. 'Twenty years. Don't let it sink. What's your guiding line?'",
    choices: [
      { label: "I'll keep it growing.",  e: { econ: +5, eco: -2 }, res: "A pragmatist's start. The chamber will be pleased." },
      { label: "I'll keep them happy.",  e: { trust: +5, econ: -2 }, res: "A humanist's start. Residents take note." },
    ],
  },

  /* ---------------- M2 · Rising Tides (Round 7) ---------------- */
  {
    id: "M2",
    round: 7,
    cutscene: "B1",
    chapter: "Year 07 · Rising Tides",
    role: "Engineer Wang",
    tag: "Civic Works Brigade",
    icon: "👷",
    text: "Half the platform reports unusual readings. We need to act now — or pretend we didn't see it.",
    choices: [
      { label: "Fund a full investigation",  e: { eco: +8, econ: -12, trust: +5 }, res: "The teams find — and contain — three early failures. Costly, but right." },
      { label: "Localise + monitor only",     e: { econ: +3, eco: -3, trust: -3 }, res: "Money saved. The readings keep climbing, quietly." },
    ],
  },

  /* ---------------- M3 · Fork in the Sea (Round 14) ---------------- */
  {
    id: "M3",
    round: 14,
    cutscene: "B2",
    chapter: "Year 14 · Fork in the Sea",
    role: "Mainland Emissary",
    tag: "Tripartite Council",
    icon: "📜",
    text: "An emissary arrives with three offers. Algaetopia will become known by whichever you choose.",
    choices: [
      { label: "Industrial partnership",  e: { econ: +18, eco: -10, cult: -5 }, res: "Algaetopia signs the harbour deal. Profits surge; some old residents pack up." },
      { label: "Cultural exchange",        e: { cult: +15, econ: -5, trust: +8 }, res: "Algaetopia opens its halls. Lanterns multiply across the canopy." },
      { label: "Full autonomy",            e: { eco: +10, trust: +10, econ: -12 }, res: "Algaetopia declines all three offers — and trusts itself. Slow, but proud." },
    ],
  },

  /* ---------------- M4 · Final Audit (Round 20) ---------------- */
  {
    id: "M4",
    round: 20,
    cutscene: "B3",
    chapter: "Year 20 · Final Audit",
    role: "Senior Inspector",
    tag: "Mainland Authority",
    icon: "🕴️",
    text: "The Inspector is here. Show them what you built.",
    choices: [
      // M4 doesn't really have a player choice — both options just confirm,
      // and the engine immediately rolls into the ending judgement.
      { label: "Present everything", e: {}, res: "You stand. The audit begins." },
    ],
  },
];

export const MILESTONE_BY_ROUND: Record<number, Milestone> =
  Object.fromEntries(MILESTONES.map(m => [m.round, m]));

/** Used by the engine to know if a milestone exists at this round. */
export function getMilestone(round: number): Milestone | null {
  return MILESTONE_BY_ROUND[round] ?? null;
}

/** Map an event id to a cutscene id (for special events that should
 *  trigger a one-shot cinematic before / instead of the normal card). */
export const EVENT_CUTSCENE: Record<string, string> = {
  // Crisis cards get a brief intro cinematic
  eco_bloom:   "C1",
  cri_typhoon: "C2",
  econ_invest: "C3",
  cult_park:   "C4",
  eco_reserve: "C5",
  // Character-driven specials
  cult_letter:           "D1",
  cri_engineer_save:     "D2",
  econ_investor_return:  "D3",
};

export type { Key };
