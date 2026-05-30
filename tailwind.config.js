/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg0: "#04121a",
        bg1: "#06222b",
        glow: "#2ff0c0",
        ink: "#dff5f0",
        sub: "#8fb6b2",
        danger: "#ff5a6a",
        eco: "#3ddc84",
        econ: "#ffce4d",
        cult: "#b18cff",
        trust: "#4dd2ff",
        // ocean palette (from Figma slide 46)
        sky1: "#a4b0a4",
        sky2: "#bcc7b7",
        water1: "#5fa8a6",
        water2: "#3a8a8c",
        water3: "#1f5d68",
        // hud panel (from Figma slide 47/44)
        panel: "rgba(10,38,48,0.78)",
        panel2: "rgba(8,28,36,0.92)",
      },
      fontFamily: {
        display: ["'Orbitron'", "system-ui", "sans-serif"],
        body: ["'Sora'", "'Space Grotesk'", "system-ui", "sans-serif"],
        mono: ["'Space Grotesk'", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-danger": "pulseDanger 1s ease-in-out infinite",
        "rise": "rise 1.1s ease-out forwards",
        "glow-breath": "glowBreath 3s ease-in-out infinite",
        "wave-1": "wave 14s linear infinite",
        "wave-2": "wave 22s linear infinite reverse",
        "shimmer": "shimmer 3s ease-in-out infinite",
      },
      keyframes: {
        pulseDanger: {
          "0%,100%": { boxShadow: "0 0 0 1.5px #ff5a6a, 0 0 12px rgba(255,90,106,.6)" },
          "50%":     { boxShadow: "0 0 0 1.5px #ff5a6a, 0 0 4px rgba(255,90,106,.3)" },
        },
        rise: {
          "0%":  { opacity: 0, transform: "translateY(6px)" },
          "20%": { opacity: 1 },
          "100%":{ opacity: 0, transform: "translateY(-16px)" },
        },
        glowBreath: {
          "0%,100%": { textShadow: "0 0 16px rgba(47,240,192,.55)" },
          "50%":     { textShadow: "0 0 28px rgba(47,240,192,.95)" },
        },
        wave: {
          "0%":   { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%,100%": { opacity: 0.4 },
          "50%":     { opacity: 0.8 },
        },
      },
    },
  },
  plugins: [],
};
