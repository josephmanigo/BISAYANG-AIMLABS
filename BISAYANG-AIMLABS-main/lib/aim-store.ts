"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  TrainingMode,
  Difficulty,
  Target,
  SessionStats,
  TrainingSettings,
  UserProfile,
  HistoricalSession,
} from "./aim-types";

interface AimState {
  // Game state
  gameState: "menu" | "settings" | "playing" | "paused" | "results" | "profile";
  isPlaying: boolean;
  isPaused: boolean;
  countdown: number | null;

  // Current session
  targets: Target[];
  currentStats: SessionStats;
  settings: TrainingSettings;
  startTime: number | null;
  lastShotTime: number | null;

  // User profile
  profile: UserProfile;

  // Actions
  setGameState: (
    state: "menu" | "settings" | "playing" | "paused" | "results" | "profile"
  ) => void;
  setMode: (mode: TrainingMode) => void;
  setDifficulty: (difficulty: Difficulty) => void;
  updateSettings: (settings: Partial<TrainingSettings>) => void;
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  addTarget: (target: Target) => void;
  removeTarget: (id: string) => void;
  updateTargets: (targets: Target[]) => void;
  recordHit: (reactionTime: number) => void;
  recordMiss: () => void;
  updateTimeElapsed: (time: number) => void;
  saveSession: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setCountdown: (count: number | null) => void;
}

const initialStats: SessionStats = {
  hits: 0,
  misses: 0,
  totalShots: 0,
  accuracy: 0,
  avgReactionTime: 0,
  reactionTimes: [],
  score: 0,
  streak: 0,
  maxStreak: 0,
  targetsDestroyed: 0,
  timeElapsed: 0,
};

const initialSettings: TrainingSettings = {
  mode: "gridshot",
  difficulty: "medium",
  duration: 60,
  targetSize: 0.9,
  targetSpeed: 4,
  spawnRate: 900,
  targetCount: 3,
  soundEnabled: true,
  crosshairStyle: "dot",
  crosshairColor: "#00ffff",
  crosshairSize: 4,
  sensitivity: 5,
};

const initialProfile: UserProfile = {
  username: "Player",
  level: 1,
  xp: 0,
  xpToNextLevel: 1000,
  totalTrainingTime: 0,
  sessionsCompleted: 0,
  averageAccuracy: 0,
  bestScores: {
    gridshot: 0,
    tracking: 0,
    flicking: 0,
    reaction: 0,
    precision: 0,
    spidershot: 0,
  },
  skillRatings: {
    flicking: 50,
    tracking: 50,
    precision: 50,
    reaction: 50,
    overall: 50,
  },
  goals: [
    {
      id: "1",
      title: "Complete 10 sessions",
      target: 10,
      current: 0,
      type: "sessions",
      completed: false,
    },
    {
      id: "2",
      title: "Achieve 80% accuracy",
      target: 80,
      current: 0,
      type: "accuracy",
      completed: false,
    },
    {
      id: "3",
      title: "Get a 20 hit streak",
      target: 20,
      current: 0,
      type: "streak",
      completed: false,
    },
  ],
  history: [],
};

export const useAimStore = create<AimState>()(
  persist(
    (set, get) => ({
      // Initial state
      gameState: "menu",
      isPlaying: false,
      isPaused: false,
      countdown: null,
      targets: [],
      currentStats: { ...initialStats },
      settings: { ...initialSettings },
      startTime: null,
      lastShotTime: null,
      profile: { ...initialProfile },

      // Actions
      setGameState: (state) => set({ gameState: state }),

      setMode: (mode) =>
        set((state) => ({
          settings: { ...state.settings, mode },
        })),

      setDifficulty: (difficulty) =>
        set((state) => ({
          settings: { ...state.settings, difficulty },
        })),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      startGame: () =>
        set({
          gameState: "playing",
          isPlaying: true,
          isPaused: false,
          targets: [],
          currentStats: { ...initialStats },
          startTime: Date.now(),
          lastShotTime: null,
          countdown: null,
        }),

      pauseGame: () =>
        set({
          isPaused: true,
          gameState: "paused",
        }),

      resumeGame: () =>
        set({
          isPaused: false,
          gameState: "playing",
        }),

      endGame: () => {
        const state = get();
        set({
          gameState: "results",
          isPlaying: false,
          isPaused: false,
        });
        // Auto-save session
        get().saveSession();
      },

      resetGame: () =>
        set({
          gameState: "menu",
          isPlaying: false,
          isPaused: false,
          targets: [],
          currentStats: { ...initialStats },
          startTime: null,
          lastShotTime: null,
          countdown: null,
        }),

      addTarget: (target) =>
        set((state) => ({
          targets: [...state.targets, target],
        })),

      removeTarget: (id) =>
        set((state) => ({
          targets: state.targets.filter((t) => t.id !== id),
        })),

      updateTargets: (targets) => set({ targets }),

      recordHit: (reactionTime) =>
        set((state) => {
          const newReactionTimes = [
            ...state.currentStats.reactionTimes,
            reactionTime,
          ];
          const avgReactionTime =
            newReactionTimes.reduce((a, b) => a + b, 0) /
            newReactionTimes.length;
          const newStreak = state.currentStats.streak + 1;

          // Slower scoring like Aimlabs - base score 1-5 per hit
          // Faster reaction = higher base score (max 5)
          // Streak gives small bonus (max 1.5x multiplier)
          const baseScore = Math.max(1, Math.min(5, Math.round(5 - reactionTime / 200)));
          const streakMultiplier = Math.min(1 + newStreak * 0.05, 1.5);
          const score = state.currentStats.score + Math.round(baseScore * streakMultiplier);

          return {
            currentStats: {
              ...state.currentStats,
              hits: state.currentStats.hits + 1,
              totalShots: state.currentStats.totalShots + 1,
              accuracy:
                ((state.currentStats.hits + 1) /
                  (state.currentStats.totalShots + 1)) *
                100,
              reactionTimes: newReactionTimes,
              avgReactionTime,
              score,
              streak: newStreak,
              maxStreak: Math.max(state.currentStats.maxStreak, newStreak),
              targetsDestroyed: state.currentStats.targetsDestroyed + 1,
            },
            lastShotTime: Date.now(),
          };
        }),

      recordMiss: () =>
        set((state) => ({
          currentStats: {
            ...state.currentStats,
            misses: state.currentStats.misses + 1,
            totalShots: state.currentStats.totalShots + 1,
            accuracy:
              (state.currentStats.hits /
                (state.currentStats.totalShots + 1)) *
              100,
            streak: 0,
          },
        })),

      updateTimeElapsed: (time) =>
        set((state) => ({
          currentStats: {
            ...state.currentStats,
            timeElapsed: time,
          },
        })),

      saveSession: () => {
        const state = get();
        const session: HistoricalSession = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          mode: state.settings.mode,
          difficulty: state.settings.difficulty,
          stats: { ...state.currentStats },
          settings: { ...state.settings },
        };

        const xpGained = Math.round(
          state.currentStats.score * 0.1 +
          state.currentStats.hits * 5 +
          state.currentStats.accuracy * 2
        );
        let newXp = state.profile.xp + xpGained;
        let newLevel = state.profile.level;
        let newXpToNext = state.profile.xpToNextLevel;

        while (newXp >= newXpToNext) {
          newXp -= newXpToNext;
          newLevel++;
          newXpToNext = Math.round(newXpToNext * 1.2);
        }

        const updatedBestScores = { ...state.profile.bestScores };
        if (state.currentStats.score > updatedBestScores[state.settings.mode]) {
          updatedBestScores[state.settings.mode] = state.currentStats.score;
        }

        const updatedHistory = [session, ...state.profile.history].slice(0, 50);
        const avgAccuracy =
          updatedHistory.length > 0
            ? updatedHistory.reduce((sum, s) => sum + s.stats.accuracy, 0) /
            updatedHistory.length
            : 0;

        const updatedGoals = state.profile.goals.map((goal) => {
          if (goal.completed) return goal;
          let current = goal.current;
          if (goal.type === "sessions") current = state.profile.sessionsCompleted + 1;
          if (goal.type === "accuracy") current = Math.round(avgAccuracy);
          if (goal.type === "streak")
            current = Math.max(goal.current, state.currentStats.maxStreak);
          return { ...goal, current, completed: current >= goal.target };
        });

        set((state) => ({
          profile: {
            ...state.profile,
            xp: newXp,
            level: newLevel,
            xpToNextLevel: newXpToNext,
            sessionsCompleted: state.profile.sessionsCompleted + 1,
            totalTrainingTime:
              state.profile.totalTrainingTime + state.currentStats.timeElapsed,
            averageAccuracy: Math.round(avgAccuracy),
            bestScores: updatedBestScores,
            history: updatedHistory,
            goals: updatedGoals,
          },
        }));
      },

      updateProfile: (profile) =>
        set((state) => ({
          profile: { ...state.profile, ...profile },
        })),

      setCountdown: (count) => set({ countdown: count }),
    }),
    {
      name: "aim-trainer-storage",
      partialize: (state) => ({
        profile: state.profile,
        settings: state.settings,
      }),
    }
  )
);
