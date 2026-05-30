/**
 * Algaetopia — persistent achievements / collection.
 *
 * Stored in localStorage under one key (`algaetopia.collection.v1`).
 * Tracks across all runs:
 *   • storyEventsSeen — id of every cond-gated storyline event ever encountered
 *   • cutscenesSeen   — id of every cutscene that has played
 *   • endingsUnlocked — id of every ending the player has reached
 */

const KEY = "algaetopia.collection.v1";

export interface Collection {
  storyEventsSeen: string[];
  cutscenesSeen: string[];
  endingsUnlocked: string[];
}

const empty: Collection = {
  storyEventsSeen: [],
  cutscenesSeen: [],
  endingsUnlocked: [],
};

export function loadCollection(): Collection {
  if (typeof localStorage === "undefined") return { ...empty };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty };
    const parsed = JSON.parse(raw);
    return {
      storyEventsSeen: Array.isArray(parsed.storyEventsSeen) ? parsed.storyEventsSeen : [],
      cutscenesSeen: Array.isArray(parsed.cutscenesSeen) ? parsed.cutscenesSeen : [],
      endingsUnlocked: Array.isArray(parsed.endingsUnlocked) ? parsed.endingsUnlocked : [],
    };
  } catch {
    return { ...empty };
  }
}

export function saveCollection(c: Collection) {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* quota / privacy mode — ignore */
  }
}

/** Add an entry to a list-field (de-duplicated) and persist immediately. */
export function recordSeen(field: keyof Collection, id: string): Collection {
  const c = loadCollection();
  if (!c[field].includes(id)) {
    c[field] = [...c[field], id];
    saveCollection(c);
  }
  return c;
}

export function clearCollection() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(KEY);
}
