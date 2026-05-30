/**
 * Shared visual primitives — distilled from Figma high-fi slides
 * (22, 29, 30, 35, 49, P2-04, P2-44, P2-49).
 *
 * Everything here is purely presentational, no game state.
 */
import { motion } from "framer-motion";

export const HUD_CYAN = "#25fff6";
export const HUD_AMBER = "#ffb454";
export const HUD_GREEN = "#7fe850";
export const HUD_RED = "#ff5a6a";

/* ------------------------------------------------------------------ */
/*  HudFrame — the cyberpunk container used everywhere                 */
/* ------------------------------------------------------------------ */
export function HudFrame({
  children,
  accent = HUD_CYAN,
  cornerSize = 14,
  className = "",
  style = {},
  topAccent = true,
  cutCorner = "tr",      // top-right 45° cut
}: {
  children: React.ReactNode;
  accent?: string;
  cornerSize?: number;
  className?: string;
  style?: React.CSSProperties;
  topAccent?: boolean;
  cutCorner?: "tr" | "tl" | "br" | "bl" | "none";
}) {
  // 45° corner cut via clipPath for that DEVELOPMENT CENTER frame look
  const cut = 18;
  const clip =
    cutCorner === "tr"
      ? `polygon(0 0, calc(100% - ${cut}px) 0, 100% ${cut}px, 100% 100%, 0 100%)`
      : cutCorner === "tl"
      ? `polygon(${cut}px 0, 100% 0, 100% 100%, 0 100%, 0 ${cut}px)`
      : cutCorner === "br"
      ? `polygon(0 0, 100% 0, 100% calc(100% - ${cut}px), calc(100% - ${cut}px) 100%, 0 100%)`
      : cutCorner === "bl"
      ? `polygon(0 0, 100% 0, 100% 100%, ${cut}px 100%, 0 calc(100% - ${cut}px))`
      : undefined;

  return (
    <div className={`relative ${className}`} style={style}>
      {/* fill + border — clipped to the cut shape */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,30,38,0.88) 0%, rgba(4,18,26,0.94) 100%)",
          border: `1px solid ${accent}55`,
          borderRadius: 2,
          clipPath: clip,
          boxShadow: `inset 0 0 24px ${accent}10`,
        }}
      />
      {/* top thin accent strip */}
      {topAccent && (
        <>
          <div
            className="absolute -top-px left-4"
            style={{ width: 40, height: 1, background: accent, boxShadow: `0 0 6px ${accent}` }}
          />
          <div
            className="absolute -top-px"
            style={{
              right: cutCorner === "tr" ? cut + 16 : 16,
              width: 40,
              height: 1,
              background: accent,
              boxShadow: `0 0 6px ${accent}`,
            }}
          />
        </>
      )}
      {/* L-corner brackets */}
      <CornerBrackets accent={accent} size={cornerSize} />
      <div className="relative">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  CornerBrackets                                                     */
/* ------------------------------------------------------------------ */
export function CornerBrackets({
  accent = HUD_CYAN,
  size = 14,
  inset = 6,
  thickness = 1.5,
}: {
  accent?: string;
  size?: number;
  inset?: number;
  thickness?: number;
}) {
  const t = `${thickness}px solid ${accent}`;
  return (
    <>
      <span className="absolute pointer-events-none" style={{ top: inset, left: inset, width: size, height: size, borderTop: t, borderLeft: t }} />
      <span className="absolute pointer-events-none" style={{ top: inset, right: inset, width: size, height: size, borderTop: t, borderRight: t }} />
      <span className="absolute pointer-events-none" style={{ bottom: inset, left: inset, width: size, height: size, borderBottom: t, borderLeft: t }} />
      <span className="absolute pointer-events-none" style={{ bottom: inset, right: inset, width: size, height: size, borderBottom: t, borderRight: t }} />
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  ScreenTitle — standard top-left "▸ ALGAETOPIA · X" + big title    */
/* ------------------------------------------------------------------ */
export function ScreenTitle({
  kicker,
  title,
  subtitle,
  accent = HUD_CYAN,
}: {
  kicker: string;
  title: string;
  subtitle?: string;
  accent?: string;
}) {
  return (
    <div className="relative">
      {/* huge translucent BG title (cyberpunk shadow) */}
      <div
        className="absolute -left-1 -top-2 select-none pointer-events-none"
        style={{
          fontFamily: "Sora",
          fontWeight: 900,
          fontSize: 96,
          letterSpacing: "0.02em",
          color: "transparent",
          WebkitTextStroke: `1px ${accent}25`,
          lineHeight: 1,
        }}
      >
        {title.toUpperCase()}
      </div>
      <div className="relative">
        <div className="flex items-center gap-2 text-[12px] tracking-[0.4em]" style={{ color: accent }}>
          <span className="hud-pulse">▸</span>
          {kicker}
        </div>
        <div
          className="text-white mt-3"
          style={{
            fontFamily: "Sora",
            fontWeight: 800,
            fontSize: 52,
            letterSpacing: "0.04em",
            textShadow: `0 0 20px ${accent}55`,
            lineHeight: 1,
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div className="mt-2 text-white/55 text-[13px]" style={{ fontWeight: 300 }}>
            {subtitle}
          </div>
        )}
        {/* underline rule with mid-tick */}
        <div className="mt-4 flex items-center gap-2" style={{ width: 280 }}>
          <div style={{ flex: 1, height: 1, background: `${accent}66` }} />
          <div style={{ width: 6, height: 6, background: accent, borderRadius: 1, boxShadow: `0 0 8px ${accent}` }} />
          <div style={{ width: 30, height: 1, background: `${accent}33` }} />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MetricRing — SVG donut indicator (see P2-44 Resident Income)       */
/* ------------------------------------------------------------------ */
export function MetricRing({
  value,        // 0..100
  label,
  size = 96,
  thickness = 8,
  accent = HUD_CYAN,
  danger = false,
  showValue = true,
}: {
  value: number;
  label: string;
  size?: number;
  thickness?: number;
  accent?: string;
  danger?: boolean;
  showValue?: boolean;
}) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const offset = c * (1 - v / 100);
  const ringColor = danger ? HUD_RED : accent;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className={danger ? "animate-pulse-danger" : ""}>
        <defs>
          <filter id={`glow-${label}`}>
            <feGaussianBlur stdDeviation="2" />
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={thickness}
          fill="none"
        />
        {/* tick marks */}
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
          const x1 = size / 2 + Math.cos(a) * (r + thickness / 2 + 2);
          const y1 = size / 2 + Math.sin(a) * (r + thickness / 2 + 2);
          const x2 = size / 2 + Math.cos(a) * (r + thickness / 2 + 5);
          const y2 = size / 2 + Math.sin(a) * (r + thickness / 2 + 5);
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={`${ringColor}${i % 6 === 0 ? "cc" : "33"}`}
              strokeWidth={1}
            />
          );
        })}
        {/* progress arc */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={thickness}
          fill="none"
          strokeLinecap="round"
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
          strokeDasharray={c}
          style={{
            transform: "rotate(-90deg)",
            transformOrigin: "center",
            filter: `drop-shadow(0 0 4px ${ringColor})`,
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        {showValue && (
          <div
            className="text-white"
            style={{
              fontFamily: "Sora",
              fontWeight: 700,
              fontSize: size * 0.28,
              lineHeight: 1,
              color: ringColor,
              textShadow: `0 0 8px ${ringColor}55`,
            }}
          >
            {Math.round(v)}
          </div>
        )}
        <div
          className="absolute text-white/65 tracking-[0.2em] uppercase"
          style={{ bottom: 6, fontSize: 8, fontWeight: 500 }}
        >
          {label}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  MicroBars — 8 thin animated bars (decoration)                      */
/* ------------------------------------------------------------------ */
export function MicroBars({
  count = 8,
  width = 160,
  height = 36,
  accent = HUD_CYAN,
  seed = 0,
}: {
  count?: number;
  width?: number;
  height?: number;
  accent?: string;
  seed?: number;
}) {
  // deterministic but varied heights
  const rng = (i: number) => {
    const x = Math.sin((i + seed) * 12.9898) * 43758.5453;
    return Math.abs(x - Math.floor(x));
  };
  const gap = 3;
  const bw = (width - gap * (count - 1)) / count;
  return (
    <div className="relative flex items-end" style={{ width, height, gap }}>
      {Array.from({ length: count }).map((_, i) => {
        const h = 0.25 + rng(i) * 0.7;
        return (
          <motion.div
            key={i}
            initial={{ scaleY: 0.2 }}
            animate={{ scaleY: [h * 0.5, h, h * 0.7, h] }}
            transition={{
              duration: 2.4 + rng(i) * 1.6,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.08,
            }}
            style={{
              width: bw,
              height,
              transformOrigin: "bottom",
              background: `linear-gradient(180deg, ${accent} 0%, ${accent}55 100%)`,
              boxShadow: `0 0 4px ${accent}88`,
            }}
          />
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  TimeCode — top-bar HH:MM:SS or stardate-style                      */
/* ------------------------------------------------------------------ */
export function TimeCode({ accent = HUD_CYAN }: { accent?: string }) {
  // Live wall clock to give the HUD a "system online" vibe
  const [t, setT] = useTimeTick();
  void setT;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span style={{ color: accent, fontFamily: "Sora", fontWeight: 500, letterSpacing: "0.2em", fontSize: 11 }}>
      {pad(t.getHours())}:{pad(t.getMinutes())}:{pad(t.getSeconds())} UTC
    </span>
  );
}

import { useEffect, useState } from "react";
function useTimeTick(): [Date, (d: Date) => void] {
  const [t, setT] = useState(new Date());
  useEffect(() => {
    const id = window.setInterval(() => setT(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return [t, setT];
}

/* ------------------------------------------------------------------ */
/*  Resource chip — compact icon + label + glowing value               */
/* ------------------------------------------------------------------ */
export function ResourceChip({
  icon,
  label,
  value,
  accent = HUD_CYAN,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="grid place-items-center"
        style={{
          width: 26,
          height: 26,
          borderRadius: 4,
          background: `${accent}1a`,
          border: `1px solid ${accent}55`,
        }}
      >
        {icon}
      </div>
      <div className="flex flex-col leading-tight">
        <div className="text-[9px] tracking-[0.32em] uppercase text-white/55" style={{ fontWeight: 500 }}>
          {label}
        </div>
        <div
          style={{
            color: accent,
            fontFamily: "Sora",
            fontWeight: 600,
            fontSize: 16,
            letterSpacing: "0.04em",
            textShadow: `0 0 6px ${accent}55`,
          }}
        >
          {value}
        </div>
      </div>
    </div>
  );
}
