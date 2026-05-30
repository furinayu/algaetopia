/**
 * Cutscene metadata.
 *
 * Each cutscene corresponds to one AI-generated MP4 placed at
 *   /public/cutscenes/<file>.mp4
 *
 * If the file is missing the engine falls back to a still-image
 * placeholder + 3-second timed overlay so gameplay never breaks.
 */

export interface Cutscene {
  /** Unique id, also used as the file basename (A1.mp4 etc). */
  id: string;
  /** Title shown if the video is missing. */
  title: string;
  /** Short description shown under the title. */
  subtitle: string;
  /** Approximate duration in ms — used as the placeholder timer. */
  durationMs: number;
  /** Tint applied to the placeholder background. */
  tint?: "calm" | "crisis" | "warm" | "victory" | "defeat";
}

export const CUTSCENES: Record<string, Cutscene> = {
  /* ---------- A. Opening ---------- */
  A1: {
    id: "A1",
    title: "Welcome to Algaetopia",
    subtitle: "2060 · Twenty years. Four pillars. One choice at a time.",
    durationMs: 8000,
    tint: "calm",
  },

  /* ---------- B. Chapter transitions ---------- */
  B1: {
    id: "B1",
    title: "Year 07 · Rising Tides",
    subtitle: "The first ripples appear.",
    durationMs: 5000,
    tint: "crisis",
  },
  B2: {
    id: "B2",
    title: "Year 14 · Fork in the Sea",
    subtitle: "The course is set. The community can still steer — but only just.",
    durationMs: 5500,
    tint: "calm",
  },
  B3: {
    id: "B3",
    title: "Year 20 · Final Audit",
    subtitle: "The audit begins.",
    durationMs: 4500,
    tint: "crisis",
  },

  /* ---------- C. Crisis / event ---------- */
  C1: { id: "C1", title: "Algal Bloom Detected", subtitle: "Toxic green tides at the horizon.", durationMs: 4500, tint: "crisis" },
  C2: { id: "C2", title: "Super-Typhoon Approaches", subtitle: "Storm wall on the horizon.", durationMs: 4500, tint: "crisis" },
  C3: { id: "C3", title: "Capital Takes the Plaza", subtitle: "Glass towers grow overnight.", durationMs: 4500, tint: "crisis" },
  C4: { id: "C4", title: "Memory Park Bloom", subtitle: "Paper boats drift to the sea.", durationMs: 5000, tint: "warm" },
  C5: { id: "C5", title: "Reserve Designated", subtitle: "Whales and birds return.", durationMs: 5000, tint: "calm" },

  /* ---------- D. Character spotlights ---------- */
  D1: { id: "D1", title: "Grandma Lin's Letter", subtitle: "She writes by lamplight.", durationMs: 5500, tint: "warm" },
  D2: { id: "D2", title: "Engineer Wang's Climb", subtitle: "Alone on the spire, in the storm.", durationMs: 5500, tint: "crisis" },
  D3: { id: "D3", title: "The Investor's Return", subtitle: "Black helicopter on the platform.", durationMs: 5500, tint: "crisis" },

  /* ---------- E. Endings ---------- */
  end_perfect:    { id: "end_perfect",    title: "Symbiotic Algaetopia",       subtitle: "Four pillars in long-term balance.",                durationMs: 7000, tint: "victory" },
  end_best_eco:   { id: "end_best_eco",   title: "Emerald Home",                subtitle: "Whales pass beneath the city.",                     durationMs: 7000, tint: "victory" },
  end_best_econ:  { id: "end_best_econ",  title: "Prosperous Harbour",          subtitle: "Cargo lit warm at the dock.",                       durationMs: 7000, tint: "victory" },
  end_best_cult:  { id: "end_best_cult",  title: "Cultural Renaissance",        subtitle: "A festival paints the sky with lanterns.",          durationMs: 7000, tint: "victory" },
  end_best_trust: { id: "end_best_trust", title: "Community of Warmth",         subtitle: "Generations plant algae together.",                  durationMs: 7000, tint: "victory" },

  end_eco_low:    { id: "end_eco_low",    title: "Algal Bloom Unleashed",       subtitle: "Toxic emerald swallows the city.",                  durationMs: 6000, tint: "defeat" },
  end_eco_high:   { id: "end_eco_high",   title: "Silent Reserve",              subtitle: "Pristine, lifeless water.",                          durationMs: 6000, tint: "defeat" },
  end_econ_low:   { id: "end_econ_low",   title: "Fiscal Collapse",             subtitle: "Lights flicker out across the platform.",            durationMs: 6000, tint: "defeat" },
  end_econ_high:  { id: "end_econ_high",  title: "Capital Unbound",             subtitle: "Neon swallows the plaza.",                           durationMs: 6000, tint: "defeat" },
  end_cult_low:   { id: "end_cult_low",   title: "Cultural Wasteland",          subtitle: "Empty plazas and silent halls.",                     durationMs: 6000, tint: "defeat" },
  end_cult_high:  { id: "end_cult_high",  title: "Cultural Island Sealed",      subtitle: "A frozen museum.",                                   durationMs: 6000, tint: "defeat" },
  end_trust_low:  { id: "end_trust_low",  title: "Trust Collapse — Recalled",   subtitle: "Banners and torches at the square.",                 durationMs: 6000, tint: "defeat" },
  end_trust_high: { id: "end_trust_high", title: "Faith Bubble",                subtitle: "The statue cracks.",                                 durationMs: 6000, tint: "defeat" },

  /* ---------- Hidden endings ---------- */
  end_legacy:     { id: "end_legacy",     title: "The Torch Passes",            subtitle: "Algaetopia no longer needs you — but remembers.",    durationMs: 8000, tint: "victory" },
  end_exodus:     { id: "end_exodus",     title: "Letters Left Behind",         subtitle: "Most said: thank you for trying.",                   durationMs: 7000, tint: "warm" },
  end_revolution: { id: "end_revolution", title: "Council of the People",       subtitle: "Twenty hard years — but they let you walk away.",    durationMs: 7000, tint: "warm" },
};
