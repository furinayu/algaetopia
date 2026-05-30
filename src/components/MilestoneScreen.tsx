import { motion } from "framer-motion";
import { useGame } from "../state/store";
import { CFG, type Key } from "../data/events";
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
  EcoIcon,
  EconIcon,
  CultIcon,
  TrustIcon,
} from "./icons";
import { META } from "../data/events";
import { asset } from "../utils/asset";

const HUD_CYAN = "#25fff6";
const GAME_BG = asset("/figma/slide-44-bg.jpg");

const PILLAR_ICON: Record<Key, (p: { size?: number }) => JSX.Element> = {
  eco: EcoIcon,
  econ: EconIcon,
  cult: CultIcon,
  trust: TrustIcon,
};

/**
 * Milestone card — used for the 4 fixed plot beats (Round 1/7/14/20).
 *
 * Same HUD framing as the regular game screen, but:
 *   • "CHAPTER" label appears above the card
 *   • 1–3 choice buttons (vs 2 for normal events)
 *   • No deck progress info
 */
export function MilestoneScreen() {
  const { milestone, round, eco, econ, cult, trust, chooseMilestone, toMenu } = useGame();
  if (!milestone) return null;
  const values: Record<Key, number> = { eco, econ, cult, trust };

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Stage background={`url(${GAME_BG}) center/cover no-repeat`}>
        {/* darken so HUD reads */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/50 pointer-events-none" />
        {/* hex grid */}
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(47,240,192,0.6) 1px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* === Top-left brand + chapter === */}
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute"
          style={{ left: 55, top: 32 }}
        >
          <div className="flex items-center gap-3">
            <LogoMark size={32} />
            <div>
              <div
                className="text-[18px] text-white tracking-wide"
                style={{ fontWeight: 600 }}
              >
                ALGAETOPIA
              </div>
              <div
                className="text-[10px] tracking-[0.3em]"
                style={{ color: HUD_CYAN, fontWeight: 400 }}
              >
                ROUND {String(round).padStart(2, "0")} · 2060
              </div>
            </div>
          </div>
          <div className="mt-5 space-y-[14px]">
            <ResourceRow Icon={FundIcon} label="Fund" value="STABLE" />
            <ResourceRow Icon={AlgaeIcon} label="Algae" value="GROWING" />
            <ResourceRow Icon={PeopleIcon} label="Population" value="50,000" />
          </div>
        </motion.div>

        {/* === Top-centre — CHAPTER label === */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="absolute"
          style={{ left: 0, right: 0, top: 22, textAlign: "center" }}
        >
          <div
            className="inline-block text-[12px] tracking-[0.5em] px-4 py-1"
            style={{
              color: HUD_CYAN,
              fontWeight: 500,
              border: `1px solid ${HUD_CYAN}66`,
              background: "rgba(0,0,0,0.5)",
              borderRadius: 2,
            }}
          >
            ◆ CHAPTER · {milestone.chapter.toUpperCase()}
          </div>
        </motion.div>

        {/* === Top-right — back / help / settings === */}
        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute flex items-center gap-2"
          style={{ left: 1726, top: 18 }}
        >
          <button
            onClick={toMenu}
            className="grid place-items-center rounded-full transition hover:bg-white/10"
            style={{ width: 32, height: 32 }}
          >
            <CloseIcon size={28} />
          </button>
          <button disabled className="grid place-items-center rounded-full" style={{ width: 32, height: 32, opacity: 0.6 }}>
            <HelpIcon size={28} />
          </button>
          <button disabled className="grid place-items-center rounded-full" style={{ width: 32, height: 32, opacity: 0.6 }}>
            <SettingsIcon size={28} />
          </button>
        </motion.div>

        {/* === Centre milestone card === */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="absolute"
          style={{ left: 460, top: 220, width: 1000 }}
        >
          <div
            className="relative px-10 py-9"
            style={{
              background: "linear-gradient(180deg, rgba(8,30,38,0.95) 0%, rgba(4,18,26,0.97) 100%)",
              border: `1px solid ${HUD_CYAN}80`,
              borderRadius: 4,
              boxShadow: `0 16px 80px rgba(0,0,0,0.7), inset 0 0 40px ${HUD_CYAN}10`,
            }}
          >
            {/* corner brackets */}
            {(["tl", "tr", "bl", "br"] as const).map(pos => {
              const v = {
                tl: { top: 10, left: 10, borderTop: `2px solid ${HUD_CYAN}`, borderLeft: `2px solid ${HUD_CYAN}` },
                tr: { top: 10, right: 10, borderTop: `2px solid ${HUD_CYAN}`, borderRight: `2px solid ${HUD_CYAN}` },
                bl: { bottom: 10, left: 10, borderBottom: `2px solid ${HUD_CYAN}`, borderLeft: `2px solid ${HUD_CYAN}` },
                br: { bottom: 10, right: 10, borderBottom: `2px solid ${HUD_CYAN}`, borderRight: `2px solid ${HUD_CYAN}` },
              }[pos] as React.CSSProperties;
              return (
                <span
                  key={pos}
                  className="absolute pointer-events-none"
                  style={{ ...v, width: 18, height: 18 }}
                />
              );
            })}
            <div
              className="absolute -top-px left-8"
              style={{ width: 80, height: 1, background: HUD_CYAN, boxShadow: `0 0 10px ${HUD_CYAN}` }}
            />
            <div
              className="absolute -top-px right-8"
              style={{ width: 80, height: 1, background: HUD_CYAN, boxShadow: `0 0 10px ${HUD_CYAN}` }}
            />

            {/* speaker header */}
            <div className="flex items-center gap-4 mb-6">
              <div
                className="grid h-16 w-16 place-items-center rounded-full text-[32px]"
                style={{ border: `1px solid ${HUD_CYAN}80`, background: `${HUD_CYAN}11` }}
              >
                {milestone.icon}
              </div>
              <div>
                <div
                  className="text-[18px] tracking-wider text-white uppercase"
                  style={{ fontWeight: 700 }}
                >
                  {milestone.role}
                </div>
                <div
                  className="text-[13px] tracking-[0.2em]"
                  style={{ color: HUD_CYAN, fontWeight: 300 }}
                >
                  {milestone.tag}
                </div>
              </div>
              <div
                className="ml-auto text-[11px] tracking-[0.3em]"
                style={{ color: HUD_CYAN, opacity: 0.6 }}
              >
                MILESTONE · {milestone.id}
              </div>
            </div>

            {/* card text */}
            <div className="text-[20px] leading-[1.7] text-white/95 mb-8">
              {milestone.text}
            </div>

            {/* choices */}
            <div
              className={`grid gap-4 ${
                milestone.choices.length === 3
                  ? "grid-cols-3"
                  : milestone.choices.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-1"
              }`}
            >
              {milestone.choices.map((c, i) => (
                <button
                  key={i}
                  onClick={() => chooseMilestone(i)}
                  className="group px-5 py-4 text-left transition hover:-translate-y-0.5 overflow-hidden"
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
                    OPTION {String.fromCharCode(65 + i)}
                  </div>
                  <div className="text-[16px] text-white/95 leading-snug">{c.label}</div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* === Vital signs panel — same as game screen === */}
        <motion.div
          initial={{ x: 30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="absolute"
          style={{ left: 1600, top: 670, width: 300, height: 295 }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(180deg, rgba(8,30,38,0.85) 0%, rgba(4,18,26,0.92) 100%)",
              border: `1px solid ${HUD_CYAN}55`,
              borderRadius: 2,
              boxShadow: `inset 0 0 30px ${HUD_CYAN}10`,
            }}
          />
          <div className="absolute -top-px left-3" style={{ width: 30, height: 1, background: HUD_CYAN, boxShadow: `0 0 6px ${HUD_CYAN}` }} />
          <div className="absolute -top-px right-3" style={{ width: 30, height: 1, background: HUD_CYAN, boxShadow: `0 0 6px ${HUD_CYAN}` }} />
          <div
            className="absolute left-3 top-2 text-[10px] tracking-[0.3em] hud-pulse"
            style={{ color: HUD_CYAN }}
          >
            VITAL SIGNS
          </div>
        </motion.div>
        <VitalBar k="trust" value={values.trust} label="Civic Trust" top={710} />
        <VitalBar k="eco" value={values.eco} label="Habitability" top={772} />
        <VitalBar k="econ" value={values.econ} label="Resident Satisfaction" top={834} />
        <VitalBar k="cult" value={values.cult} label="Resource Utilization" top={896} />

        {/* play / pause */}
        <div className="absolute flex gap-2" style={{ left: 30, top: 1010 }}>
          <button disabled className="grid place-items-center" style={{ width: 40, height: 40, border: `1px solid ${HUD_CYAN}99`, background: "rgba(0,0,0,0.4)", borderRadius: 4 }}>
            <PlayIcon size={16} />
          </button>
          <button disabled className="grid place-items-center" style={{ width: 40, height: 40, border: `1px solid ${HUD_CYAN}99`, background: "rgba(0,0,0,0.4)", borderRadius: 4 }}>
            <PauseIcon size={16} />
          </button>
        </div>
        {/* system row (decorative on milestone screens too) */}
        <div className="absolute" style={{ left: 700, top: 990, width: 660 }}>
          <div
            className="absolute"
            style={{
              left: 0,
              top: -5,
              width: 126,
              height: 86,
              border: `1px solid ${HUD_CYAN}`,
              borderRadius: 2,
              background: `linear-gradient(180deg, ${HUD_CYAN}22 0%, transparent 100%)`,
              boxShadow: `0 0 12px ${HUD_CYAN}55`,
            }}
          >
            <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 8 }}>
              <EnergyIcon size={36} color={HUD_CYAN} />
            </div>
            <div className="absolute left-1/2 -translate-x-1/2 text-[10px] tracking-[0.2em]" style={{ bottom: 8, color: "white", fontWeight: 300 }}>
              Energy System
            </div>
          </div>
          {[ProductionIcon, LivingIcon, WasteIcon, TransportIcon].map((Icon, i) => (
            <button
              key={i}
              disabled
              className="absolute grid place-items-center"
              style={{
                left: 166 + i * 134,
                top: 14,
                width: 60,
                height: 60,
                clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                background: "rgba(8,28,36,0.78)",
                border: `1px solid ${HUD_CYAN}80`,
              }}
            >
              <Icon size={28} color="white" />
            </button>
          ))}
        </div>
      </Stage>
    </motion.section>
  );
}

function ResourceRow({
  Icon, label, value,
}: {
  Icon: (p: { size?: number; color?: string }) => JSX.Element;
  label: string; value: string;
}) {
  return (
    <div className="flex items-center gap-3 text-white" style={{ fontWeight: 400 }}>
      <Icon size={20} color={HUD_CYAN} />
      <span className="text-[16px] w-[100px]">{label}</span>
      <span className="text-[16px]" style={{ fontWeight: 300, color: HUD_CYAN }}>
        {value}
      </span>
    </div>
  );
}

function VitalBar({
  k, value, label, top,
}: {
  k: Key; value: number; label: string; top: number;
}) {
  const danger = value <= CFG.DANGER_LOW || value >= CFG.DANGER_HIGH;
  const meta = META[k];
  const Icon = PILLAR_ICON[k];
  return (
    <div className="absolute" style={{ left: 1620, top, width: 260 }}>
      <div className="flex items-center gap-2">
        <Icon size={16} />
        <div className="text-[13px] tracking-wide text-white" style={{ fontWeight: 300 }}>
          {label}
        </div>
      </div>
      <div
        className={`relative mt-1 h-3 overflow-hidden rounded-[2px] bg-white/15 ${
          danger ? "animate-pulse-danger" : ""
        }`}
      >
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
