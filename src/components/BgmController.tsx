import { useEffect, useRef, useState } from "react";
import { useGame } from "../state/store";
import { asset } from "../utils/asset";

/**
 * Background music controller.
 *
 * Behaviour:
 *   • Pre-loads /audio/main_theme.mp3 (loops forever).
 *   • Browser autoplay policy: silent until first user gesture, then
 *     resumes automatically.
 *   • Plays on `menu` / `playing` / `result` / `milestone` / `achievements`.
 *   • Auto-mutes during `cutscene` and `ending` so AI-generated video
 *     audio never has to fight the BGM.
 *   • Gentle 600 ms fade-in / fade-out on every transition.
 *
 * Renders a real <audio> element (instead of `new Audio()`) so we can
 * inspect it from devtools and so React owns its lifecycle properly.
 */
const TARGET_VOLUME = 0.45;
const FADE_MS = 600;

// Phases where BGM should play. Anything NOT in this set is treated as
// "wants silence" (i.e. cutscene / ending where AI-generated video has its
// own audio track and we want to get out of its way).
//
// Note: `intro` (the 5-page world briefing after A1) IS in here — those
// pages have no narration of their own, so the silence felt broken.
// Same for `database` (codex reading): keeping the BGM gives the menus a
// continuous sound bed.
const PHASES_WITH_MUSIC = new Set([
  "menu",
  "playing",
  "result",
  "milestone",
  "achievements",
  "database",
  "intro",
]);

// Phases that explicitly want the BGM to fade out (because something else is
// going to make sound, e.g. an AI-generated cutscene video or an ending).
const PHASES_WANT_SILENCE = new Set(["cutscene", "ending"]);

export function BgmController() {
  const phase = useGame(s => s.phase);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  // Listen for ANY user gesture across the whole window. Once unlocked we
  // keep the listener attached but no-op — that way the very first gesture
  // (clicking a menu item, scrolling, pressing a key) reliably starts the
  // audio even on Safari / Firefox.
  //
  // We listen on multiple event types because browsers differ on what counts
  // as a "user activation":
  //   • Chrome accepts pointerdown / click / keydown / touchstart
  //   • Safari is strictest — really wants `click` or `touchend`
  //   • Firefox accepts most of them
  // So we listen to all of them and play() on the first one that fires.
  useEffect(() => {
    if (unlocked) return; // already unlocked — listeners no longer needed
    const onGesture = () => {
      setUnlocked(true);
      const a = audioRef.current;
      if (a && PHASES_WITH_MUSIC.has(phase)) {
        // Make sure the element starts audible — fadeTo will then tween to
        // TARGET_VOLUME from here. (If we leave it at 0 and play() races the
        // phase-effect's fadeTo, we get 600ms of silence.)
        a.volume = 0.0001; // non-zero so muted-detection treats it as audible
        a.play()
          .then(() => fadeTo(TARGET_VOLUME))
          .catch(err => console.warn("[BGM] play() rejected:", err.message));
      }
    };
    // capture:true so the listener fires before any onClick handler that
    // might stopPropagation (e.g. menu buttons).
    window.addEventListener("pointerdown", onGesture, { capture: true, once: true });
    window.addEventListener("click",       onGesture, { capture: true, once: true });
    window.addEventListener("keydown",     onGesture, { capture: true, once: true });
    window.addEventListener("touchstart",  onGesture, { capture: true, once: true });
    window.addEventListener("touchend",    onGesture, { capture: true, once: true });
    return () => {
      const opts = { capture: true } as EventListenerOptions;
      window.removeEventListener("pointerdown", onGesture, opts);
      window.removeEventListener("click",       onGesture, opts);
      window.removeEventListener("keydown",     onGesture, opts);
      window.removeEventListener("touchstart",  onGesture, opts);
      window.removeEventListener("touchend",    onGesture, opts);
    };
  }, [unlocked, phase]);

  // Initialise the audio element to volume 0 once on mount, then react to
  // phase changes — fade in / out. Crucially we DO NOT pause / fadeTo(0) on
  // the very first render before the user has unlocked audio: pausing an
  // element that has never played is a no-op, but it would also reset
  // volume to 0 and force the gesture handler to compete with this effect.
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const wantsMusic = PHASES_WITH_MUSIC.has(phase);
    const wantsSilence = PHASES_WANT_SILENCE.has(phase);
    if (wantsMusic && unlocked) {
      if (a.paused) {
        a.play().catch(err => console.warn("[BGM] play() rejected:", err.message));
      }
      fadeTo(TARGET_VOLUME);
    } else if (wantsSilence) {
      // Only fade-out for phases that explicitly want silence (cutscene /
      // ending). Don't pre-mute when we're simply waiting for the user's
      // first gesture or transitioning between music phases.
      fadeTo(0, () => {
        if (audioRef.current && audioRef.current.volume === 0) {
          audioRef.current.pause();
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, unlocked]);

  function fadeTo(target: number, onDone?: () => void) {
    const a = audioRef.current;
    if (!a) return;
    if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
    const start = a.volume;
    const startedAt = Date.now();
    fadeTimerRef.current = window.setInterval(() => {
      const tt = Math.min(1, (Date.now() - startedAt) / FADE_MS);
      a.volume = Math.max(0, Math.min(1, start + (target - start) * tt));
      if (tt >= 1) {
        if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
        onDone?.();
      }
    }, 30);
  }

  return (
    <audio
      ref={audioRef}
      src={asset("/audio/main_theme.mp3")}
      loop
      preload="auto"
      // start at volume 0 — we fade up via the fadeTo helper as soon as we are
      // both (a) in a music phase and (b) unlocked by a user gesture
      style={{ display: "none" }}
      // muted attribute would let autoplay bypass the gesture requirement,
      // but we want real audio — so do NOT mute.
    />
  );
}
