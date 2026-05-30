/**
 * Algaetopia — Codex (世界观 / 玩法 / 角色 数据库).
 *
 * Pure data, consumed by:
 *   • IntroCard.tsx     — A1 视频后强制显示的「欢迎」卡
 *   • CutsceneOverlay   — 视频结束后的 2-3 秒注释字幕
 *   • DatabaseScreen    — 主菜单 Database 按钮打开的完整 Codex
 */

/* ------------------------------------------------------------------ */
/*  Cutscene "what just happened?" subtitles                           */
/*  Shown for ~3 seconds at the END of every video as a final          */
/*  HUD-style overlay before returning to gameplay.                    */
/* ------------------------------------------------------------------ */

export interface CutsceneAfterText {
  /** Short HUD-style label, ≤ 30 chars. */
  label: string;
  /** One-sentence explanation of what the player should take away. */
  body: string;
}

export const CUTSCENE_AFTER: Record<string, CutsceneAfterText> = {
  // ---------- A. Opening ----------
  A1: {
    label: "▸ YEAR 2060 · COMMISSIONED",
    body: "You are Algaetopia's new Steward. 20 years. Four pillars. One choice at a time.",
  },

  // ---------- B. Chapter transitions ----------
  B1: {
    label: "▸ YEAR 7 · TIDES RISING",
    body: "The sea is changing. Choices made now will compound into the second decade.",
  },
  B2: {
    label: "▸ YEAR 14 · FORK IN THE SEA",
    body: "An emissary arrives. The path you choose now defines who Algaetopia becomes.",
  },
  B3: {
    label: "▸ YEAR 20 · FINAL AUDIT",
    body: "Twenty years of decisions are about to be scored.",
  },

  // ---------- C. Crisis / event ----------
  C1: {
    label: "▸ ECOLOGY ALERT · BLOOM",
    body: "An algal bloom is spreading. Ecology takes the hit.",
  },
  C2: {
    label: "▸ STORM ALERT · TYPHOON",
    body: "A super-typhoon approaches. The next decision determines casualties and damages.",
  },
  C3: {
    label: "▸ CAPITAL EVENT · TOWERS",
    body: "Capital is taking ground. Economy surges; Trust and Culture pay quietly.",
  },
  C4: {
    label: "▸ CULTURE EVENT · MEMORY",
    body: "A community ritual binds residents closer. Culture and Trust both rise.",
  },
  C5: {
    label: "▸ ECOLOGY EVENT · RESERVE",
    body: "A new marine reserve is established. Long-term Ecology benefits enormously.",
  },

  // ---------- D. Character spotlights ----------
  D1: {
    label: "▸ CHARACTER · GRANDMA LIN",
    body: "A first-wave resident is reaching out. Family and memory are at stake.",
  },
  D2: {
    label: "▸ CHARACTER · ENGINEER WANG",
    body: "An engineer puts himself in danger for the city. How you respond will be remembered.",
  },
  D3: {
    label: "▸ CHARACTER · PELAGIC CAPITAL",
    body: "The investor returns with new terms. Algaetopia's autonomy hangs on this choice.",
  },
};

/* ------------------------------------------------------------------ */
/*  Database / Codex                                                   */
/*  Browseable from the main menu.                                     */
/* ------------------------------------------------------------------ */

export interface CodexEntry {
  id: string;
  title: string;
  /** Short tag shown beside the title. */
  tag?: string;
  /** Body copy — paragraphs separated by \n\n. */
  body: string;
}

/** ── World ── */
export const CODEX_WORLD: CodexEntry[] = [
  {
    id: "world-1",
    title: "The Drowned Coast, 2060",
    tag: "Setting",
    body:
`Forty years of climate failure have rewritten the map. The mainland has receded; entire delta cities now sit under tidal water. Hundreds of millions migrated inland — and a smaller number stayed near the coast and learned to live on the water.

Algaetopia is one of those settlements. Built on living, bio-engineered algae platforms, it floats a few kilometres offshore from what used to be a major harbour city. Power comes from tide turbines and algae bio-cells; food comes from the same algae fields that hold up the platform.`,
  },
  {
    id: "world-2",
    title: "Why the Algae",
    tag: "Lore",
    body:
`A consortium of marine biologists and structural engineers spent the 2030s growing a strain of algae dense enough to walk on. Anchored to the seabed, woven into a lattice and dried into a kind of soft cement, the platform breathes, repairs itself, and feeds its residents.

It is also fragile. Salinity shocks, blooms, parasites and weather can collapse a section overnight. Algaetopia exists only because someone is paying attention every day.`,
  },
  {
    id: "world-3",
    title: "The 20-Year Charter",
    tag: "Politics",
    body:
`The mainland authority granted Algaetopia a 20-year provisional charter. At the end of it, Algaetopia is audited: ecology, economy, culture, civic trust. Pass the audit and the charter becomes permanent. Fail it, and the mainland reclaims jurisdiction.

You — the Steward — were appointed in 2060. Inspector Hu hands you the keys at the start of Year 1. Year 20 is the audit. What happens between is on you.`,
  },
  {
    id: "world-4",
    title: "The Three Powers",
    tag: "Politics",
    body:
`Three forces pull at every decision:

• The Algae Industry Alliance — wants growth, exports, faster lines.
• The Citizen Council (forming) — wants transparency, fair housing, and a voice.
• Pelagic Capital — wants influence, harbour rights, board seats.

Underneath all three are the residents — about 4,800 of them — who actually live here.`,
  },
  {
    id: "world-5",
    title: "What Algaetopia Could Become",
    tag: "Theme",
    body:
`Algaetopia is the question, not the answer. It can become:

• A model of human-ocean symbiosis — small, slow, alive.
• A prosperous corporate harbour — fast, lit up, mostly leased.
• A cultural beacon — festivals, lanterns, archives.
• A community of warmth — people first, indicators second.

Or it can fail in any of eight quiet ways.`,
  },
];

/** ── Pillars ── */
export const CODEX_PILLARS: CodexEntry[] = [
  {
    id: "pillar-eco",
    title: "Ecology  🌿",
    tag: "Pillar",
    body:
`How healthy is the sea Algaetopia stands on?

Rises with: marine reserves, restoration projects, scaling back farming, refusing dumping, welcoming wildlife.
Falls with: aggressive algae expansion, dumping waste offshore, ignoring blooms, prioritising tourism volume.

If Ecology hits 5 → the platform begins to rot from below; the run ends in "Algal Bloom Unleashed".
If Ecology hits 95 → over-protection chokes development; the run ends in "Silent Reserve".`,
  },
  {
    id: "pillar-econ",
    title: "Economy  💰",
    tag: "Pillar",
    body:
`How solvent is the community treasury?

Rises with: signing big contracts, tourism, capital deals, raising rents, exports.
Falls with: subsidies, restoration, public services, holding the line on rents, refusing investment.

If Economy hits 5 → lights go out, services collapse → "Fiscal Collapse".
If Economy hits 95 → capital eats everything → "Capital Unbound".`,
  },
  {
    id: "pillar-cult",
    title: "Culture  🎭",
    tag: "Pillar",
    body:
`How rich is the civic and cultural fabric?

Rises with: festivals, archives, public art, welcoming young volunteers, memory parks, museums.
Falls with: blocking new ideas, repurposing cultural space for revenue, sealing tradition.

If Culture hits 5 → empty plazas, silent halls → "Cultural Wasteland".
If Culture hits 95 → tradition becomes dogma → "Cultural Island Sealed".`,
  },
  {
    id: "pillar-trust",
    title: "Trust  🤝",
    tag: "Pillar",
    body:
`How much do residents trust your decisions?

Rises with: transparent communication, fair housing, citizen councils, releasing data, addressing protests in person.
Falls with: managing the narrative, suppressing reports, ignoring petitions, conceding control to outsiders.

If Trust hits 5 → residents recall you → "Trust Collapse · Recalled".
If Trust hits 95 → blind devotion meets one bad year → "Faith Bubble".`,
  },
];

/** ── Characters ── */
export const CODEX_CHARACTERS: CodexEntry[] = [
  {
    id: "char-inspector",
    title: "Senior Inspector Hu",
    tag: "Mainland Authority",
    body:
`Hu hands you the keys in Year 1. He returns in Year 20 to audit you.

He is neither a friend nor an enemy. He cares about the charter and the report he files. He notices everything you do, but says almost nothing.`,
  },
  {
    id: "char-grandma",
    title: "Grandma Lin",
    tag: "First-Wave Resident",
    body:
`70-something. Came to Algaetopia in the first wave with a husband and a small box of family photos. The husband is gone now.

She does not protest. She writes letters. The day you do something cruel is the day she stops asking.`,
  },
  {
    id: "char-wang",
    title: "Engineer Wang",
    tag: "Civic Works Brigade",
    body:
`Lead engineer of the platform's structural team. Mid-thirties. Speaks in short sentences and laughs at his own jokes.

He'll climb the spire alone in a storm if you ask. He won't always come back the same.`,
  },
  {
    id: "char-chamber",
    title: "Chamber Chair Wei",
    tag: "Algae Industry Alliance",
    body:
`Represents the people who actually grow the algae and ship it out. Pragmatic, well-tailored, persistent.

She is not the villain. She believes Algaetopia survives only by selling well. Sometimes she is right.`,
  },
  {
    id: "char-investor",
    title: "Pelagic Capital",
    tag: "External Investor",
    body:
`A floating boardroom. Faces change; the brand stays. They invest, they extract, they sue.

Their offers always sound generous. They are.`,
  },
  {
    id: "char-delegate",
    title: "Resident Delegate Park",
    tag: "Citizen Council (forming)",
    body:
`The Citizen Council is unofficial — for now. Park speaks for it. They are the ones who knock on your door at 2am with a petition that has 800 signatures.

They want transparency more than they want power. Sometimes that's the same thing.`,
  },
];

/** ── Rules / Mechanics ── */
export const CODEX_RULES: CodexEntry[] = [
  {
    id: "rule-loop",
    title: "The Core Loop",
    tag: "Mechanic",
    body:
`Each round = one year. You'll see a card with a speaker, a situation, and two choices. Pick one. Numbers shift. The next year arrives.

20 years total. Four milestones (Years 1, 7, 14, 20) advance the story directly; everything else is drawn from a deck of governance, crisis, character and consequence cards.`,
  },
  {
    id: "rule-pillars",
    title: "The Four Pillars",
    tag: "Mechanic",
    body:
`Every pillar starts at 50 / 100. Every choice nudges 1–4 of them. The bottom-right HUD shows them as bars.

Any pillar at 5 or below → instant ending (failure).
Any pillar at 95 or above → instant ending (failure).
Survive to Year 20 → the audit determines your final ending.`,
  },
  {
    id: "rule-cause",
    title: "Cause and Effect",
    tag: "Mechanic",
    body:
`Some choices come back. Sign a big contract → expect a strike a few rounds later. Welcome capital → expect demands. Suppress a report → expect a whistleblower.

There are five chains in this run. The system never tells you which choices are loaded — but it never forgets either.`,
  },
  {
    id: "rule-special",
    title: "Special Cards",
    tag: "Mechanic",
    body:
`Some events are one-shots — they appear once, never again, even across all 20 years.

• Storyline cards (Grandma Lin's letter, Engineer Wang's climb, the investor's return) — appear once when their conditions are met.
• High-pillar warnings — appear once when a pillar exceeds 80, asking you to ease off.
• Chain consequences — only appear if you triggered the source choice.`,
  },
  {
    id: "rule-saving",
    title: "Saving and Continuing",
    tag: "Mechanic",
    body:
`The game auto-saves after every choice and at every round transition. The SAVE button (top-right of the game screen) is for paranoia.

Reaching any ending automatically wipes the save. New Game wipes the save too.`,
  },
  {
    id: "rule-endings",
    title: "Endings",
    tag: "Mechanic",
    body:
`There are 16 endings:

• 5 victory endings (one for each "best pillar" + one perfect-balance "Symbiotic" ending).
• 8 failure endings (one for each pillar going too low or too high).
• 3 hidden endings — only reachable through specific sequences of choices over many rounds.

Try to find them all. They're tracked in Achievements.`,
  },
];

/** ── Glossary ── */
export const CODEX_GLOSSARY: CodexEntry[] = [
  {
    id: "g-platform",
    title: "Platform",
    body: "The living algae structure Algaetopia stands on. Anchored to the seabed, soft underfoot, surprisingly warm.",
  },
  {
    id: "g-charter",
    title: "Charter",
    body: "The 20-year provisional agreement granting Algaetopia self-rule. Audited at Year 20.",
  },
  {
    id: "g-bloom",
    title: "Bloom",
    body: "An algal bloom is uncontrolled growth of toxic algae. Beautiful, fluorescent, lethal to fish and to platform integrity.",
  },
  {
    id: "g-deadzone",
    title: "Dead Zone",
    body: "An area of sea so depleted of oxygen that nothing lives there. Usually downstream of waste dumping.",
  },
  {
    id: "g-spire",
    title: "Spire",
    body: "The tallest antenna tower on the central platform. Carries comms and a backup beacon.",
  },
  {
    id: "g-tide-turbine",
    title: "Tide Turbine",
    body: "Underwater turbines that turn with the tide. Algaetopia's primary power source.",
  },
  {
    id: "g-bio-cell",
    title: "Algae Bio-Cell",
    body: "Living photovoltaic-like cells made from engineered algae. Secondary power source. Colour: green-gold.",
  },
  {
    id: "g-mainland",
    title: "Mainland",
    body: "What's left of the continental coastline. Mostly drowned, mostly inland, mostly unhappy.",
  },
];
