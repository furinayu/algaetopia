# Algaetopia · Web Game

A *Reigns*-style decision game set in a 2060 floating algae community.
Players make binary choices each round; four pillars — **Ecology / Economy / Culture / Trust** — must stay balanced for **20 rounds**. Any pillar maxing out **or** bottoming out triggers a failure ending.

> Built with React + Vite + TypeScript + Tailwind + Zustand + Framer Motion. Designed to deploy on Vercel out of the box.

---

## 🚀 Quick start

```bash
cd app
npm install
npm run dev          # local dev at http://localhost:5173
npm run build        # production build → ./dist
npm run preview      # preview the prod build locally
```

## 📦 Project layout

```
app/
├── public/
│   ├── favicon.svg
│   └── figma/                  # exported reference visuals from Figma
│       ├── main-menu-color.png # main menu background (used)
│       └── ...
├── src/
│   ├── data/events.ts          # 24 event cards + 4 high-pillar cards + endings
│   ├── state/store.ts          # Zustand store + game engine (draw/choose/judge)
│   ├── components/
│   │   ├── MainMenu.tsx        # Figma-aligned main menu
│   │   ├── GameScreen.tsx      # gameplay (no numeric values, no preview)
│   │   └── EndingScreen.tsx    # ending screen
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css               # Tailwind + theme tokens
├── index.html
├── vite.config.ts
├── tailwind.config.js
├── vercel.json                 # one-click Vercel deploy config
└── package.json
```

## 🎮 Gameplay rules

- Four pillars start at **50/100**. Healthy band: **40–60**.
- **Range 0–100.** Touch **0** or **100** on any pillar → instant failure ending.
- Each event = binary choice. Each choice is a real trade-off: numbers shift on multiple pillars.
- **Numbers are hidden from the player.** No tooltips, no preview, no debug HUD — pure intuition. The bars pulse red when a pillar enters the danger zone (≤15 or ≥85).
- High-pillar rebound cards (`hi_*`) auto-trigger when any pillar climbs above 80, teaching that "too much" is also dangerous.
- Survive **20 rounds** → victory ending, weighted by final balance.

## 🎨 Visual direction

Follows the Figma file *藻托邦比赛排版UI (Copy)*:
- Deep-sea black + electric mint glow (`#2ff0c0`)
- Orbitron display type for the brand mark
- Inter for body
- Real Figma main-menu render used as the menu background

## 🌐 Deploy to Vercel

### Option A — push to GitHub, connect on Vercel (recommended)

1. Push this `app/` folder to a GitHub repo (or push the whole `youxi` repo with `app` as the project directory).
2. Go to <https://vercel.com/new> and import the repo.
3. **Root directory**: `app` (if the repo contains the parent folder).
4. Framework auto-detected as **Vite**.
5. Click **Deploy**. Done — every `git push` auto-redeploys.

### Option B — Vercel CLI

```bash
npm i -g vercel
cd app
vercel              # follow prompts, link/create project
vercel --prod       # production deploy
```

### Option C — drag-and-drop

Run `npm run build`, then drag `app/dist/` into <https://vercel.com/new>.

## 🛣️ Roadmap

- [ ] Animations: typhoon strike, algae bloom burst, capital takeover (designed in `藻托邦_动画与美术资产需求_v2.md`)
- [ ] Real character portraits (replace emoji avatars)
- [ ] Per-event illustrations (24 cards)
- [ ] Per-ending splash art (8 bad + 5 good)
- [ ] Settings / Achievements / Database screens (currently disabled in main menu)
- [ ] Save / load + ending collection book
- [ ] Audio: ambient ocean, UI cues

## 📚 Design source-of-truth

See parent folder:
- `藻托邦_设计文档_v2_交付开发.md` — numbers, events, endings (Chinese, original)
- `藻托邦_动画与美术资产需求_v2.md` — animation & art needs
- `藻托邦_节点流程图_v2.html` — flow chart visualisation
