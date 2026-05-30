/**
 * Algaetopia — game data
 *
 * Pure data + types. No React, no runtime engine logic.
 * 24 events + 4 status-triggered "high-pillar" cards + endings, all in English.
 * Numerical balance follows the v2 design doc 1:1 (translated).
 */

export type Key = "eco" | "econ" | "cult" | "trust";
export type Effects = Partial<Record<Key, number>>;

export interface Choice {
  /** Short imperative label, shown on the choice button. */
  label: string;
  /** Numerical effects on the four pillars. Omitted keys = no change. */
  e: Effects;
  /** Short narrative shown after the choice is made. */
  res: string;
  /**
   * Optional. After this option is taken, queue the given event ids to
   * be drawn N rounds later. Used to build cause-and-effect chains
   * (e.g. signing a big contract triggers a strike 3 rounds later).
   */
  chain?: { id: string; afterRounds: number }[];
}

export interface GameEvent {
  id: string;
  /** Speaker / source name (English). */
  role: string;
  /** Short tag below the role (organisation / context). */
  tag: string;
  /** Single emoji avatar. */
  icon: string;
  /** Card text shown to the player. */
  text: string;
  L: Choice;
  R: Choice;
  /** Optional condition. If present and returns true, this card is forced into the deck (used for "high-pillar" rebound cards). */
  cond?: (s: { eco: number; econ: number; cult: number; trust: number }) => boolean;
  /**
   * If true, this card is ONLY ever drawn via a chain trigger from
   * another card's `chain` field — never appears in the random pool.
   * Use it for "consequence" cards.
   */
  chainOnly?: boolean;
}

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

export const CFG = {
  START: { eco: 50, econ: 50, cult: 50, trust: 50 } as const,
  MAX_ROUND: 20,
  DANGER_LOW: 15,
  DANGER_HIGH: 85,
  PERFECT_BAND: [40, 60] as const,
};

export const META: Record<Key, { name: string; icon: string; color: string; tw: string }> = {
  eco:   { name: "Ecology",  icon: "🌿", color: "#3ddc84", tw: "from-[#1f7a4d] to-eco" },
  econ:  { name: "Economy",  icon: "💰", color: "#ffce4d", tw: "from-[#9c7416] to-econ" },
  cult:  { name: "Culture",  icon: "🎭", color: "#b18cff", tw: "from-[#5b3f9e] to-cult" },
  trust: { name: "Trust",    icon: "🤝", color: "#4dd2ff", tw: "from-[#1f6f99] to-trust" },
};

export const KEYS: Key[] = ["eco", "econ", "cult", "trust"];

/* ------------------------------------------------------------------ */
/*  Event deck                                                         */
/* ------------------------------------------------------------------ */

export const EVENTS: GameEvent[] = [
  /* ===== Ecology ===== */
  {
    id: "eco_bloom", role: "Marine Ecologist", tag: "Coastal Monitoring Station", icon: "🔬",
    text: "Anomalous algal bloom detected offshore. Scientists urge immediate funding for treatment, or the bloom may engulf the entire farming zone.",
    L: { label: "Fund treatment now", e: { eco: +15, econ: -10 }, res: "The bloom recedes and the water clears. The treasury, however, takes a hit." },
    R: { label: "Wait and see", e: { eco: -12, econ: +5, trust: -5 }, res: "Money saved — but the bloom quietly spreads, and residents start to worry." },
  },
  {
    id: "eco_farm", role: "Chamber Chair", tag: "Algae Industry Alliance", icon: "🧑‍💼",
    text: "The chamber wants to massively expand algae farming. Profits look great, but the marine ecosystem will pay.",
    L: { label: "Approve expansion", e: { econ: +15, eco: -12 }, res: "Export orders surge. The sea begins to show stress." },
    R: { label: "Hold the current scale", e: { eco: +5, econ: -8, trust: +3 }, res: "Ecology stabilises. The chamber is unhappy." },
  },
  {
    id: "eco_repair", role: "Lead Engineer", tag: "Civic Works Brigade", icon: "👷",
    text: "Residents see the coastal ecology degrading and demand a major restoration project.",
    L: { label: "Launch full restoration", e: { eco: +15, econ: -12, trust: +10 }, res: "Residents see your resolve and trust soars — at a steep cost." },
    R: { label: "Defer for the economy", e: { eco: -10, econ: +8, trust: -12 }, res: "The books look better. The community feels ignored." },
  },
  {
    id: "eco_reserve", role: "Marine Ecologist", tag: "Ocean Research Institute", icon: "🔬",
    text: "Should one third of the sea be designated a permanent reserve? Long-term ecology wins, but development space shrinks.",
    L: { label: "Designate the reserve", e: { eco: +18, econ: -12, cult: +5 }, res: "Long-term ecology benefits enormously. Development room is sharply reduced." },
    R: { label: "Keep options open", e: { eco: -10, econ: +8 }, res: "Flexibility preserved — and the ecological risk along with it." },
  },

  /* ===== Economy ===== */
  {
    id: "econ_export", role: "Chamber Chair", tag: "Algae Industry Alliance", icon: "🧑‍💼",
    text: "A major buyer offers a long-term contract for algae food — but demands lower costs and faster lines.",
    L: {
      label: "Sign the big contract",
      e: { econ: +15, eco: -8, trust: -6 },
      res: "Revenue spikes. Quality and environmental concerns spike with it.",
      chain: [{ id: "chain_strike", afterRounds: 3 }],
    },
    R: { label: "Decline politely", e: { econ: -5, trust: +8, cult: +3 }, res: "Residents praise your prudence. Short-term income dips." },
  },
  {
    id: "econ_tour", role: "Chamber Chair", tag: "Tourism Bureau", icon: "🧑‍💼",
    text: "Convert a stretch of sea into a commercial tourist zone? Crowds and revenue would follow.",
    L: {
      label: "Develop tourism",
      e: { econ: +15, eco: -8, cult: -8 },
      res: "Visitors flood in. Locals say the community has lost its soul.",
      chain: [{ id: "chain_overcrowding", afterRounds: 3 }],
    },
    R: { label: "Keep it as a public park", e: { cult: +10, trust: +8, econ: -8 }, res: "Residents feel at home. A revenue stream is left on the table." },
  },
  {
    id: "econ_invest", role: "External Investor", tag: "Pelagic Capital", icon: "🕴️",
    text: "A large firm wants to invest — in exchange for a share of community decision rights.",
    L: {
      label: "Accept the investment",
      e: { econ: +18, trust: -10, eco: -5 },
      res: "Capital arrives. Residents fear the community is being sold off piecemeal.",
      chain: [{ id: "chain_capital_demands", afterRounds: 4 }],
    },
    R: { label: "Refuse, self-fund", e: { econ: -8, trust: +10, cult: +5 }, res: "Autonomy preserved. Growth slows down." },
  },
  {
    id: "econ_rent", role: "Chamber Chair", tag: "Community Treasury", icon: "🧑‍💼",
    text: "Funds are tight. Should rents on shops and homes be raised?",
    L: { label: "Raise rents", e: { econ: +12, trust: -12 }, res: "The treasury breathes — but resentment grows quickly." },
    R: { label: "Keep rents low", e: { trust: +8, econ: -8 }, res: "Residents feel safe. The treasury keeps bleeding." },
  },

  /* ===== Culture ===== */
  {
    id: "cult_park", role: "Grandma Lin", tag: "First-Wave Resident", icon: "👵",
    text: "Elders ask for a 'Memory Park' commemorating the mainland homes they left behind.",
    L: { label: "Build the Memory Park", e: { cult: +15, trust: +10, econ: -10 }, res: "The elders weep with joy. Belonging surges across the community." },
    R: { label: "Use the land otherwise", e: { econ: +10, cult: -8, trust: -8 }, res: "Economically wiser — and quietly heartbreaking for the elders." },
  },
  {
    id: "cult_fest", role: "Cultural Curator", tag: "Community Cultural Centre", icon: "🎨",
    text: "Establish an annual 'Algae Light Festival' to bind the community together?",
    L: { label: "Hold the festival", e: { cult: +12, trust: +6, econ: -6 }, res: "The festival becomes the community's signature." },
    R: { label: "Save the budget", e: { econ: +5, cult: -6 }, res: "Money saved. Community life feels a little flatter." },
  },
  {
    id: "cult_artist", role: "Cultural Curator", tag: "Community Cultural Centre", icon: "🎨",
    text: "A wave of outside artists wants residency — fresh ideas, but pressure on local traditions.",
    L: { label: "Welcome them in", e: { cult: +12, trust: -5, eco: -3 }, res: "Culture diversifies. Some old residents struggle to adjust." },
    R: { label: "Protect tradition", e: { trust: +6, cult: -5 }, res: "Tradition holds. The community feels a little closed." },
  },
  {
    id: "cult_museum", role: "Cultural Curator", tag: "Community Cultural Centre", icon: "🎨",
    text: "Invest in a community museum recording Algaetopia's history and ocean memories?",
    L: { label: "Build the museum", e: { cult: +15, econ: -12 }, res: "Cultural capital grows. Costs are real." },
    R: { label: "Repurpose for revenue", e: { econ: +10, cult: -10 }, res: "Books look better. Cultural memory stalls." },
  },

  /* ===== Trust ===== */
  {
    id: "trust_food", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🧓",
    text: "Residents question algae food safety and demand all test data go public.",
    L: { label: "Release everything", e: { trust: +15, econ: -6, cult: +5 }, res: "Transparency wins trust. Some data points cause short-term turbulence." },
    R: {
      label: "Manage the narrative",
      e: { econ: +5, trust: -15 },
      res: "The story is contained. Trust is not.",
      chain: [{ id: "chain_whistleblower", afterRounds: 3 }],
    },
  },
  {
    id: "trust_house", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🧓",
    text: "A new wave of elders wants to move in, but housing slots fall short.",
    L: { label: "Expand housing", e: { trust: +12, econ: -12, eco: -5 }, res: "More residents settle in. Costs and ecological load both rise." },
    R: { label: "Hold the queue", e: { econ: +5, trust: -10 }, res: "Treasury steady. Those left waiting are bitterly disappointed." },
  },
  {
    id: "trust_med", role: "Community Doctor", tag: "Chronic Care Station", icon: "🧑‍⚕️",
    text: "Chronic patients keep growing. The clinic is overwhelmed.",
    L: { label: "Expand the clinic", e: { trust: +12, econ: -10 }, res: "Elders breathe easier. The treasury feels the strain." },
    R: { label: "Keep the status quo", e: { econ: +5, trust: -12 }, res: "Money saved. Queues lengthen — so does the discontent." },
  },
  {
    id: "trust_council", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🧓",
    text: "Residents want a citizen council to share major decisions.",
    L: { label: "Form the council", e: { trust: +15, econ: -5, cult: +5 }, res: "Participation soars. Decision speed slows a touch." },
    R: { label: "Keep current rule", e: { econ: +3, trust: -10 }, res: "Efficient — and exclusionary, in the eyes of the community." },
  },

  /* ===== Crisis / chain ===== */
  {
    id: "cri_typhoon", role: "Lead Engineer", tag: "Emergency Command", icon: "🌀",
    text: "A super-typhoon is approaching. Evacuate and harden every facility?",
    L: { label: "Evacuate & reinforce", e: { econ: -12, trust: +12, eco: +3 }, res: "Damage is minimal. Gratitude is real." },
    R: { label: "Bet it veers off", e: { econ: +3, trust: -15, eco: -10 }, res: "Direct hit. Facilities battered, nerves frayed." },
  },
  {
    id: "cri_energy", role: "Lead Engineer", tag: "Energy Hub", icon: "⚡",
    text: "Peak demand is breaking the grid. Expand capacity, or ration power?",
    L: { label: "Expand the grid", e: { econ: -12, eco: -5, trust: +8 }, res: "Power holds. So does the bill — and a small uptick in emissions." },
    R: { label: "Ration by zone", e: { trust: -10, econ: +3 }, res: "Money saved. Daily life takes a hit." },
  },
  {
    id: "cri_rumor", role: "Resident Delegate", tag: "Community Broadcast", icon: "📢",
    text: "A rumour spreads that 'Algaetopia is being sold to capital'. The mood turns.",
    L: { label: "Refute publicly", e: { trust: +12, cult: +3, econ: -3 }, res: "Hearts settle quickly." },
    R: { label: "Ignore it", e: { trust: -12 }, res: "The rumour grows louder. Trust slides." },
  },
  {
    id: "cri_waste", role: "Lead Engineer", tag: "Sanitation Plant", icon: "♻️",
    text: "Production growth has overloaded waste handling. Pollution begins to surface.",
    L: { label: "Build a recycling centre", e: { eco: +12, econ: -12 }, res: "Pollution is contained — at a real cost." },
    R: {
      label: "Dump offshore",
      e: { eco: -15, econ: +5, trust: -8 },
      res: "Cheap and quick. Ecology and trust both pay.",
      chain: [{ id: "chain_dead_zone", afterRounds: 4 }],
    },
  },

  /* ===== High-pillar rebound (status-triggered, balance teachers) ===== */
  {
    id: "hi_econ", role: "Resident Delegate", tag: "⚠️ Economy Overheating", icon: "🧓",
    cond: s => s.econ > 80,
    text: "Prosperity is everywhere — and so is commerce. Public space has been swallowed by shops.",
    L: { label: "Curb commercial sprawl", e: { econ: -15, trust: +10, cult: +8 }, res: "The community recovers its warmth. Capital grumbles." },
    R: { label: "Chase more growth", e: { econ: +8, trust: -12, eco: -8 }, res: "GDP up. Coldness up." },
  },
  {
    id: "hi_eco", role: "Chamber Chair", tag: "⚠️ Over-Conservation Alert", icon: "🧑‍💼",
    cond: s => s.eco > 80,
    text: "Conservation has become so strict that all development is frozen. Young people leave for opportunity.",
    L: { label: "Open development modestly", e: { eco: -15, econ: +12, trust: +5 }, res: "Vitality returns. Ecology slides into a healthy band." },
    R: { label: "Keep zero-development", e: { eco: +5, econ: -12, trust: -10 }, res: "The water is pristine. The community withers." },
  },
  {
    id: "hi_cult", role: "Cultural Curator", tag: "⚠️ Cultural Insularity Alert", icon: "🎨",
    cond: s => s.cult > 80,
    text: "Tradition has become dogma. Anything new is rejected. The community calcifies.",
    L: { label: "Encourage cultural renewal", e: { cult: -15, eco: +3, trust: +5 }, res: "Old and new fuse. Life returns." },
    R: { label: "Keep tradition pure", e: { cult: +5, econ: -10, trust: -8 }, res: "Pure — and out of step with the times." },
  },
  {
    id: "hi_trust", role: "Senior Inspector", tag: "⚠️ Blind-Faith Alert", icon: "🕴️",
    cond: s => s.trust > 80,
    text: "Residents trust you so completely they no longer question. That is dangerous.",
    L: { label: "Open formal checks-and-balances", e: { trust: -12, cult: +8, econ: -3 }, res: "Reason returns. The community is healthier." },
    R: { label: "Enjoy the adoration", e: { trust: +8, eco: -8, econ: -8 }, res: "Power loses oversight. Risk quietly compounds." },
  },

  /* ===== Story-driven special events (linked to cutscenes D1/D2/D3) ===== */
  {
    id: "cult_letter", role: "Grandma Lin", tag: "First-Wave Resident", icon: "👵",
    cond: s => s.cult > 55,
    text: "An old letter is on your desk. Grandma Lin writes about the mainland she misses, and asks if her grandchildren can be brought here too.",
    L: { label: "Bring her family in", e: { trust: +10, econ: -8, cult: +5 }, res: "She weeps. The next morning, her grandchildren run on the platform like they were always there." },
    R: { label: "Politely defer for now", e: { econ: +5, trust: -8 }, res: "She nods, folds the reply, and never asks again." },
  },
  {
    id: "cri_engineer_save", role: "Engineer Wang", tag: "Civic Works Brigade", icon: "👷",
    cond: s => s.eco < 40 || s.econ < 40,
    text: "The energy spire took a hit. Engineer Wang volunteered to climb up alone in this weather.",
    L: { label: "Authorise + send the rescue team", e: { trust: +12, econ: -10, eco: +3 }, res: "Both make it down. Wang's grin is the lead photo on the bulletin." },
    R: { label: "Let him go alone — he insists", e: { trust: -15, econ: +3 }, res: "He fixes it. He also breaks two ribs. The community will not forget." },
  },
  {
    id: "econ_investor_return", role: "Pelagic Capital", tag: "Pelagic Capital", icon: "🕴️",
    cond: s => s.econ > 65,
    text: "The investors are back. They want a third seat on the council and 51% of the new harbour project.",
    L: { label: "Concede control", e: { econ: +15, trust: -15, cult: -5 }, res: "Cash flows in. So do their lawyers." },
    R: { label: "Buy them out", e: { econ: -20, trust: +10, cult: +5 }, res: "The treasury bleeds — and Algaetopia stays its own." },
  },
  {
    id: "cri_protest", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🧓",
    cond: s => s.trust < 30,
    text: "Residents have set up a sit-in at the town square. They want to be heard — directly.",
    L: { label: "Address them in person", e: { trust: +18, econ: -5, cult: +5 }, res: "You speak. They listen. Some even thank you for coming." },
    R: { label: "Issue a written response", e: { trust: -8 }, res: "The notice goes out. The crowd does not." },
  },
  {
    id: "eco_whale", role: "Marine Ecologist", tag: "Ocean Research Institute", icon: "🐋",
    cond: s => s.eco > 65,
    text: "A pod of whales has begun circling the city — drawn by our healthy algae fields. Tourists want to come.",
    L: { label: "Welcome the whales, ban tourism", e: { eco: +10, cult: +8, econ: -8 }, res: "The whales stay. The city becomes legend, told quietly." },
    R: { label: "Open eco-tours", e: { econ: +15, eco: -8, cult: -3 }, res: "Boats arrive. Cameras flash. The whales drift away within a year." },
  },
  {
    id: "cult_youth", role: "Cultural Curator", tag: "Community Cultural Centre", icon: "🎨",
    cond: s => s.cult > 50,
    text: "Young volunteers have arrived from the mainland to live and work here. They want everything to change.",
    L: { label: "Embrace renewal", e: { cult: +15, trust: -5, econ: +5 }, res: "The plaza gets a new mural overnight. Some elders frown; most smile." },
    R: { label: "Slow them down", e: { trust: +8, cult: -8 }, res: "The pace stays. Half the volunteers leave by year's end." },
  },

  /* ============================================================ */
  /*  Daily governance — light decisions, no cutscene hooks.       */
  /*  These exist purely to swell the deck so a single 20-round    */
  /*  run never sees the same card twice.                          */
  /* ============================================================ */
  {
    id: "day_fishers", role: "Fishers' Guild Rep", tag: "Outer Pier", icon: "🎣",
    text: "The fishers want the open-season extended by two weeks. The catch helps everyone — the spawning grounds disagree.",
    L: { label: "Extend the season", e: { econ: +6, eco: -8, trust: +4 }, res: "Boats stay out longer. Next year's catch will tell the story." },
    R: { label: "Hold the calendar", e: { eco: +6, econ: -4, trust: -3 }, res: "The fishers grumble. The reefs exhale." },
  },
  {
    id: "day_school", role: "Headmistress Iris", tag: "Algae Primary School", icon: "👩‍🏫",
    text: "The classrooms are stifling in summer. Install climate units, or invest the funds in books?",
    L: { label: "Install climate units", e: { trust: +8, econ: -6, eco: -3 }, res: "Children focus better. The grid feels the load." },
    R: { label: "More books, no AC", e: { cult: +6, trust: -4 }, res: "Library doubles. Sweat doubles too." },
  },
  {
    id: "day_dolphin", role: "Coast Ranger", tag: "Wildlife Watch", icon: "🐬",
    text: "A juvenile dolphin is stranded in the algae nets. Rescue is costly and pulls a whole shift off duty.",
    L: { label: "Mount a full rescue", e: { eco: +6, cult: +5, econ: -4 }, res: "The dolphin returns to its pod. Photos go everywhere." },
    R: { label: "Cut the nets, hope it survives", e: { eco: -3, econ: +2, trust: -4 }, res: "The net floats away. So does the dolphin, eventually." },
  },
  {
    id: "day_envoy", role: "Diplomatic Envoy", tag: "Neighbouring Port", icon: "🤵",
    text: "A neighbouring city sends an envoy. Should we showcase our defence platform — or our cultural festival?",
    L: { label: "Show the defence platform", e: { econ: +5, trust: +3, cult: -4 }, res: "They take notes. Some of them buy weapons." },
    R: { label: "Host them at the festival", e: { cult: +8, trust: +4, econ: -3 }, res: "They leave humming our songs." },
  },
  {
    id: "day_sculpture", role: "Visiting Artist", tag: "Resident at Pier 4", icon: "🗿",
    text: "An internationally known artist offers to install a sculpture at the main plaza — it will be controversial.",
    L: { label: "Install it", e: { cult: +10, trust: -5 }, res: "Half the plaza loves it. Half wants it gone. The arts journals love it." },
    R: { label: "Decline politely", e: { cult: -3, trust: +4 }, res: "The plaza stays familiar. The artist tells everyone we are timid." },
  },
  {
    id: "day_logistics", role: "Logistics Operator", tag: "Pier 7", icon: "🚛",
    text: "Shipping company is raising freight rates by 18%. Pay through, subsidise, or switch carrier?",
    L: { label: "Subsidise local goods", e: { econ: -8, trust: +8 }, res: "Daily prices hold. The treasury bleeds quietly." },
    R: { label: "Pass the cost on", e: { econ: +5, trust: -8 }, res: "Shelves stay full. Wallets do not." },
  },
  {
    id: "day_oldquarter", role: "Heritage Committee", tag: "Old Quarter Council", icon: "🏚️",
    text: "The old wooden quarter is sinking and unsafe. Demolish for new housing, or restore as heritage?",
    L: { label: "Restore as heritage", e: { cult: +10, econ: -10, trust: +5 }, res: "Tourists arrive with cameras. Engineers work overtime." },
    R: { label: "Demolish & rebuild", e: { econ: +8, cult: -8, trust: -5 }, res: "New towers go up. The smell of salt-aged wood goes away." },
  },
  {
    id: "day_reservoir", role: "Water Engineer", tag: "Civic Works Brigade", icon: "💧",
    text: "Freshwater pressure is dropping in the upper districts. Drill new wells, or ration?",
    L: { label: "Drill new wells", e: { econ: -6, trust: +6, eco: -3 }, res: "Taps run again. The aquifer reads slightly lower." },
    R: { label: "Implement rationing", e: { eco: +4, trust: -6 }, res: "Showers shorten. Tempers shorten faster." },
  },
  {
    id: "day_petition", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "📝",
    text: "A petition with 800 signatures asks for evening curfew on commercial drones over residential decks.",
    L: { label: "Sign the curfew", e: { trust: +8, econ: -4 }, res: "Sleep returns to the upper deck." },
    R: { label: "Reject — drones are revenue", e: { econ: +4, trust: -6 }, res: "The buzzing continues. So does the petitioning." },
  },
  {
    id: "day_chef", role: "Chef Hua", tag: "Pier 3 Kitchen Co-op", icon: "👨‍🍳",
    text: "Chef Hua wants to open a co-op kitchen using only Algaetopia ingredients. Subsidise, or charge market rent?",
    L: { label: "Subsidise the kitchen", e: { cult: +6, trust: +6, econ: -5 }, res: "The waiting list fills overnight. The treasury pays for the joy." },
    R: { label: "Charge full rent", e: { econ: +4, cult: -3 }, res: "Hua opens anyway, smaller. Half her dream stays in the drawer." },
  },
  {
    id: "day_solar", role: "Energy Engineer", tag: "Energy Hub", icon: "☀️",
    text: "Tide turbines have a quiet quarter. Switch the south bank to solar tarps temporarily?",
    L: { label: "Roll out solar tarps", e: { econ: +4, eco: +3 }, res: "Output stabilises. Tarps flap in the breeze, mostly invisible." },
    R: { label: "Stick with tide turbines", e: { econ: -4, trust: +3 }, res: "Steady as she goes. Some lights flicker briefly during low tide." },
  },
  {
    id: "day_drug", role: "Community Doctor", tag: "Chronic Care Station", icon: "💊",
    text: "Generic medicines from the mainland are cheaper but unverified. Stock them?",
    L: { label: "Stock the generics", e: { econ: +5, trust: -6 }, res: "Wallets relax. Two patients return with side-effects within a month." },
    R: { label: "Refuse — verified only", e: { econ: -5, trust: +6 }, res: "Prices stay high. Trust does too." },
  },
  {
    id: "day_blackout", role: "Energy Engineer", tag: "Emergency Command", icon: "🔌",
    text: "A 90-second blackout has occurred in three districts. Communicate publicly, or quietly fix and move on?",
    L: { label: "Public statement", e: { trust: +8, econ: -3 }, res: "Residents nod. They appreciate being told." },
    R: { label: "Patch quietly", e: { econ: +2, trust: -8 }, res: "The fix holds. The whispers do not." },
  },
  {
    id: "day_scholar", role: "Visiting Scholar", tag: "Mainland University", icon: "🎓",
    text: "A famous mainland scholar wants residency to study us. They are kind, but their reports will define how the mainland sees us.",
    L: { label: "Welcome them in", e: { cult: +8, trust: -3 }, res: "Their first paper is admiring. The second is sharper than expected." },
    R: { label: "Politely decline", e: { trust: +4, cult: -4 }, res: "They publish anyway, from a distance." },
  },
  {
    id: "day_bridge", role: "Civic Works Brigade", tag: "Engineering Office", icon: "🌉",
    text: "A second connector bridge between the central platform and the eastern annex would speed everything up — but it bisects a heron habitat.",
    L: { label: "Build the bridge", e: { econ: +8, trust: +4, eco: -10 }, res: "The bridge opens. The herons drift south for the season." },
    R: { label: "Reroute via ferry", e: { eco: +6, econ: -4 }, res: "Ferries multiply. Commute times rise quietly." },
  },
  {
    id: "day_market", role: "Market Vendors' Guild", tag: "Saturday Pier Market", icon: "🛒",
    text: "Vendors want a permanent covered market. The chamber prefers a flexible plaza for events.",
    L: { label: "Build the covered market", e: { trust: +6, cult: +4, econ: -4 }, res: "Saturdays are louder, livelier, drier." },
    R: { label: "Keep the open plaza", e: { econ: +3, trust: -3 }, res: "The plaza stays beautifully empty most days." },
  },
  {
    id: "day_press", role: "Press Liaison", tag: "Mainland Network", icon: "📰",
    text: "A mainland media team wants to film a documentary. They will frame us however they like.",
    L: { label: "Grant full access", e: { cult: +6, trust: -4 }, res: "The film airs. We don't recognise some of it." },
    R: { label: "Limit access strictly", e: { trust: +4, cult: -3 }, res: "The film airs anyway, with awkward gaps." },
  },
  {
    id: "day_seedlab", role: "Algae Biotech Lab", tag: "Research Annex", icon: "🧪",
    text: "Lab proposes patenting our high-yield algae strain. Patents bring revenue — and lawsuits.",
    L: { label: "File the patent", e: { econ: +12, cult: -5, trust: -3 }, res: "Royalties begin trickling in. So do cease-and-desist letters." },
    R: { label: "Open-source the strain", e: { cult: +10, trust: +5, econ: -6 }, res: "Other coastal towns adopt it. Our name spreads, not our wallet." },
  },
  {
    id: "day_garbage", role: "Sanitation Foreman", tag: "Sanitation Plant", icon: "🚮",
    text: "Recycling rates are stuck at 60%. Mandate household sorting, or invest in better sorting machines?",
    L: { label: "Mandate household sorting", e: { eco: +6, trust: -4 }, res: "Bins multiply. So does grumbling." },
    R: { label: "Buy sorting robots", e: { eco: +4, econ: -6 }, res: "The robots hum quietly. The treasury hums less." },
  },
  {
    id: "day_clinic", role: "Community Doctor", tag: "Chronic Care Station", icon: "🏥",
    text: "A travelling clinic offers free check-ups for two weeks if we host. They will collect data on residents.",
    L: { label: "Host the clinic", e: { trust: +8, eco: -3 }, res: "Hundreds queue. The data leaves with them." },
    R: { label: "Decline the data terms", e: { trust: -3, cult: +3 }, res: "We protect privacy. We also lose the check-ups." },
  },
  {
    id: "day_sport", role: "Youth Coach", tag: "Algae Sports League", icon: "🏊",
    text: "A youth swim team wants funding for inter-coastal competitions. Travel is expensive.",
    L: { label: "Fund the team", e: { cult: +6, trust: +4, econ: -5 }, res: "They come back with bronze and a thousand stories." },
    R: { label: "Fund local matches only", e: { econ: +2, cult: -3 }, res: "Locally, they win every cup. Their world stays small." },
  },
  {
    id: "day_lighthouse", role: "Harbour Master", tag: "Pier 1", icon: "🚢",
    text: "The old lighthouse is failing. Restore the original, or replace with a modern beacon?",
    L: { label: "Restore the original", e: { cult: +8, econ: -6 }, res: "The light returns. Photographers return with it." },
    R: { label: "Modern beacon", e: { econ: +4, cult: -5 }, res: "Boats find port faster. The skyline gets shorter." },
  },
  {
    id: "day_rentcontrol", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🏠",
    text: "Rents are creeping up. Cap them by ordinance, or trust the market to settle?",
    L: { label: "Cap rents", e: { trust: +8, econ: -8 }, res: "Doors stay open. Landlords post angry notices." },
    R: { label: "Trust the market", e: { econ: +5, trust: -6 }, res: "Some doors quietly close." },
  },
  {
    id: "day_ferry", role: "Ferry Operator", tag: "Pier 2", icon: "⛴️",
    text: "Late-night ferry service has low ridership but serves shift workers. Cancel, or subsidise?",
    L: { label: "Subsidise the line", e: { trust: +6, econ: -4 }, res: "Shift workers wave when you walk past." },
    R: { label: "Cancel the line", e: { econ: +3, trust: -6 }, res: "Three workers walk home for an hour each night." },
  },
  {
    id: "day_temple", role: "Faith Coordinator", tag: "Inter-Faith Council", icon: "🕯️",
    text: "Different faith groups all want a small dedicated space on the central platform. Allocate, or stay neutral and offer none?",
    L: { label: "Allocate small spaces", e: { cult: +6, trust: +4 }, res: "Quiet rooms appear, well-used and well-shared." },
    R: { label: "Offer none — neutral platform", e: { trust: -4, cult: -3 }, res: "Several groups meet on the docks instead. Some leave." },
  },
  {
    id: "day_ai", role: "Civic Tech Officer", tag: "Information Office", icon: "🤖",
    text: "Vendor proposes an AI-driven public service portal — fast and impersonal — for half the cost of human staff.",
    L: { label: "Adopt the AI portal", e: { econ: +8, trust: -8 }, res: "Wait times collapse. So do warm conversations." },
    R: { label: "Keep human staff", e: { econ: -5, trust: +6 }, res: "Counter clerks know your name. The wait sometimes irritates." },
  },
  {
    id: "day_curfew_request", role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🌙",
    text: "Some residents want a quieter platform after 10pm — voluntary curfew on construction noise.",
    L: { label: "Adopt voluntary curfew", e: { trust: +6, econ: -4 }, res: "Builders shrug. Residents sleep." },
    R: { label: "Construction continues", e: { econ: +3, trust: -5 }, res: "Schedules hold. So do dark circles under eyes." },
  },
  {
    id: "day_climate", role: "Climate Researcher", tag: "Ocean Research Institute", icon: "🌡️",
    text: "Sea-surface temperature has risen 0.8°C this year. Buy carbon offsets, or invest in reef cooling tech?",
    L: { label: "Buy carbon offsets", e: { econ: -5, eco: +5 }, res: "Paperwork done. Reefs unchanged." },
    R: { label: "Fund reef cooling tech", e: { eco: +10, econ: -10 }, res: "Pilots launched. Some reefs hold steady through the warm season." },
  },
  {
    id: "day_volunteer", role: "Volunteer Coordinator", tag: "Community Cultural Centre", icon: "🤝",
    text: "Volunteer hours are dropping. Pay a small stipend, or run a recognition campaign?",
    L: { label: "Stipend it", e: { trust: +5, econ: -5 }, res: "Hours rebound. Some say it's not the same." },
    R: { label: "Recognition only", e: { cult: +5, trust: +2 }, res: "Plaques multiply. Hours rebound slightly." },
  },
  {
    id: "day_brewery", role: "Local Brewer", tag: "Pier 5", icon: "🍺",
    text: "A small brewery wants to use spent algae as a fermentation base — quirky, possibly delicious.",
    L: { label: "License the brewery", e: { cult: +6, econ: +5 }, res: "The first batch is bizarre. The third is excellent." },
    R: { label: "Block the experiment", e: { trust: -3, cult: -3 }, res: "The brewer moves to a neighbouring city. They become famous." },
  },
  {
    id: "day_history", role: "Heritage Committee", tag: "Archive Office", icon: "📚",
    text: "The community archive needs digitising. Costly, fragile work — but the originals are degrading.",
    L: { label: "Fund the digitisation", e: { cult: +8, econ: -6 }, res: "Memories are saved. Bookmarks remain in their old places." },
    R: { label: "Defer for now", e: { econ: +3, cult: -4 }, res: "Time keeps eating the paper. Quietly." },
  },

  /* ============================================================ */
  /*  Chain consequences — only ever drawn via another card's      */
  /*  `chain` field. They never enter the random pool.             */
  /* ============================================================ */
  {
    id: "chain_strike",
    role: "Pier Workers' Steward", tag: "Wildcat Strike Committee", icon: "✊",
    chainOnly: true,
    text: "The export contract you signed crushed quotas. The pier workers have walked off. The big buyer is on the line.",
    L: { label: "Negotiate fair terms", e: { econ: -10, trust: +10, cult: +3 }, res: "Workers return with a real raise. Margins shrink." },
    R: { label: "Replace the strikers", e: { econ: +5, trust: -15, eco: -3 }, res: "Lines move again. Trust does not." },
  },
  {
    id: "chain_capital_demands",
    role: "Pelagic Capital Counsel", tag: "Boardroom · Tower 3", icon: "📜",
    chainOnly: true,
    text: "Pelagic Capital invokes the side-letter: a third council seat, immediately, plus exclusive harbour rights.",
    L: { label: "Concede the seat", e: { econ: +10, trust: -15, cult: -5 }, res: "They sit at every table now. Yours included." },
    R: { label: "Refuse — face the lawsuit", e: { econ: -15, trust: +12, cult: +5 }, res: "The lawsuit is loud. Algaetopia stays its own." },
  },
  {
    id: "chain_dead_zone",
    role: "Marine Ecologist", tag: "Coastal Monitoring Station", icon: "🔬",
    chainOnly: true,
    text: "The waste you dumped offshore has formed a dead zone. Three fishing villages are downstream.",
    L: { label: "Costly cleanup operation", e: { eco: +12, econ: -15, trust: +6 }, res: "Boats and divers work for weeks. The fish slowly come back." },
    R: { label: "Suppress the report", e: { eco: -12, trust: -15, econ: +3 }, res: "The story leaks anyway. The villages do not forgive." },
  },
  {
    id: "chain_overcrowding",
    role: "Resident Delegate", tag: "Citizen Council (forming)", icon: "🧓",
    chainOnly: true,
    text: "Tourist crowds you welcomed have made daily life unbearable. Locals demand caps.",
    L: { label: "Impose visitor caps", e: { trust: +10, cult: +5, econ: -10 }, res: "Plazas breathe again. Hotel managers grumble." },
    R: { label: "Refuse — tourism is revenue", e: { econ: +5, trust: -12, cult: -8 }, res: "The crowds stay. Some old families leave." },
  },
  {
    id: "chain_whistleblower",
    role: "Senior Inspector", tag: "Mainland Authority", icon: "🕴️",
    chainOnly: true,
    text: "The data you suppressed has been leaked by a whistleblower. The mainland press is at the gates.",
    L: { label: "Open full audit", e: { trust: +12, econ: -10, cult: +5 }, res: "Cameras line up. So do honest answers." },
    R: { label: "Counter-narrative campaign", e: { econ: -5, trust: -15, cult: -5 }, res: "Spin runs hot. Trust runs cold." },
  },
];

/* ------------------------------------------------------------------ */
/*  Endings                                                            */
/* ------------------------------------------------------------------ */

export interface Ending {
  badge: string;
  kind: "good" | "bad";
  title: string;
  desc: string;
}

export const ENDINGS: Record<string, Ending> = {
  // Bottomed (≤0)
  eco_low:   { badge: "🌊", kind: "bad",  title: "Algal Bloom Unleashed",      desc: "The ecology collapses. Algal tides swallow the sea, and Algaetopia is abandoned." },
  econ_low:  { badge: "📉", kind: "bad",  title: "Fiscal Collapse",            desc: "Funding chains snap. Facilities fail. Authority is reclaimed from above." },
  cult_low:  { badge: "🏚️", kind: "bad",  title: "Cultural Wasteland",         desc: "All function, no soul. Residents drift away; cohesion dissolves." },
  trust_low: { badge: "✊", kind: "bad",  title: "Trust Collapse — Recalled",  desc: "Residents lose faith and rise in protest. You are recalled, and you leave." },
  // Topped (≥100)
  eco_high:  { badge: "🪨", kind: "bad",  title: "Silent Reserve",             desc: "Over-protection chokes development. The town empties — only pristine, lifeless water remains." },
  econ_high: { badge: "🏦", kind: "bad",  title: "Capital Unbound — Corp Isle", desc: "Profit rules. Ecology and welfare are sacrificed. The community becomes a cold corporate outpost." },
  cult_high: { badge: "🗿", kind: "bad",  title: "Cultural Island — Sealed",   desc: "Dogma and exclusion prevail. Innovation withers. The community ossifies." },
  trust_high:{ badge: "🎭", kind: "bad",  title: "Faith Bubble — Populist Backlash", desc: "Blind devotion meets a single setback — and everything implodes." },
  // Survived to the end
  perfect:   { badge: "🌐", kind: "good", title: "Symbiotic Algaetopia",       desc: "All four pillars stayed in long-term balance. Ecology, economy, culture and trust feed each other — the ideal Algaetopia." },
  best_eco:  { badge: "🌿", kind: "good", title: "Emerald Home",               desc: "You guided the community through. Ecology shines: Algaetopia stands as a model of human-ocean symbiosis." },
  best_econ: { badge: "💰", kind: "good", title: "Prosperous Harbour",         desc: "You guided the community through. The economy thrives: Algaetopia becomes famed for its abundance." },
  best_cult: { badge: "🎭", kind: "good", title: "Cultural Renaissance",       desc: "You guided the community through. Culture blazes: Algaetopia becomes a beacon at sea." },
  best_trust:{ badge: "🤝", kind: "good", title: "Community of Warmth",        desc: "You guided the community through. Hearts converged: Algaetopia is the warmest of homes." },

  // === Hidden / multi-condition endings ===
  legacy:    { badge: "🕯️", kind: "good", title: "The Torch Passes",            desc: "On your last day, Grandma Lin introduces her granddaughter — the next Steward. Algaetopia no longer needs you. It will remember you forever." },
  exodus:    { badge: "✉️", kind: "bad",  title: "Letters Left Behind",         desc: "Residents leave, slowly. But every door has an envelope taped to it. Most begin: 'Thank you for trying.'" },
  revolution:{ badge: "🏛️", kind: "good", title: "Council of the People",       desc: "Trust never fully recovered, but you survived all twenty years. The residents form a citizen council — and let you walk down the dock with a single pressed flower." },
};
