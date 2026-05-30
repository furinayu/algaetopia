import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useGame } from "../state/store";
import { Stage } from "./Stage";
import { CornerBracketsLite } from "./icons-extra";
import { ScreenTitle } from "./ui-frames";
import {
  CODEX_WORLD,
  CODEX_PILLARS,
  CODEX_CHARACTERS,
  CODEX_RULES,
  CODEX_GLOSSARY,
  type CodexEntry,
} from "../data/codex";

const HUD_CYAN = "#25fff6";

type Tab = "world" | "pillars" | "characters" | "rules" | "glossary";

const TABS: { id: Tab; label: string; data: CodexEntry[] }[] = [
  { id: "world",      label: "World",      data: CODEX_WORLD },
  { id: "pillars",    label: "Pillars",    data: CODEX_PILLARS },
  { id: "characters", label: "Characters", data: CODEX_CHARACTERS },
  { id: "rules",      label: "Rules",      data: CODEX_RULES },
  { id: "glossary",   label: "Glossary",   data: CODEX_GLOSSARY },
];

export function DatabaseScreen() {
  const toMenu = useGame(s => s.toMenu);
  const [tab, setTab] = useState<Tab>("world");
  const entries = useMemo(() => TABS.find(t => t.id === tab)!.data, [tab]);
  const [selectedId, setSelectedId] = useState<string>(entries[0].id);

  // Reset selection when tab changes
  const visibleSelected = entries.find(e => e.id === selectedId) ?? entries[0];

  const handleTab = (id: Tab) => {
    setTab(id);
    setSelectedId(TABS.find(t => t.id === id)!.data[0].id);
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
        <div className="absolute pointer-events-none scan-down-slow" style={{ left: 0, top: 0, width: "100%", height: 240 }} />

        {/* Header */}
        <div className="absolute" style={{ left: 80, top: 50 }}>
          <ScreenTitle
            kicker="ALGAETOPIA · DATABASE"
            title="Codex"
            subtitle="World · pillars · characters · rules · glossary."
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
        <div className="absolute flex gap-2" style={{ right: 80, top: 100 }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleTab(t.id)}
                className="px-5 py-3 text-[12px] tracking-[0.3em] transition data-card"
                style={{
                  background: active ? `${HUD_CYAN}22` : "rgba(8,28,36,0.6)",
                  border: `1px solid ${active ? HUD_CYAN : `${HUD_CYAN}55`}`,
                  color: active ? HUD_CYAN : "white",
                  fontWeight: 500,
                  borderRadius: 2,
                }}
              >
                {t.label.toUpperCase()}
                <span className="ml-3 opacity-60 text-[10px]">{t.data.length}</span>
              </button>
            );
          })}
        </div>

        {/* Two-column body: list (left) + content (right) */}
        <div className="absolute flex gap-5" style={{ left: 80, right: 80, top: 290, bottom: 80 }}>
          {/* Left column: entry list */}
          <div className="flex flex-col gap-2 overflow-y-auto archive-scroll" style={{ width: 320, flexShrink: 0 }}>
            {entries.map(e => {
              const active = e.id === visibleSelected.id;
              return (
                <button
                  key={e.id}
                  onClick={() => setSelectedId(e.id)}
                  className="px-4 py-3 text-left transition"
                  style={{
                    background: active ? `${HUD_CYAN}1c` : "rgba(8,28,36,0.55)",
                    border: `1px solid ${active ? HUD_CYAN : `${HUD_CYAN}33`}`,
                    borderRadius: 2,
                    color: active ? "white" : "rgba(220,240,240,0.7)",
                    boxShadow: active ? `inset 0 0 18px ${HUD_CYAN}22` : "none",
                  }}
                >
                  <div className="text-[14px]" style={{ fontWeight: 600, letterSpacing: "0.02em" }}>
                    {e.title}
                  </div>
                  {e.tag && (
                    <div className="text-[10px] tracking-[0.3em] mt-1" style={{ color: active ? HUD_CYAN : "rgba(180,200,200,0.55)" }}>
                      {e.tag.toUpperCase()}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right column: content */}
          <motion.div
            key={visibleSelected.id}
            initial={{ x: 30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="relative flex-1 px-12 py-10 overflow-y-auto"
            style={{
              background: "linear-gradient(180deg, rgba(8,30,38,0.92) 0%, rgba(4,18,26,0.95) 100%)",
              border: `1px solid ${HUD_CYAN}55`,
              borderRadius: 4,
              boxShadow: `0 8px 36px rgba(0,0,0,0.45), inset 0 0 30px ${HUD_CYAN}0d`,
            }}
          >
            <CornerBracketsLite accent={HUD_CYAN} inset={10} size={16} />

            {visibleSelected.tag && (
              <div
                className="text-[11px] tracking-[0.5em] mb-4"
                style={{ color: HUD_CYAN, fontWeight: 500 }}
              >
                ▸ {visibleSelected.tag.toUpperCase()}
              </div>
            )}
            <div
              className="mb-6 text-white"
              style={{
                fontFamily: "Sora, sans-serif",
                fontWeight: 800,
                fontSize: 36,
                letterSpacing: "0.02em",
              }}
            >
              {visibleSelected.title}
            </div>
            <div
              className="text-white/85 whitespace-pre-line"
              style={{
                fontWeight: 300,
                fontSize: 16,
                lineHeight: 1.7,
                maxWidth: 760,
              }}
            >
              {visibleSelected.body}
            </div>
          </motion.div>
        </div>
      </Stage>
    </motion.section>
  );
}
