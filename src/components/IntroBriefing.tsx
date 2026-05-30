import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../state/store";
import { Stage } from "./Stage";
import { CornerBracketsLite } from "./icons-extra";
import { ArrowRightIcon } from "./icons";

const HUD_CYAN = "#25fff6";

interface Page {
  label: string;
  title: string;
  body: string;
}

const PAGES: Page[] = [
  {
    label: "▸ ALGAETOPIA · BRIEFING · 1 / 5",
    title: "Welcome to Algaetopia",
    body:
`The year is 2060. The coast is mostly underwater.

You are the Steward of Algaetopia — a small floating community built on living, bio-engineered algae platforms a few kilometres off the drowned shoreline. About 4,800 people live here. They are your responsibility.

The mainland authority granted you a 20-year provisional charter. Year 1 starts now. Year 20 is the audit.`,
  },
  {
    label: "▸ ALGAETOPIA · BRIEFING · 2 / 5",
    title: "Four Pillars",
    body:
`Every year, you'll see a card with a situation and two choices. Your decisions will move four pillars:

🌿 Ecology   — the health of the sea Algaetopia stands on
💰 Economy   — the solvency of the community treasury
🎭 Culture   — the richness of civic and cultural life
🤝 Trust     — how much residents trust your decisions

Each pillar starts at 50 / 100. Each choice nudges 1–4 of them.`,
  },
  {
    label: "▸ ALGAETOPIA · BRIEFING · 3 / 5",
    title: "The Death Lines",
    body:
`Any pillar dropping to 5 or below — instant failure ending.
Any pillar climbing to 95 or above — also instant failure ending.

Stay in balance. The middle is harder than it looks: every choice that helps one pillar usually costs another.

There are 8 ways to fail this way. There are 5 ways to win, and 3 hidden ways to walk away.`,
  },
  {
    label: "▸ ALGAETOPIA · BRIEFING · 4 / 5",
    title: "Cause and Effect",
    body:
`Some choices come back. Sign a big export contract → workers strike a few rounds later. Welcome capital → expect demands. Suppress a story → expect a whistleblower.

Five chains are loaded into this run. The system never tells you which choices are loaded. It never forgets either.

Special characters (Grandma Lin, Engineer Wang, the Investor) only show up once per run. Read carefully — you don't get a second chance.`,
  },
  {
    label: "▸ ALGAETOPIA · BRIEFING · 5 / 5",
    title: "The Tools You Have",
    body:
`• The HUD shows your four pillars at all times (bottom-right).
• The game auto-saves after every choice. SAVE button is top-right of the game screen if you want to be sure.
• Click any of the five system icons (bottom-centre) to inspect that part of the city.
• If you ever want lore, characters, rules — open Database from the main menu.

Inspector Hu is waiting at the dock. Twenty years. Try to keep it afloat.`,
  },
];

export function IntroBriefing() {
  const finishIntro = useGame(s => s.finishIntro);
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const isLast = page === PAGES.length - 1;

  const goNext = () => {
    if (isLast) finishIntro();
    else { setDirection(1); setPage(p => p + 1); }
  };
  const goPrev = () => {
    if (page === 0) return;
    setDirection(-1);
    setPage(p => p - 1);
  };
  const skip = () => finishIntro();

  const p = PAGES[page];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Stage background="radial-gradient(ellipse 1400px 800px at 50% 30%, #0a3b48 0%, #04121a 80%)">
        {/* faint grid */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(255,255,255,0.6) 1px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* main card */}
        <div
          className="absolute"
          style={{ left: 280, top: 200, right: 280, bottom: 220 }}
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={page}
              custom={direction}
              initial={{ x: direction * 60, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -direction * 60, opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.25, 1] }}
              className="relative h-full px-16 py-12"
              style={{
                background: "linear-gradient(180deg, rgba(8,30,38,0.92) 0%, rgba(4,18,26,0.95) 100%)",
                border: `1px solid ${HUD_CYAN}66`,
                borderRadius: 4,
                boxShadow: `0 12px 60px rgba(0,0,0,0.55), inset 0 0 30px ${HUD_CYAN}11`,
              }}
            >
              <CornerBracketsLite accent={HUD_CYAN} inset={10} size={18} />

              <div
                className="text-[12px] tracking-[0.5em] mb-6"
                style={{ color: HUD_CYAN, fontWeight: 500 }}
              >
                {p.label}
              </div>

              <div
                className="mb-8 text-white"
                style={{
                  fontFamily: "Sora, sans-serif",
                  fontWeight: 800,
                  fontSize: 42,
                  letterSpacing: "0.02em",
                  textShadow: "0 0 24px rgba(0,0,0,0.5)",
                }}
              >
                {p.title}
              </div>

              <div
                className="text-white/85 whitespace-pre-line"
                style={{
                  fontWeight: 300,
                  fontSize: 17,
                  lineHeight: 1.65,
                  maxWidth: 760,
                }}
              >
                {p.body}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Page dots */}
        <div
          className="absolute left-1/2 flex gap-2"
          style={{ top: 130, transform: "translateX(-50%)" }}
        >
          {PAGES.map((_, i) => (
            <div
              key={i}
              className="transition-all"
              style={{
                width: i === page ? 28 : 10,
                height: 4,
                background: i <= page ? HUD_CYAN : "rgba(255,255,255,0.18)",
                boxShadow: i === page ? `0 0 8px ${HUD_CYAN}` : "none",
                borderRadius: 2,
              }}
            />
          ))}
        </div>

        {/* Bottom controls */}
        <div
          className="absolute flex items-center"
          style={{ left: 280, right: 280, bottom: 130, justifyContent: "space-between" }}
        >
          <button
            onClick={goPrev}
            disabled={page === 0}
            className="px-5 py-3 text-[12px] tracking-[0.4em] transition"
            style={{
              border: `1px solid ${page === 0 ? "rgba(120,140,150,0.30)" : `${HUD_CYAN}66`}`,
              background: "rgba(0,0,0,0.4)",
              borderRadius: 2,
              color: page === 0 ? "rgba(180,190,195,0.4)" : "rgba(255,255,255,0.85)",
              cursor: page === 0 ? "not-allowed" : "pointer",
            }}
          >
            ← BACK
          </button>

          <button
            onClick={skip}
            className="text-[11px] tracking-[0.4em] text-white/55 transition hover:text-white/85"
          >
            SKIP BRIEFING
          </button>

          <button
            onClick={goNext}
            className="px-7 py-3 text-[12px] tracking-[0.4em] transition flex items-center gap-3"
            style={{
              background: HUD_CYAN,
              color: "#04121a",
              fontWeight: 700,
              borderRadius: 2,
              boxShadow: `0 0 12px ${HUD_CYAN}88`,
            }}
          >
            {isLast ? "BEGIN YEAR 1" : "NEXT"}
            <ArrowRightIcon size={16} color="#04121a" />
          </button>
        </div>
      </Stage>
    </motion.section>
  );
}
