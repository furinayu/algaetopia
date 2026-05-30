import { motion } from "framer-motion";
import { useGame, ENDINGS } from "../state/store";
import { Stage } from "./Stage";
import { LogoMark } from "./icons";

const HUD_CYAN = "#25fff6";

/**
 * Ending screen — pixel-aligned to the same 1920×1080 stage / HUD style
 * as GameScreen. Acts as a "Final Report" card.
 */
export function EndingScreen() {
  const { endingKey, round, start, toMenu } = useGame();
  const e = ENDINGS[endingKey ?? "perfect"] ?? ENDINGS.perfect;
  const isGood = e.kind === "good";
  const accent = isGood ? HUD_CYAN : "#ff5a6a";

  const bg = isGood
    ? "radial-gradient(ellipse 1400px 800px at 50% 0%, #0d4d4a 0%, #052a30 50%, #04121a 100%)"
    : "radial-gradient(ellipse 1400px 800px at 50% 0%, #4a1620 0%, #2a0a14 50%, #04121a 100%)";

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Stage background={bg}>
        {/* hex grid */}
        <div
          className="absolute inset-0 opacity-[0.08] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at center, rgba(255,255,255,0.5) 1px, transparent 1.5px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* header strip */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="absolute flex items-center gap-3"
          style={{ left: 55, top: 32 }}
        >
          <LogoMark size={32} color={accent} />
          <div>
            <div
              className="text-[18px] text-white tracking-wide"
              style={{ fontWeight: 600 }}
            >
              ALGAETOPIA
            </div>
            <div
              className="text-[10px] tracking-[0.3em]"
              style={{ color: accent, fontWeight: 400 }}
            >
              FINAL REPORT · ROUND {String(round).padStart(2, "0")}
            </div>
          </div>
        </motion.div>
        <div
          className="absolute text-[18px] text-white"
          style={{ left: 857, top: 22, fontWeight: 300, letterSpacing: "0.05em" }}
        >
          end of cycle
        </div>

        {/* centre report card */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="absolute"
          style={{
            left: 510,
            top: 220,
            width: 900,
            padding: "60px 64px 56px",
            background: "linear-gradient(180deg, rgba(8,30,38,0.9) 0%, rgba(4,18,26,0.96) 100%)",
            border: `1px solid ${accent}66`,
            borderRadius: 4,
            boxShadow: `0 16px 80px rgba(0,0,0,0.6), inset 0 0 40px ${accent}0d`,
            textAlign: "center",
          }}
        >
          {/* corner brackets */}
          {(["tl", "tr", "bl", "br"] as const).map(pos => (
            <span
              key={pos}
              className="absolute pointer-events-none"
              style={{
                ...({
                  tl: { top: 10, left: 10, borderTop: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` },
                  tr: { top: 10, right: 10, borderTop: `2px solid ${accent}`, borderRight: `2px solid ${accent}` },
                  bl: { bottom: 10, left: 10, borderBottom: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` },
                  br: { bottom: 10, right: 10, borderBottom: `2px solid ${accent}`, borderRight: `2px solid ${accent}` },
                }[pos] as React.CSSProperties),
                width: 18,
                height: 18,
              }}
            />
          ))}
          {/* glow notches */}
          <div className="absolute -top-px left-8" style={{ width: 80, height: 1, background: accent, boxShadow: `0 0 10px ${accent}` }} />
          <div className="absolute -top-px right-8" style={{ width: 80, height: 1, background: accent, boxShadow: `0 0 10px ${accent}` }} />

          <div className="text-[78px] leading-none mb-6">{e.badge}</div>
          <div
            className="mb-5 text-[12px] tracking-[0.5em]"
            style={{ color: accent, fontWeight: 500 }}
          >
            ◆ {isGood ? "VICTORY ENDING" : "FAILURE ENDING"}
          </div>
          <h2
            className="mb-7 text-[32px]"
            style={{
              fontFamily: "Sora, sans-serif",
              fontWeight: 800,
              letterSpacing: "0.05em",
              color: accent,
              textShadow: `0 0 24px ${accent}80`,
            }}
          >
            {e.title.toUpperCase()}
          </h2>
          <p className="mx-auto mb-10 max-w-[640px] text-[15px] leading-[1.85] text-white/80">
            {e.desc}
          </p>

          <div className="flex flex-col gap-3">
            <button
              onClick={start}
              className="w-full py-4 text-[14px] font-extrabold tracking-[0.4em] text-bg0 transition hover:brightness-110"
              style={{
                background: `linear-gradient(90deg, #1f9e85, ${accent})`,
                borderRadius: 2,
              }}
            >
              ↺ PLAY AGAIN
            </button>
            <button
              onClick={toMenu}
              className="w-full py-3 text-[12px] tracking-[0.4em] text-white/80 transition hover:text-white"
              style={{
                background: "transparent",
                border: `1px solid ${accent}66`,
                borderRadius: 2,
              }}
            >
              BACK TO MENU
            </button>
          </div>
        </motion.div>

        <div
          className="absolute left-1/2 text-[10px] tracking-[0.4em] text-white/45"
          style={{ bottom: 30, transform: "translateX(-50%)" }}
        >
          ALGAETOPIA · 2060 FLOATING COMMUNITY OPS
        </div>
      </Stage>
    </motion.section>
  );
}
