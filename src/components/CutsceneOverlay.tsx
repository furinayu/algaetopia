import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CUTSCENES } from "../data/cutscenes";
import { CUTSCENE_AFTER } from "../data/codex";
import { useGame } from "../state/store";
import { Stage } from "./Stage";
import { asset } from "../utils/asset";

const HUD_CYAN = "#25fff6";
const AFTER_CARD_MS = 3500;

const TINT_BG: Record<NonNullable<typeof CUTSCENES[string]["tint"]>, string> = {
  calm:    "radial-gradient(ellipse 1400px 800px at 50% 30%, #0a3b48 0%, #04121a 80%)",
  crisis:  "radial-gradient(ellipse 1400px 800px at 50% 30%, #4a1a20 0%, #0a0205 80%)",
  warm:    "radial-gradient(ellipse 1400px 800px at 50% 30%, #4a3a16 0%, #0a0805 80%)",
  victory: "radial-gradient(ellipse 1400px 800px at 50% 30%, #0d4d4a 0%, #052a30 80%)",
  defeat:  "radial-gradient(ellipse 1400px 800px at 50% 30%, #4a1620 0%, #2a0a14 80%)",
};

/**
 * Cutscene overlay — plays an MP4 if it exists at /cutscenes/<id>.mp4,
 * otherwise renders a stylised placeholder with the cutscene title.
 *
 * After the video finishes (or the placeholder duration elapses) we show
 * a HUD-style "after card" with a one-sentence explanation of what just
 * happened. This keeps the player oriented after every cinematic.
 *
 * SKIP button skips straight to gameplay (bypasses the after-card too).
 */
export function CutsceneOverlay() {
  const { cutsceneId, endCutscene } = useGame();
  const [videoStatus, setVideoStatus] = useState<"ok" | "missing">("ok");
  /** Two-phase: "playing" the video / placeholder, then "after" the explainer card. */
  const [stage, setStage] = useState<"playing" | "after">("playing");
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timerRef = useRef<number | null>(null);
  const afterTimerRef = useRef<number | null>(null);

  const meta = cutsceneId ? CUTSCENES[cutsceneId] : null;
  const after = cutsceneId ? CUTSCENE_AFTER[cutsceneId] : null;

  // Reset state when cutscene id changes
  useEffect(() => {
    setVideoStatus("ok");
    setStage("playing");
    setProgress(0);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (afterTimerRef.current) { clearTimeout(afterTimerRef.current); afterTimerRef.current = null; }
  }, [cutsceneId]);

  // Placeholder timer (only when no video file)
  useEffect(() => {
    if (!meta || videoStatus !== "missing" || stage !== "playing") return;
    const start = Date.now();
    const total = meta.durationMs;
    timerRef.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / total);
      setProgress(p);
      if (p >= 1) {
        if (timerRef.current) clearInterval(timerRef.current);
        // placeholder finished → show after-card or skip straight to game
        finishPlayback();
      }
    }, 60);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [meta, videoStatus, stage]);

  /** Called when the video finishes naturally OR placeholder timer completes. */
  function finishPlayback() {
    if (after) {
      setStage("after");
      afterTimerRef.current = window.setTimeout(() => {
        endCutscene();
      }, AFTER_CARD_MS);
    } else {
      endCutscene();
    }
  }

  /** SKIP — skip both video AND after-card. */
  function handleSkip() {
    if (afterTimerRef.current) clearTimeout(afterTimerRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    endCutscene();
  }

  if (!meta) return null;

  const tint = TINT_BG[meta.tint ?? "calm"];

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-50"
    >
      <Stage background={tint}>
        {/* === Phase 1: video / placeholder === */}
        {stage === "playing" && videoStatus === "ok" && (
          <video
            ref={videoRef}
            src={asset(`/cutscenes/${meta.id}.mp4`)}
            autoPlay
            muted={false}
            playsInline
            onEnded={finishPlayback}
            onError={(e) => {
              const code = e.currentTarget.error?.code;
              console.log("[Cutscene] video onError code=", code, "src=", e.currentTarget.src);
              if (code === 2 || code === 3 || code === 4) {
                setVideoStatus("missing");
              }
            }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {stage === "playing" && videoStatus === "missing" && (
          <>
            <div
              className="absolute inset-0 opacity-[0.06] pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(circle at center, rgba(255,255,255,0.6) 1px, transparent 1.5px)",
                backgroundSize: "32px 32px",
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="text-[14px] tracking-[0.6em] mb-4"
                style={{ color: HUD_CYAN, fontWeight: 500 }}
              >
                ▸ ALGAETOPIA · CUTSCENE [{meta.id}]
              </motion.div>
              <motion.h1
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.9 }}
                className="text-white"
                style={{
                  fontFamily: "Sora, sans-serif",
                  fontWeight: 800,
                  fontSize: 56,
                  letterSpacing: "0.04em",
                  textShadow: "0 0 24px rgba(0,0,0,0.6)",
                }}
              >
                {meta.title}
              </motion.h1>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 0.85 }}
                transition={{ delay: 0.7, duration: 1.0 }}
                className="mt-4 text-[18px] text-white/80 max-w-[760px]"
                style={{ fontWeight: 300 }}
              >
                {meta.subtitle}
              </motion.p>
              <div className="mt-12 w-[520px] h-[3px] bg-white/10 overflow-hidden rounded-full">
                <div
                  className="h-full transition-all duration-100"
                  style={{
                    width: `${progress * 100}%`,
                    background: HUD_CYAN,
                    boxShadow: `0 0 8px ${HUD_CYAN}`,
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* === Phase 2: after-card explainer === */}
        <AnimatePresence>
          {stage === "after" && after && (
            <motion.div
              key="after"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.85) 100%)",
              }}
            >
              <motion.div
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="relative px-12 py-8 max-w-[760px] text-center"
                style={{
                  background: "linear-gradient(180deg, rgba(8,30,38,0.92) 0%, rgba(4,18,26,0.95) 100%)",
                  border: `1px solid ${HUD_CYAN}88`,
                  borderRadius: 4,
                  boxShadow: `0 12px 60px rgba(0,0,0,0.55), inset 0 0 30px ${HUD_CYAN}11`,
                }}
              >
                <CornerBrackets accent={HUD_CYAN} />
                <div
                  className="text-[12px] tracking-[0.5em] mb-4"
                  style={{ color: HUD_CYAN, fontWeight: 500 }}
                >
                  {after.label}
                </div>
                <div
                  className="text-white"
                  style={{
                    fontFamily: "Sora, sans-serif",
                    fontWeight: 400,
                    fontSize: 22,
                    lineHeight: 1.5,
                    letterSpacing: "0.01em",
                  }}
                >
                  {after.body}
                </div>
                {/* a thin progress hint at the bottom */}
                <motion.div
                  className="absolute left-0 bottom-0 h-[2px]"
                  style={{ background: HUD_CYAN, boxShadow: `0 0 8px ${HUD_CYAN}` }}
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: AFTER_CARD_MS / 1000, ease: "linear" }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* SKIP — always available, skips straight to gameplay */}
        <button
          onClick={handleSkip}
          className="absolute z-20 px-5 py-2 text-[12px] tracking-[0.4em] text-white/85 transition hover:text-white"
          style={{
            right: 40,
            bottom: 40,
            border: `1px solid ${HUD_CYAN}66`,
            background: "rgba(0,0,0,0.4)",
            borderRadius: 2,
          }}
        >
          {stage === "after" ? "CONTINUE →" : "SKIP →"}
        </button>
      </Stage>
    </motion.section>
  );
}

function CornerBrackets({ accent, inset = 8, size = 14 }: { accent: string; inset?: number; size?: number }) {
  const positions = [
    { top: inset, left: inset, borderTop: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` },
    { top: inset, right: inset, borderTop: `2px solid ${accent}`, borderRight: `2px solid ${accent}` },
    { bottom: inset, left: inset, borderBottom: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` },
    { bottom: inset, right: inset, borderBottom: `2px solid ${accent}`, borderRight: `2px solid ${accent}` },
  ];
  return (
    <>
      {positions.map((s, i) => (
        <span key={i} className="absolute pointer-events-none" style={{ ...s, width: size, height: size }} />
      ))}
    </>
  );
}
