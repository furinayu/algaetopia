/**
 * Algaetopia — single save slot.
 *
 * Stored in localStorage under `algaetopia.save.v1`.
 * Auto-saved after every choice; can also be saved manually via the
 * SAVE button in the top-right of the game screen.
 *
 * Saving while a cutscene / milestone overlay is on screen is fine —
 * we serialise the underlying game state, and on load we resume in the
 * normal `playing` (or `result`) phase, even if the player quit during
 * a cutscene. This avoids the player getting stuck mid-cutscene with
 * no way back.
 */

const KEY = "algaetopia.save.v1";

export interface SaveData {
  /** Saved game-data schema version. */
  v: 1;
  /** Wall-clock time of save, ms epoch. */
  savedAt: number;

  /* Pillars */
  eco: number;
  econ: number;
  cult: number;
  trust: number;
  round: number;

  /* Engine state */
  deck: string[];
  recentSeen: string[];
  seenSpecial: string[];
  pendingChains: { id: string; triggerRound: number }[];
  trustCrisisCount: number;
}

export function loadSave(): SaveData | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.v !== 1) return null;
    return parsed as SaveData;
  } catch {
    return null;
  }
}

export function writeSave(data: SaveData) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* ignore quota / privacy */
  }
}

export function clearSave() {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export function hasSave(): boolean {
  return loadSave() !== null;
}
