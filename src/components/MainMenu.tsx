import { motion } from "framer-motion";
import { useGame } from "../state/store";
import { Stage } from "./Stage";
import { TimeCode } from "./ui-frames";
import { asset } from "../utils/asset";

/**
 * Main menu — pixel-aligned replica of Figma "Slide 16:9 - 46".
 *
 * Background = the original Figma render (water + horizon + ALGAETOPIA
 * wordmark all baked in). We overlay animated water-shimmer + caustic
 * + window-twinkle + scan-line layers to bring the static frame to life,
 * then place the 6 menu items at their exact Figma y-coordinates.
 */

const BG = asset("/figma/slide-46-bg.jpg");

interface MenuEntry {
  label: string;
  y: number;          // y inside the 1920×1080 frame
  enabled: boolean;
  onClick?: () => void;
  hint?: string;
}

export function MainMenu() {
  const start = useGame(s => s.start);
  const continueGame = useGame(s => s.continueGame);
  const openAchievements = useGame(s => s.openAchievements);
  const openDatabase = useGame(s => s.openDatabase);
  const summary = useGame(s => s.saveSummary)();
  const canContinue = summary !== null;

  const continueHint = canContinue && summary
    ? `ROUND ${String(summary.round).padStart(2, "0")} · YEAR ${summary.year}`
    : "No save found";

  const entries: MenuEntry[] = [
    { label: "Continue",     y: 641, enabled: canContinue, onClick: continueGame, hint: continueHint },
    { label: "New Game",     y: 707, enabled: true,        onClick: start,         hint: "Start a fresh 20-year run" },
    { label: "Options",      y: 772, enabled: false,                                hint: "Coming soon" },
    { label: "Achievements", y: 837, enabled: true,        onClick: openAchievements, hint: "Story / Cinematics / Endings" },
    { label: "Database",     y: 902, enabled: true,        onClick: openDatabase,  hint: "World · Pillars · Codex" },
    { label: "Quit Game",    y: 967, enabled: false,                                hint: "Close session" },
  ];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Stage>
        {/* === SVG turbulence filter — ripples the actual pixels of the water half === */}
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
          <defs>
            {/* Near-surface (foreground) — small, fine ripples that travel toward viewer.
                baseFrequency X is small (long horizontal waves) and Y is large
                (tight vertical bands), so distortion is mostly up/down — looking
                like waves rolling forward, not side-to-side. */}
            <filter id="water-ripple" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.004 0.040"
                numOctaves="2"
                seed="3"
                result="noise"
              >
                <animate
                  attributeName="baseFrequency"
                  dur="11s"
                  values="0.004 0.040; 0.005 0.055; 0.004 0.040"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              {/* Y-only displacement = front-to-back rolling waves */}
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="10"
                xChannelSelector="A"
                yChannelSelector="G"
              />
            </filter>

            {/* Far-foreground (closer to camera) — bigger amplitude, slightly faster */}
            <filter id="water-ripple-strong" x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.003 0.060"
                numOctaves="2"
                seed="7"
                result="noise"
              >
                <animate
                  attributeName="baseFrequency"
                  dur="8s"
                  values="0.003 0.060; 0.004 0.082; 0.003 0.060"
                  repeatCount="indefinite"
                />
              </feTurbulence>
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="22"
                xChannelSelector="A"
                yChannelSelector="G"
              />
            </filter>
          </defs>
        </svg>

        {/* === 1a. UPPER HALF — sky / horizon / city / wordmark, perfectly still === */}
        <div
          className="absolute"
          style={{
            left: 0,
            top: 0,
            width: 1920,
            height: 560,
            backgroundImage: `url(${BG})`,
            backgroundSize: "1920px 1080px",
            backgroundPosition: "0 0",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* === 1b. LOWER HALF — same image, but pixels rippled by SVG turbulence === */}
        <div
          className="absolute"
          style={{
            left: 0,
            top: 540,
            width: 1920,
            height: 540,
            overflow: "hidden",
          }}
        >
          {/* near surface — gentler ripple */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1920,
              height: 280,
              backgroundImage: `url(${BG})`,
              backgroundSize: "1920px 1080px",
              backgroundPosition: "0 -540px",
              backgroundRepeat: "no-repeat",
              filter: "url(#water-ripple)",
              willChange: "filter",
            }}
          />
          {/* far/foreground — stronger ripple */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 260,
              width: 1920,
              height: 280,
              backgroundImage: `url(${BG})`,
              backgroundSize: "1920px 1080px",
              backgroundPosition: "0 -800px",
              backgroundRepeat: "no-repeat",
              filter: "url(#water-ripple-strong)",
              willChange: "filter",
            }}
          />
          {/* subtle highlight gradient for legibility */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, rgba(180,255,240,0.10) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.18) 100%)",
            }}
          />
        </div>

        {/* === 2. Distant city window twinkle === */}
        {[
          { x: 220,  y: 508, d: 0.0, c: "#fff7d8" },
          { x: 260,  y: 514, d: 0.4, c: "#fff7d8" },
          { x: 310,  y: 511, d: 0.8, c: "#cfe9ff" },
          { x: 405,  y: 515, d: 0.2, c: "#fff7d8" },
          { x: 450,  y: 510, d: 1.0, c: "#fff7d8" },
          { x: 520,  y: 513, d: 0.6, c: "#cfe9ff" },
          { x: 630,  y: 510, d: 1.2, c: "#fff7d8" },
          { x: 700,  y: 515, d: 0.5, c: "#fff7d8" },
          { x: 1180, y: 511, d: 0.9, c: "#cfe9ff" },
          { x: 1250, y: 512, d: 0.3, c: "#fff7d8" },
          { x: 1320, y: 510, d: 1.4, c: "#fff7d8" },
          { x: 1390, y: 514, d: 0.7, c: "#fff7d8" },
          { x: 1460, y: 510, d: 1.5, c: "#cfe9ff" },
          { x: 1530, y: 513, d: 1.1, c: "#fff7d8" },
          { x: 1612, y: 515, d: 0.9, c: "#fff7d8" },
          { x: 1680, y: 511, d: 0.4, c: "#cfe9ff" },
        ].map((p, i) => (
          <div
            key={i}
            className="absolute twinkle pointer-events-none"
            style={{
              left: p.x,
              top: p.y,
              width: 3,
              height: 3,
              borderRadius: "50%",
              background: p.c,
              boxShadow: `0 0 8px ${p.c}`,
              animationDelay: `${p.d}s`,
            }}
          />
        ))}

        {/* === 3. Top scan-line wash === */}
        <div
          className="absolute pointer-events-none scanline"
          style={{
            left: 0,
            top: 0,
            width: 1920,
            height: 120,
            background:
              "linear-gradient(180deg, transparent 0%, rgba(47,240,192,0.08) 30%, rgba(47,240,192,0.22) 50%, rgba(47,240,192,0.08) 70%, transparent 100%)",
          }}
        />

        {/* === 4. Bottom tint for legibility === */}
        <div
          className="absolute pointer-events-none inset-0"
          style={{
            background:
              "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.25) 100%)",
          }}
        />

        {/* === 8. Menu items === */}
        {entries.map((m, i) => (
          <div
            key={m.label}
            className="absolute left-1/2"
            style={{ top: `${m.y}px`, transform: "translateX(-50%)" }}
          >
            <motion.button
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: m.enabled ? 1 : 0.45 }}
              transition={{ delay: 0.7 + i * 0.08, duration: 0.55, ease: [0.2, 0.8, 0.25, 1] }}
              disabled={!m.enabled}
              onClick={m.onClick}
              className={`figma-menu-item ${m.enabled ? "" : "cursor-not-allowed"}`}
            >
              <span className="figma-menu-label">{m.label}</span>
            </motion.button>
          </div>
        ))}

        {/* === 8b. Save summary, shown next to Continue when a save exists === */}
        {canContinue && summary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: 1.1, duration: 0.8 }}
            className="absolute left-1/2 text-[10px] tracking-[0.4em] text-white/70 whitespace-nowrap pointer-events-none"
            style={{ top: 670, transform: "translateX(-50%)" }}
          >
            ▸ ROUND {String(summary.round).padStart(2, "0")} · YEAR {summary.year}
          </motion.div>
        )}

        {/* === 9. Subtitle hint === */}
        <div
          className="absolute left-1/2"
          style={{ top: 470, transform: "translateX(-50%)" }}
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 1.2 }}
            className="text-white tracking-[0.55em] text-[14px] whitespace-nowrap flex items-center gap-3 px-6 py-2"
            style={{
              textShadow: "0 0 12px rgba(37, 255, 246, 0.7), 0 2px 8px rgba(0,0,0,0.85)",
              background: "rgba(4, 18, 26, 0.55)",
              border: "1px solid rgba(37, 255, 246, 0.35)",
              borderRadius: 2,
              backdropFilter: "blur(2px)",
              fontWeight: 600,
            }}
          >
            <span style={{ width: 24, height: 1, background: "rgba(37,255,246,0.7)", display: "inline-block" }} />
            <span>SUSTAIN</span>
            <span style={{ width: 5, height: 5, background: "#25fff6", borderRadius: 1, boxShadow: "0 0 8px #25fff6", display: "inline-block" }} />
            <span>BALANCE</span>
            <span style={{ width: 5, height: 5, background: "#25fff6", borderRadius: 1, boxShadow: "0 0 8px #25fff6", display: "inline-block" }} />
            <span>SURVIVE</span>
            <span style={{ width: 24, height: 1, background: "rgba(37,255,246,0.7)", display: "inline-block" }} />
          </motion.div>
        </div>

        {/* === 9b. Top-left "system online" status === */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 1 }}
          className="absolute flex items-center gap-2"
          style={{ left: 30, top: 24 }}
        >
          <span style={{ width: 6, height: 6, background: "#25fff6", borderRadius: "50%", boxShadow: "0 0 8px #25fff6" }} className="hud-pulse" />
          <span className="text-[9px] tracking-[0.32em] text-white/55" style={{ fontWeight: 500 }}>SYS · ONLINE</span>
          <span className="text-white/30 mx-1">|</span>
          <TimeCode accent="#25fff6" />
        </motion.div>

        {/* === 9c. Top-right meta === */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.7, duration: 1 }}
          className="absolute flex items-center gap-2 text-[9px] tracking-[0.3em] text-white/55"
          style={{ right: 30, top: 24, fontWeight: 500 }}
        >
          <span>BUILD 2060.5</span>
          <span style={{ width: 1, height: 12, background: "rgba(255,255,255,0.2)" }} />
          <span>NODE · CN-A</span>
        </motion.div>

        {/* === 10. Version tag === */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute text-white/60 text-[11px] tracking-[0.4em]"
          style={{ bottom: 24, right: 28 }}
        >
          v0.1 · 2060
        </motion.div>
      </Stage>
    </motion.section>
  );
}
