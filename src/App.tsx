import { AnimatePresence } from "framer-motion";
import { useGame } from "./state/store";
import { MainMenu } from "./components/MainMenu";
import { GameScreen } from "./components/GameScreen";
import { EndingScreen } from "./components/EndingScreen";
import { CutsceneOverlay } from "./components/CutsceneOverlay";
import { MilestoneScreen } from "./components/MilestoneScreen";
import { AchievementsScreen } from "./components/AchievementsScreen";
import { DatabaseScreen } from "./components/DatabaseScreen";
import { IntroBriefing } from "./components/IntroBriefing";
import { BgmController } from "./components/BgmController";

export default function App() {
  const phase = useGame(s => s.phase);

  return (
    <div className="min-h-screen w-full">
      <BgmController />
      <AnimatePresence mode="wait">
        {phase === "menu" && <MainMenu key="menu" />}
        {phase === "achievements" && <AchievementsScreen key="achievements" />}
        {phase === "database" && <DatabaseScreen key="database" />}
        {phase === "intro" && <IntroBriefing key="intro" />}
        {phase === "milestone" && <MilestoneScreen key="milestone" />}
        {(phase === "playing" || phase === "result") && <GameScreen key="game" />}
        {phase === "ending" && <EndingScreen key="ending" />}
        {phase === "cutscene" && <CutsceneOverlay key="cutscene" />}
      </AnimatePresence>
    </div>
  );
}
