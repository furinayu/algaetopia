import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// `base` is set at build time so the same source works for:
//   • local dev:                  base = "/"
//   • GitHub Pages user-page:     base = "/<repo-name>/"
//   • CloudBase / EdgeOne / Vercel root deploy: base = "/"
//
// The deploy workflow injects VITE_BASE="/<repo>/"; everything else falls
// back to "/". We use loadEnv + globalThis to read it without pulling in
// @types/node.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  const base = env.VITE_BASE || "/";
  return {
    base,
    plugins: [react()],
    server: { port: 5173, host: true },
    build: {
      // Don't try to inline anything — videos and audio must remain as files
      // because the <video>/<audio> elements expect real URLs.
      assetsInlineLimit: 0,
      // Slightly higher chunk-size warning since framer-motion alone is ~80kB.
      chunkSizeWarningLimit: 1500,
    },
  };
});

