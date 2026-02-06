"use client";

import { useAimStore } from "@/lib/aim-store";
import { MainMenu } from "./main-menu";
import { TrainingSettings } from "./training-settings";
import { TrainingArena } from "./training-arena";
import { ResultsScreen } from "./results-screen";
import { ProfileScreen } from "./profile-screen";

export function AimTrainerApp() {
  const { gameState } = useAimStore();

  switch (gameState) {
    case "menu":
      return <MainMenu />;
    case "settings":
      return <TrainingSettings />;
    case "playing":
    case "paused":
      return <TrainingArena />;
    case "results":
      return <ResultsScreen />;
    case "profile":
      return <ProfileScreen />;
    default:
      return <MainMenu />;
  }
}
