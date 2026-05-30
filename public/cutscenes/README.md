# Cutscenes folder

Place AI-generated MP4s here, named after their cutscene id:

```
A1.mp4              ← opening
B1.mp4 / B2.mp4 / B3.mp4   ← chapter transitions (year 7 / 14 / 20)
C1.mp4 ... C5.mp4   ← crisis / event spotlights
D1.mp4 / D2.mp4 / D3.mp4   ← character moments
end_perfect.mp4
end_legacy.mp4
end_exodus.mp4
end_revolution.mp4
end_best_eco.mp4 / end_best_econ.mp4 / end_best_cult.mp4 / end_best_trust.mp4
end_eco_low.mp4 / end_eco_high.mp4 / end_econ_low.mp4 / end_econ_high.mp4
end_cult_low.mp4 / end_cult_high.mp4 / end_trust_low.mp4 / end_trust_high.mp4
```

If a file is missing, the engine renders a stylised placeholder
(title + subtitle + progress bar) for the same duration, so the game
keeps working without any cutscene assets.

See `Algaetopia_Narrative_Bible.md` (project root) for full prompts.
