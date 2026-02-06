export type TrainingMode =
  | "gridshot"
  | "tracking"
  | "flicking"
  | "reaction"
  | "precision"
  | "spidershot";

export type Difficulty = "easy" | "medium" | "hard" | "extreme";

export interface Target {
  id: string;
  position: [number, number, number];
  size: number;
  velocity?: [number, number, number];
  spawnTime: number;
  lifetime?: number;
  hit: boolean;
  isActive: boolean;
}

export interface SessionStats {
  hits: number;
  misses: number;
  totalShots: number;
  accuracy: number;
  avgReactionTime: number;
  reactionTimes: number[];
  score: number;
  streak: number;
  maxStreak: number;
  targetsDestroyed: number;
  timeElapsed: number;
}

export interface TrainingSettings {
  mode: TrainingMode;
  difficulty: Difficulty;
  duration: number;
  targetSize: number;
  targetSpeed: number;
  spawnRate: number;
  targetCount: number;
  soundEnabled: boolean;
  crosshairStyle: "dot" | "cross" | "circle" | "dynamic";
  crosshairColor: string;
  crosshairSize: number;
  sensitivity: number;
}

export interface HistoricalSession {
  id: string;
  date: string;
  mode: TrainingMode;
  difficulty: Difficulty;
  stats: SessionStats;
  settings: TrainingSettings;
}

export interface UserProfile {
  username: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalTrainingTime: number;
  sessionsCompleted: number;
  averageAccuracy: number;
  bestScores: Record<TrainingMode, number>;
  skillRatings: {
    flicking: number;
    tracking: number;
    precision: number;
    reaction: number;
    overall: number;
  };
  goals: Goal[];
  history: HistoricalSession[];
}

export interface Goal {
  id: string;
  title: string;
  target: number;
  current: number;
  type: "accuracy" | "score" | "sessions" | "streak";
  completed: boolean;
}

export const MODE_INFO: Record<
  TrainingMode,
  { name: string; description: string; icon: string; color: string }
> = {
  gridshot: {
    name: "Gridshot",
    description: "Click targets as fast as possible in a grid pattern",
    icon: "grid",
    color: "cyan",
  },
  tracking: {
    name: "Tracking",
    description: "Follow moving targets with your crosshair",
    icon: "move",
    color: "orange",
  },
  flicking: {
    name: "Flicking",
    description: "Quickly snap to targets that appear randomly",
    icon: "zap",
    color: "yellow",
  },
  reaction: {
    name: "Reaction",
    description: "Test your reaction time with sudden targets",
    icon: "clock",
    color: "red",
  },
  precision: {
    name: "Precision",
    description: "Hit small targets with pinpoint accuracy",
    icon: "target",
    color: "green",
  },
  spidershot: {
    name: "Spidershot",
    description: "Hit targets in rapid succession across the screen",
    icon: "crosshair",
    color: "cyan",
  },
};

export const DIFFICULTY_SETTINGS: Record<
  Difficulty,
  {
    targetSize: number;
    targetSpeed: number;
    spawnRate: number;
    lifetime: number;
  }
> = {
  easy: { targetSize: 1.2, targetSpeed: 2, spawnRate: 1200, lifetime: 2500 },
  medium: { targetSize: 0.9, targetSpeed: 4, spawnRate: 900, lifetime: 1800 },
  hard: { targetSize: 0.6, targetSpeed: 6, spawnRate: 600, lifetime: 1200 },
  extreme: { targetSize: 0.4, targetSpeed: 8, spawnRate: 400, lifetime: 800 },
};
