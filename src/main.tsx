import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { useGame } from "./state/store";

// Dev-only debug hook so e2e tests can inspect game state
if (import.meta.env.DEV) {
  (window as unknown as { __GAME__?: typeof useGame }).__GAME__ = useGame;
}

// NOTE: We intentionally do NOT wrap in <React.StrictMode>.
// StrictMode mounts every effect/component TWICE in development which
// causes <video> elements to receive a mount→unmount→remount cycle. The
// browser cancels the first load with `net::ERR_ABORTED`, which fires
// onError and traps the cutscene on the placeholder. Production behaviour
// is identical without StrictMode; we lose only the dev-time double-fire
// warnings, which are fine for a single-developer project.
ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
