import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useGame } from "../state/store";
import { CFG, META, type Key } from "../data/events";
import { Stage } from "./Stage";
import {
  LogoMark,
  HelpIcon,
  SettingsIcon,
  CloseIcon,
  EnergyIcon,
  ProductionIcon,
  LivingIcon,
  WasteIcon,
  TransportIcon,
  FundIcon,
  AlgaeIcon,
  PeopleIcon,
  PlayIcon,
  PauseIcon,
  ArrowRightIcon,
  EcoIcon,
  EconIcon,
  CultIcon,
  TrustIcon,
} from "./icons";
import { MetricRing, MicroBars, ResourceChip, TimeCode } from "./ui-frames";
import { asset } from "../utils/asset";

/* ------------------------------------------------------------------ */
/*  Sub-system metadata (5 inspection panels at the bottom)            */
/* ------------------------------------------------------------------ */

type SystemId = "energy" | "production" | "living" | "waste" | "transport";

const SYSTEMS: { id: SystemId; label: string; Icon: (p: { size?: number; color?: string }) => JSX.Element; flavor: string }[] = [
  { id: "energy",     label: "Energy System",      Icon: EnergyIcon,     flavor: "tide turbines · algae bio-cells · grid load 67%" },
  { id: "production", label: "Production System",  Icon: ProductionIcon, flavor: "algae harvest · bio-fab lines · output stable" },
  { id: "living",     label: "Habitat System",     Icon: LivingIcon,     flavor: "12 districts · 4,800 residents · housing nominal" },
  { id: "waste",      label: "Ecology System",     Icon: WasteIcon,      flavor: "wetlands · reef nursery · water clarity 94%" },
  { id: "transport",  label: "Transport System",   Icon: TransportIcon,  flavor: "ferries · sky-rail · 2 docks online" },
];

/**
 * Game screen — pixel-aligned to Figma "Slide 16:9 - 51":
 *   • 1920×1080 stage, uniformly scaled to viewport
 *   • Top-left: brand mark + round/year + 3-row resource panel
 *   • Top-centre: mode label
 *   • Top-right: help / settings / back
 *   • Centre: HUD-styled decision card
 *   • Right-bottom: vital signs (4 pillar bars, no numbers)
 *   • Bottom-centre: 5 system buttons (Energy "selected" + 4 hex)
 *   • Bottom-left: play / pause controls
 *
 * HUD primary cyan = #25fff6 (sourced from Figma node fills).
 */

const GAME_BG = asset("/figma/slide-44-bg.jpg");
const HUD_CYAN = "#25fff6";

const PILLAR_ICON: Record<Key, (p: { size?: number }) => JSX.Element> = {
  eco: EcoIcon,
  econ: EconIcon,
  cult: CultIcon,
  trust: TrustIcon,
};

/* ------------------------------------------------------------------ */
/*  Sub-components                                                    */
/* ------------------------------------------------------------------ */

function VitalBar({
  k,
  value,
  label,
  top,
}: {
  k: Key;
  value: number;
  label: string;
  top: number;
}) {
  const danger = value <= CFG.DANGER_LOW || value >= CFG.DANGER_HIGH;
  const meta = META[k];
  const Icon = PILLAR_ICON[k];
  return (
    <div className="absolute" style={{ left: 1580, top, width: 300 }}>
      <div className="flex items-center gap-2">
        <Icon size={14} />
        <div
          className="text-[11px] tracking-[0.18em] uppercase text-white/85"
          style={{ fontWeight: 500 }}
        >
          {label}
        </div>
        <div
          className="ml-auto text-[11px]"
          style={{
            color: meta.color,
            fontFamily: "Sora",
            fontWeight: 700,
            letterSpacing: "0.05em",
            textShadow: `0 0 6px ${meta.color}66`,
          }}
        >
          {Math.round(value)}
          <span className="text-white/40 text-[9px] ml-0.5">/100</span>
        </div>
      </div>
      <div
        className={`relative mt-1.5 h-2 overflow-hidden rounded-[1px] bg-white/10 ${
          danger ? "animate-pulse-danger" : ""
        }`}
        style={{ border: `1px solid ${meta.color}33` }}
      >
        {/* tick marks */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `repeating-linear-gradient(90deg, transparent 0, transparent 9px, rgba(255,255,255,0.10) 9px, rgba(255,255,255,0.10) 10px)`,
        }} />
        <motion.div
          initial={false}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
          className="absolute inset-y-0 left-0"
          style={{
            background: `linear-gradient(90deg, ${meta.color}aa, ${meta.color})`,
            boxShadow: `0 0 8px ${meta.color}`,
          }}
        />
      </div>
    </div>
  );
}

function CornerBrackets({ accent = HUD_CYAN, inset = 8, size = 16 }: { accent?: string; inset?: number; size?: number }) {
  const positions = [
    { tl: { top: inset, left: inset, borderTop: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` } },
    { tr: { top: inset, right: inset, borderTop: `2px solid ${accent}`, borderRight: `2px solid ${accent}` } },
    { bl: { bottom: inset, left: inset, borderBottom: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` } },
    { br: { bottom: inset, right: inset, borderBottom: `2px solid ${accent}`, borderRight: `2px solid ${accent}` } },
  ];
  return (
    <>
      {positions.map((pos, i) => {
        const v = Object.values(pos)[0] as React.CSSProperties;
        return (
          <span
            key={i}
            className="absolute pointer-events-none"
            style={{ ...v, width: size, height: size }}
          />
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  Main                                                               */
/* ------------------------------------------------------------------ */

export function GameScreen() {
  const { phase, current, round, eco, econ, cult, trust, lastResult, choose, advance, toMenu, saveNow } =
    useGame();
  const values: Record<Key, number> = { eco, econ, cult, trust };
  const [activeSystem, setActiveSystem] = useState<SystemId>("energy");
  const [savedFlash, setSavedFlash] = useState(false);
  const handleSave = () => {
    saveNow();
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 1500);
  };
  const activeMeta = SYSTEMS.find(s => s.id === activeSystem)!;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Stage
        background={`url(${GAME_BG}) center/cover no-repeat`}
      >
        {/* darken so HUD reads — but lighter than before to let the city show */}
        <div className="absolute inset-0 pointer-events-none" style={{
          background: "radial-gradient(ellipse 1500px 900px at 50% 60%, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.55) 100%)",
        }} />
        {/* faint hex grid for techy feel */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(47,240,192,0.6) 1px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />
        {/* slow vertical scan-line wash */}
        <div
          className="absolute pointer-events-none scan-down-slow"
          style={{ left: 0, top: 0, width: "100%", height: 200 }}
        />
        {/* corner watermark — bottom-right "sys ok" indicator */}
        <div
          className="absolute pointer-events-none flex items-center gap-1.5"
          style={{ right: 30, bottom: 18, color: HUD_CYAN }}
        >
          <span style={{ width: 6, height: 6, background: HUD_CYAN, borderRadius: "50%", boxShadow: `0 0 8px ${HUD_CYAN}` }} className="hud-pulse" />
          <span className="text-[9px] tracking-[0.32em] text-white/55" style={{ fontWeight: 500 }}>SYS · ONLINE</span>
        </div>
        {/* === LEFT TOP — brand + date + resources (Slide 51 spec) === */}
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute"
          style={{ left: 55, top: 32 }}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <LogoMark size={36} />
              {/* slow radar sweep behind logo */}
              <div
                className="absolute inset-0 radar-sweep pointer-events-none"
                style={{
                  background: `conic-gradient(from 0deg, transparent 0%, ${HUD_CYAN}55 8%, transparent 16%)`,
                  borderRadius: "50%",
                  filter: "blur(2px)",
                }}
              />
            </div>
            <div>
              <div
                className="text-[20px] text-white tracking-wide"
                style={{ fontWeight: 700, letterSpacing: "0.06em" }}
              >
                ALGAETOPIA
              </div>
              <div
                className="text-[10px] tracking-[0.32em] flex items-center gap-2 mt-0.5"
                style={{ color: HUD_CYAN, fontWeight: 500 }}
              >
                <span>ROUND {String(round).padStart(2, "0")}</span>
                <span style={{ width: 4, height: 4, background: HUD_CYAN, borderRadius: 1 }} />
                <span>YEAR {Math.ceil(round / 3) + 2059}</span>
              </div>
            </div>
          </div>

          {/* HUD frame around the resource chips */}
          <div
            className="relative mt-5 px-4 py-3"
            style={{
              background:
                "linear-gradient(180deg, rgba(8,30,38,0.65) 0%, rgba(4,18,26,0.78) 100%)",
              border: `1px solid ${HUD_CYAN}33`,
              borderRadius: 2,
              clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
            }}
          >
            <div className="absolute -top-px left-3" style={{ width: 30, height: 1, background: HUD_CYAN, boxShadow: `0 0 6px ${HUD_CYAN}` }} />
            <div className="space-y-2.5">
              <ResourceChip icon={<FundIcon size={14} color={HUD_CYAN} />}    label="Fund"       value="1,255,348" />
              <ResourceChip icon={<AlgaeIcon size={14} color={HUD_CYAN} />}   label="Algae"      value="3,175,448" />
              <ResourceChip icon={<PeopleIcon size={14} color={HUD_CYAN} />}  label="Population" value="50,000" />
            </div>
            {/* live ticker bars (decorative) */}
            <div className="mt-3 pt-2 flex items-end gap-1" style={{ borderTop: `1px solid ${HUD_CYAN}22` }}>
              <span className="text-[8px] tracking-[0.3em] text-white/40 mr-1" style={{ fontWeight: 500 }}>STREAM</span>
              <MicroBars count={14} width={140} height={14} accent={HUD_CYAN} />
            </div>
          </div>
        </motion.div>

        {/* === TOP CENTRE — current inspection (driven by 5 system buttons) === */}
        <motion.div
          key={activeSystem}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.35 }}
          className="absolute flex items-center gap-3"
          style={{ left: 760, top: 22 }}
        >
          <span
            className="text-[11px] tracking-[0.4em]"
            style={{ color: HUD_CYAN, opacity: 0.85 }}
          >
            ▸ INSPECTING
          </span>
          <span
            className="text-[18px] text-white"
            style={{ fontWeight: 400, letterSpacing: "0.06em" }}
          >
            {activeMeta.label.toUpperCase()}
          </span>
          <span
            className="text-[11px] tracking-[0.18em] text-white/55"
            style={{ fontWeight: 300 }}
          >
            · {activeMeta.flavor}
          </span>
        </motion.div>

        {/* === RIGHT TOP — back / save / help / settings === */}
        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute flex items-center gap-3"
          style={{ left: 1620, top: 22 }}
        >
          <TimeCode accent={HUD_CYAN} />
          <div style={{ width: 1, height: 16, background: `${HUD_CYAN}55` }} />
          <button
            onClick={toMenu}
            className="grid place-items-center rounded-full transition hover:bg-white/10"
            style={{ width: 32, height: 32 }}
            title="Back to menu"
          >
            <CloseIcon size={28} />
          </button>
          <button
            onClick={handleSave}
            className="grid place-items-center rounded-full transition hover:bg-white/10"
            style={{ width: 32, height: 32 }}
            title="Save"
          >
            {/* simple disk icon */}
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={HUD_CYAN} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 4h11l4 4v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
              <path d="M8 4v5h8V4" />
              <path d="M8 14h8v6H8z" />
            </svg>
          </button>
          <button
            disabled
            className="grid place-items-center rounded-full"
            style={{ width: 32, height: 32, opacity: 0.6 }}
            title="Help"
          >
            <HelpIcon size={28} />
          </button>
          <button
            disabled
            className="grid place-items-center rounded-full"
            style={{ width: 32, height: 32, opacity: 0.6 }}
            title="Settings"
          >
            <SettingsIcon size={28} />
          </button>
        </motion.div>

        {/* === Saved-flash toast === */}
        <AnimatePresence>
          {savedFlash && (
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute text-[11px] tracking-[0.4em] px-3 py-1.5 pointer-events-none"
              style={{
                left: 1700,
                top: 60,
                color: HUD_CYAN,
                background: "rgba(8,28,36,0.85)",
                border: `1px solid ${HUD_CYAN}88`,
                borderRadius: 2,
                boxShadow: `0 0 12px ${HUD_CYAN}55`,
              }}
            >
              ▸ SAVED
            </motion.div>
          )}
        </AnimatePresence>

        {/* === MAIN CARD — centred === */}
        <div className="absolute" style={{ left: 510, top: 280, width: 900 }}>
          <AnimatePresence mode="wait">
            {phase === "playing" && current && (
              <motion.div
                key={current.id + round + "-q"}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -30, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardPanel>
                  <CardHeader icon={current.icon} role={current.role} tag={current.tag} />
                  <div className="mt-5 text-[18px] leading-[1.7] text-white/95 px-1">
                    {current.text}
                  </div>
                  <div className="mt-7 grid grid-cols-2 gap-4">
                    <ChoiceBtn side="A" label={current.L.label} onClick={() => choose("L")} />
                    <ChoiceBtn side="B" label={current.R.label} onClick={() => choose("R")} />
                  </div>
                </CardPanel>
              </motion.div>
            )}

            {phase === "result" && current && (
              <motion.div
                key={current.id + round + "-r"}
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -30, opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CardPanel>
                  <CardHeader icon={current.icon} role={current.role} tag="OUTCOME LOG" />
                  <div
                    className="mt-5 text-[18px] leading-[1.8] px-1"
                    style={{ color: HUD_CYAN }}
                  >
                    {lastResult}
                  </div>
                  <button
                    onClick={advance}
                    className="mt-8 w-full py-4 text-[15px] font-bold tracking-[0.4em] text-bg0 transition hover:brightness-110 flex items-center justify-center gap-3"
                    style={{
                      background: `linear-gradient(90deg, #1f9e85, ${HUD_CYAN})`,
                      borderRadius: 2,
                    }}
                  >
                    CONTINUE
                    <ArrowRightIcon size={18} color="#04121a" />
                  </button>
                </CardPanel>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* === RIGHT BOTTOM — vital signs panel === */}
        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="absolute"
          style={{ left: 1560, top: 600, width: 340, height: 380 }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, rgba(8,30,38,0.85) 0%, rgba(4,18,26,0.92) 100%)",
              border: `1px solid ${HUD_CYAN}55`,
              borderRadius: 2,
              boxShadow: `inset 0 0 30px ${HUD_CYAN}10`,
              clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)",
            }}
          />
          <div
            className="absolute -top-px left-3"
            style={{ width: 30, height: 1, background: HUD_CYAN, boxShadow: `0 0 6px ${HUD_CYAN}` }}
          />
          <div
            className="absolute -top-px"
            style={{ right: 36, width: 30, height: 1, background: HUD_CYAN, boxShadow: `0 0 6px ${HUD_CYAN}` }}
          />
          {/* L-corner brackets */}
          <span className="absolute pointer-events-none" style={{ top: 5, left: 5, width: 14, height: 14, borderTop: `1.5px solid ${HUD_CYAN}`, borderLeft: `1.5px solid ${HUD_CYAN}` }} />
          <span className="absolute pointer-events-none" style={{ bottom: 5, left: 5, width: 14, height: 14, borderBottom: `1.5px solid ${HUD_CYAN}`, borderLeft: `1.5px solid ${HUD_CYAN}` }} />
          <span className="absolute pointer-events-none" style={{ bottom: 5, right: 5, width: 14, height: 14, borderBottom: `1.5px solid ${HUD_CYAN}`, borderRight: `1.5px solid ${HUD_CYAN}` }} />
          <div
            className="absolute left-3 top-2 flex items-center gap-2"
          >
            <span className="text-[10px] tracking-[0.32em] hud-pulse" style={{ color: HUD_CYAN, fontWeight: 600 }}>
              VITAL SIGNS
            </span>
            <span className="text-[9px] tracking-[0.2em] text-white/40">
              · LIVE
            </span>
          </div>
          {/* unit tick row */}
          <div className="absolute right-3 top-2.5 flex gap-0.5 chev-flow">
            <span style={{ width: 3, height: 8, background: `${HUD_CYAN}80` }} />
            <span style={{ width: 3, height: 8, background: `${HUD_CYAN}80` }} />
            <span style={{ width: 3, height: 8, background: `${HUD_CYAN}80` }} />
            <span style={{ width: 3, height: 8, background: `${HUD_CYAN}80` }} />
          </div>

          {/* Two metric rings (top half) */}
          <div className="absolute flex justify-around w-full" style={{ top: 38 }}>
            <div className="flex flex-col items-center gap-1.5">
              <MetricRing
                value={values.eco}
                label="Habitat"
                size={104}
                accent={META.eco.color}
                danger={values.eco <= CFG.DANGER_LOW || values.eco >= CFG.DANGER_HIGH}
              />
              <div className="flex items-center gap-1.5 text-[10px]" style={{ color: META.eco.color, letterSpacing: "0.15em", fontWeight: 500 }}>
                <EcoIcon size={11} />
                Habitability
              </div>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <MetricRing
                value={values.trust}
                label="Trust"
                size={104}
                accent={META.trust.color}
                danger={values.trust <= CFG.DANGER_LOW || values.trust >= CFG.DANGER_HIGH}
              />
              <div className="flex items-center gap-1.5 text-[10px]" style={{ color: META.trust.color, letterSpacing: "0.15em", fontWeight: 500 }}>
                <TrustIcon size={11} />
                Civic Trust
              </div>
            </div>
          </div>
        </motion.div>
        {/* the bottom 2 bars sit inside the panel */}
        <VitalBar k="econ" value={values.econ} label="Resident Satisfaction" top={830} />
        <VitalBar k="cult" value={values.cult} label="Resource Utilization" top={905} />

        {/* === BOTTOM LEFT — telemetry panel + play / pause === */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="absolute"
          style={{ left: 30, top: 940, width: 600 }}
        >
          <div
            className="relative px-4 py-3 flex items-center gap-4"
            style={{
              background:
                "linear-gradient(90deg, rgba(8,30,38,0.85) 0%, rgba(4,18,26,0.6) 100%)",
              border: `1px solid ${HUD_CYAN}33`,
              borderRadius: 2,
              clipPath: "polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%)",
            }}
          >
            <div className="flex gap-1.5">
              <button
                disabled
                className="grid place-items-center"
                style={{
                  width: 30, height: 30,
                  border: `1px solid ${HUD_CYAN}99`,
                  background: `${HUD_CYAN}1a`,
                  borderRadius: 2,
                }}
              >
                <PlayIcon size={12} />
              </button>
              <button
                disabled
                className="grid place-items-center"
                style={{
                  width: 30, height: 30,
                  border: `1px solid ${HUD_CYAN}66`,
                  background: "rgba(0,0,0,0.4)",
                  borderRadius: 2,
                }}
              >
                <PauseIcon size={12} />
              </button>
            </div>
            <div style={{ width: 1, height: 24, background: `${HUD_CYAN}33` }} />
            <div className="flex flex-col">
              <span className="text-[8px] tracking-[0.3em] text-white/40" style={{ fontWeight: 500 }}>TELEMETRY</span>
              <span className="text-[10px] tracking-[0.18em]" style={{ color: HUD_CYAN, fontFamily: "Sora", fontWeight: 600 }}>
                LINK · STABLE
              </span>
            </div>
            <div className="flex-1">
              <MicroBars count={32} width={300} height={22} accent={HUD_CYAN} seed={1} />
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[8px] tracking-[0.3em] text-white/40" style={{ fontWeight: 500 }}>FLUX</span>
              <span className="text-[11px]" style={{ color: HUD_CYAN, fontFamily: "Sora", fontWeight: 700 }}>
                +{(Math.sin(round * 1.7) * 12 + 47).toFixed(1)}<span className="text-[8px] text-white/50 ml-0.5">kW/s</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* === BOTTOM CENTRE — system inspection buttons (data-driven) === */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="absolute"
          style={{ left: 670, top: 980, width: 720 }}
        >
          {/* Top connector rail (like P2-04 timeline) */}
          <div
            className="absolute pointer-events-none"
            style={{
              left: 60, right: 60, top: -8, height: 1,
              background: `linear-gradient(90deg, transparent 0%, ${HUD_CYAN}55 12%, ${HUD_CYAN}55 88%, transparent 100%)`,
            }}
          />
          {/* anchor dots above each tile */}
          {[0, 1, 2, 3, 4].map(i => (
            <div
              key={i}
              className="absolute pointer-events-none"
              style={{
                left: 80 + i * 140,
                top: -11,
                width: 6,
                height: 6,
                background: HUD_CYAN,
                borderRadius: 1,
                boxShadow: `0 0 6px ${HUD_CYAN}`,
              }}
            />
          ))}
          {SYSTEMS.map((s, i) => {
            const isActive = s.id === activeSystem;
            // 5 fixed slots, evenly spaced — active state is a highlight, not a layout change
            const x = 50 + i * 140;

            return (
              <motion.button
                key={s.id}
                onClick={() => setActiveSystem(s.id)}
                whileHover={{ y: -2 }}
                className="absolute group"
                style={{
                  left: x,
                  top: 0,
                  width: 60,
                  height: 70,
                  cursor: "pointer",
                  background: "transparent",
                  border: 0,
                }}
                title={s.label}
              >
                {/* hex tile */}
                <div
                  className="absolute grid place-items-center transition"
                  style={{
                    left: 0, top: 0,
                    width: 60, height: 60,
                    clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                    background: isActive
                      ? `linear-gradient(180deg, ${HUD_CYAN}55 0%, ${HUD_CYAN}11 100%)`
                      : "rgba(8,28,36,0.78)",
                    boxShadow: isActive
                      ? `0 0 16px ${HUD_CYAN}aa, inset 0 0 12px ${HUD_CYAN}33`
                      : "none",
                  }}
                >
                  {/* hex outline (slightly inset so it shows through clip-path) */}
                  <s.Icon size={26} color={isActive ? HUD_CYAN : `${HUD_CYAN}b0`} />
                </div>
                {/* hex outer border (drawn via second layer because clipPath strips border) */}
                <svg
                  className="absolute pointer-events-none"
                  width="60" height="60"
                  style={{ left: 0, top: 0 }}
                >
                  <polygon
                    points="30,1 58,16 58,44 30,59 2,44 2,16"
                    fill="none"
                    stroke={isActive ? HUD_CYAN : `${HUD_CYAN}80`}
                    strokeWidth={isActive ? 1.5 : 1}
                  />
                </svg>
                {/* label */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 text-[8px] tracking-[0.2em] uppercase whitespace-nowrap"
                  style={{
                    top: 62,
                    color: isActive ? HUD_CYAN : "rgba(255,255,255,0.55)",
                    fontWeight: 600,
                    textShadow: isActive ? `0 0 6px ${HUD_CYAN}80` : "none",
                  }}
                >
                  {s.label.split(" ")[0]}
                </div>
                {/* down-arrow indicator on active */}
                {isActive && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2"
                    style={{
                      top: -14,
                      width: 0,
                      height: 0,
                      borderLeft: "5px solid transparent",
                      borderRight: "5px solid transparent",
                      borderTop: `7px solid ${HUD_CYAN}`,
                      filter: `drop-shadow(0 0 4px ${HUD_CYAN})`,
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </Stage>
    </motion.section>
  );
}

/* ------------------------------------------------------------------ */
/*  Card sub-components                                                */
/* ------------------------------------------------------------------ */

function CardPanel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative px-8 py-7"
      style={{
        background: "linear-gradient(180deg, rgba(8,30,38,0.92) 0%, rgba(4,18,26,0.95) 100%)",
        border: `1px solid ${HUD_CYAN}55`,
        borderRadius: 4,
        boxShadow: `0 12px 60px rgba(0,0,0,0.55), inset 0 0 30px ${HUD_CYAN}0d`,
      }}
    >
      <CornerBrackets />
      <div
        className="absolute -top-px left-6"
        style={{ width: 60, height: 1, background: HUD_CYAN, boxShadow: `0 0 8px ${HUD_CYAN}` }}
      />
      <div
        className="absolute -top-px right-6"
        style={{ width: 60, height: 1, background: HUD_CYAN, boxShadow: `0 0 8px ${HUD_CYAN}` }}
      />
      {children}
    </div>
  );
}

function CardHeader({ icon, role, tag }: { icon: string; role: string; tag: string }) {
  return (
    <div className="flex items-center gap-4">
      <div
        className="grid h-14 w-14 place-items-center rounded-full text-[28px]"
        style={{
          border: `1px solid ${HUD_CYAN}80`,
          background: `${HUD_CYAN}11`,
        }}
      >
        {icon}
      </div>
      <div>
        <div
          className="text-[16px] tracking-wider text-white uppercase"
          style={{ fontWeight: 700 }}
        >
          {role}
        </div>
        <div
          className="text-[12px] tracking-[0.2em]"
          style={{ color: HUD_CYAN, fontWeight: 300 }}
        >
          {tag}
        </div>
      </div>
      <div
        className="ml-auto text-[10px] tracking-[0.3em]"
        style={{ color: HUD_CYAN, opacity: 0.6 }}
      >
        INCOMING · 02:14
      </div>
    </div>
  );
}

function ChoiceBtn({
  side,
  label,
  onClick,
}: {
  side: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group relative px-5 py-4 text-left transition hover:-translate-y-0.5 overflow-hidden"
      style={{
        background: "rgba(8,28,36,0.7)",
        border: `1px solid ${HUD_CYAN}55`,
        borderRadius: 2,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = `${HUD_CYAN}22`;
        e.currentTarget.style.borderColor = HUD_CYAN;
        e.currentTarget.style.boxShadow = `0 0 18px ${HUD_CYAN}55`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = "rgba(8,28,36,0.7)";
        e.currentTarget.style.borderColor = `${HUD_CYAN}55`;
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="text-[11px] tracking-[0.3em] mb-2" style={{ color: HUD_CYAN }}>
        OPTION {side}
      </div>
      <div className="text-[15px] text-white/95 leading-snug">{label}</div>
    </button>
  );
}
