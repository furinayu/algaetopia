/**
 * SVG icon library — hand-crafted to match the Figma HUD style:
 *   thin stroke (1.5–2px), cyan #25fff6, subtle glow.
 *
 * Each icon is a self-contained <svg> that scales to its parent.
 * Inspired by the iconography in Figma Slide 44 / 47 / 51.
 */

const C = "#25fff6";

interface IconProps {
  size?: number;
  color?: string;
  className?: string;
  style?: React.CSSProperties;
}

const wrap = (size?: number, style?: React.CSSProperties) => ({
  width: size ?? "1em",
  height: size ?? "1em",
  display: "inline-block",
  ...style,
});

/* ------------------------------------------------------------------ */
/*  Brand mark — small algae sprout in a circle (Figma "Group 62")     */
/* ------------------------------------------------------------------ */
export function LogoMark({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="2" opacity="0.5" />
      <circle cx="32" cy="32" r="22" stroke={color} strokeWidth="1.5" opacity="0.35" />
      {/* algae sprout */}
      <path
        d="M32 14c-7 7-7 16 0 24 7-8 7-17 0-24z"
        fill={color}
        opacity="0.85"
      />
      <path
        d="M32 14c-7 7-7 16 0 24 7-8 7-17 0-24z"
        stroke={color}
        strokeWidth="1.5"
        fill="none"
      />
      <circle cx="32" cy="44" r="3" fill={color} />
      <circle cx="32" cy="44" r="3" stroke={color} strokeWidth="1" fill="none" />
      {/* dot accents */}
      <circle cx="14" cy="50" r="1.5" fill={color} />
      <circle cx="50" cy="50" r="1.5" fill={color} />
      <circle cx="32" cy="56" r="1.5" fill={color} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Help icon — "?" inside a circle                                    */
/* ------------------------------------------------------------------ */
export function HelpIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="16" cy="16" r="13" stroke={color} strokeWidth="1.5" />
      <path
        d="M12.5 12.5c0-2 1.5-3.5 3.5-3.5s3.5 1.5 3.5 3.5c0 1.5-1 2.3-2.3 3-1.3.7-1.7 1.5-1.7 2.5"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="16" cy="22" r="1.2" fill={color} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Settings icon — gear                                                */
/* ------------------------------------------------------------------ */
export function SettingsIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="16" cy="16" r="13" stroke={color} strokeWidth="1.5" />
      <circle cx="16" cy="16" r="3.5" stroke={color} strokeWidth="1.5" />
      {/* 8 teeth */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        const x1 = 16 + Math.cos(a) * 7;
        const y1 = 16 + Math.sin(a) * 7;
        const x2 = 16 + Math.cos(a) * 10.5;
        const y2 = 16 + Math.sin(a) * 10.5;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Close icon — X                                                      */
/* ------------------------------------------------------------------ */
export function CloseIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="16" cy="16" r="13" stroke={color} strokeWidth="1.5" />
      <line x1="11" y1="11" x2="21" y2="21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="21" y1="11" x2="11" y2="21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  System icons (5) — energy / production / living / waste / transport */
/*  Inspired by Slide 51 bottom HUD icons                              */
/* ------------------------------------------------------------------ */

export function EnergyIcon({ size, color = C, className, style }: IconProps) {
  // lightning bolt + outer reactor ring
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.2" opacity="0.4" />
      <circle cx="24" cy="24" r="14" stroke={color} strokeWidth="1.5" />
      <path
        d="M26 12 L17 26 L23 26 L21 36 L31 22 L25 22 Z"
        fill={color}
        stroke={color}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProductionIcon({ size, color = C, className, style }: IconProps) {
  // factory silhouette
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.2" opacity="0.4" />
      <path
        d="M10 34 V20 L18 25 V20 L26 25 V20 L34 25 V20 H38 V34 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="14" y="28" width="3" height="3" fill={color} />
      <rect x="22" y="28" width="3" height="3" fill={color} />
      <rect x="30" y="28" width="3" height="3" fill={color} />
      <path d="M32 20 V14 H36 V20" stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  );
}

export function LivingIcon({ size, color = C, className, style }: IconProps) {
  // home / community
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.2" opacity="0.4" />
      <path
        d="M12 24 L24 12 L36 24 V36 H28 V28 H20 V36 H12 Z"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="20" r="1.5" fill={color} />
    </svg>
  );
}

export function WasteIcon({ size, color = C, className, style }: IconProps) {
  // recycle triangle
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.2" opacity="0.4" />
      {[0, 120, 240].map(a => (
        <g key={a} transform={`rotate(${a} 24 24)`}>
          <path
            d="M24 11 L29 19 L25 19 L25 27 L19 27 L19 19 L15 19 Z"
            fill={color}
            opacity="0.85"
          />
        </g>
      ))}
      <circle cx="24" cy="24" r="3" fill="none" stroke={color} strokeWidth="1.2" />
    </svg>
  );
}

export function TransportIcon({ size, color = C, className, style }: IconProps) {
  // tram / pod
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="1.2" opacity="0.4" />
      <rect
        x="13"
        y="17"
        width="22"
        height="16"
        rx="3"
        fill="none"
        stroke={color}
        strokeWidth="1.8"
      />
      <line x1="13" y1="25" x2="35" y2="25" stroke={color} strokeWidth="1.5" />
      <rect x="16" y="20" width="5" height="3" fill={color} />
      <rect x="27" y="20" width="5" height="3" fill={color} />
      <circle cx="18" cy="35" r="2" fill={color} />
      <circle cx="30" cy="35" r="2" fill={color} />
      <line x1="20" y1="14" x2="28" y2="14" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Vital sign icons (4 pillars)                                       */
/* ------------------------------------------------------------------ */

export function EcoIcon({ size, color = "#3ddc84", className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <path
        d="M12 3c-4 4-4 9 0 13 4-4 4-9 0-13z"
        fill={color}
        opacity="0.85"
      />
      <line x1="12" y1="14" x2="12" y2="21" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function EconIcon({ size, color = "#ffce4d", className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8" />
      <path
        d="M9 9.5c0-1.2 1-2 3-2s3 .8 3 2-1 1.7-3 2-3 .8-3 2 1 2 3 2 3-.8 3-2"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        fill="none"
      />
      <line x1="12" y1="5" x2="12" y2="19" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function CultIcon({ size, color = "#b18cff", className, style }: IconProps) {
  // mask
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <path
        d="M5 8 Q12 4 19 8 Q19 14 17 17 Q14 19 12 19 Q10 19 7 17 Q5 14 5 8 Z"
        fill={color}
        opacity="0.85"
      />
      <circle cx="9" cy="11" r="1" fill="#04121a" />
      <circle cx="15" cy="11" r="1" fill="#04121a" />
    </svg>
  );
}

export function TrustIcon({ size, color = "#4dd2ff", className, style }: IconProps) {
  // handshake-ish two circles joined
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="8" cy="12" r="4" stroke={color} strokeWidth="1.8" />
      <circle cx="16" cy="12" r="4" stroke={color} strokeWidth="1.8" />
      <line x1="10" y1="12" x2="14" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Resource bullet icons                                              */
/* ------------------------------------------------------------------ */

export function FundIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" />
      <text
        x="12"
        y="16"
        textAnchor="middle"
        fontSize="12"
        fontFamily="Sora, sans-serif"
        fontWeight="700"
        fill={color}
      >
        $
      </text>
    </svg>
  );
}

export function AlgaeIcon({ size, color = "#3ddc84", className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" />
      <circle cx="10" cy="11" r="2.5" fill={color} />
      <circle cx="15" cy="13" r="2" fill={color} opacity="0.7" />
      <circle cx="11" cy="15" r="1.5" fill={color} opacity="0.5" />
    </svg>
  );
}

export function PeopleIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" />
      <circle cx="12" cy="10" r="2.5" stroke={color} strokeWidth="1.5" fill="none" />
      <path
        d="M7 18c0-3 2.5-5 5-5s5 2 5 5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Play / pause / continue triangle                                   */
/* ------------------------------------------------------------------ */

export function PlayIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <path d="M7 5 L19 12 L7 19 Z" fill={color} />
    </svg>
  );
}

export function PauseIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <rect x="6" y="5" width="4" height="14" fill={color} />
      <rect x="14" y="5" width="4" height="14" fill={color} />
    </svg>
  );
}

export function ArrowRightIcon({ size, color = C, className, style }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} style={wrap(size, style)}>
      <line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M14 6 L20 12 L14 18" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Map / system tag                                                   */
/* ------------------------------------------------------------------ */

export type SystemKey = "energy" | "production" | "living" | "waste" | "transport";

export const SystemIcons: Record<SystemKey, (props: IconProps) => JSX.Element> = {
  energy: EnergyIcon,
  production: ProductionIcon,
  living: LivingIcon,
  waste: WasteIcon,
  transport: TransportIcon,
};
