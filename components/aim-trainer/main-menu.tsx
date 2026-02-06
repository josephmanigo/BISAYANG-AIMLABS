"use client";

import React from "react"

import { useAimStore } from "@/lib/aim-store";
import { MODE_INFO, type TrainingMode } from "@/lib/aim-types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Grid3X3,
  Move,
  Zap,
  Clock,
  Target,
  Crosshair,
  User,
  Settings,
  Play,
  Trophy,
  Flame,
} from "lucide-react";

const modeIcons: Record<TrainingMode, React.ReactNode> = {
  gridshot: <Grid3X3 className="w-8 h-8" />,
  tracking: <Move className="w-8 h-8" />,
  flicking: <Zap className="w-8 h-8" />,
  reaction: <Clock className="w-8 h-8" />,
  precision: <Target className="w-8 h-8" />,
  spidershot: <Crosshair className="w-8 h-8" />,
};

const modeColors: Record<TrainingMode, string> = {
  gridshot: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 hover:border-cyan-500/60",
  tracking: "from-orange-500/20 to-orange-500/5 border-orange-500/30 hover:border-orange-500/60",
  flicking: "from-yellow-500/20 to-yellow-500/5 border-yellow-500/30 hover:border-yellow-500/60",
  reaction: "from-red-500/20 to-red-500/5 border-red-500/30 hover:border-red-500/60",
  precision: "from-green-500/20 to-green-500/5 border-green-500/30 hover:border-green-500/60",
  spidershot: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/30 hover:border-cyan-500/60",
};

const iconColors: Record<TrainingMode, string> = {
  gridshot: "text-cyan-400",
  tracking: "text-orange-400",
  flicking: "text-yellow-400",
  reaction: "text-red-400",
  precision: "text-green-400",
  spidershot: "text-cyan-400",
};

export function MainMenu() {
  const { settings, setMode, setGameState, profile } = useAimStore();

  const handleModeSelect = (mode: TrainingMode) => {
    setMode(mode);
  };

  const handleStartTraining = () => {
    setGameState("settings");
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <img 
            src="/bisayang-logo.png" 
            alt="BISAYANG AIMLABS Logo" 
            className="w-12 h-12"
          />
          <h1 className="text-3xl font-bold text-foreground">BISAYANG AIMLABS</h1>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setGameState("profile")}
            className="relative"
          >
            <User className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* User Stats Bar */}
      <Card className="p-4 mb-8 bg-card/50 border-border/50">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-background font-bold text-lg">
              {profile.level}
            </div>
            <div>
              <p className="font-semibold text-foreground">{profile.username}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Level {profile.level}</span>
                <span className="text-primary">
                  {profile.xp} / {profile.xpToNextLevel} XP
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {profile.sessionsCompleted}
              </p>
              <p className="text-xs text-muted-foreground">Sessions</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">
                {profile.averageAccuracy}%
              </p>
              <p className="text-xs text-muted-foreground">Avg Accuracy</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {Math.round(profile.totalTrainingTime / 60)}m
              </p>
              <p className="text-xs text-muted-foreground">Training Time</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Training Modes */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-primary" />
          Training Modes
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(Object.keys(MODE_INFO) as TrainingMode[]).map((mode) => {
            const info = MODE_INFO[mode];
            const isSelected = settings.mode === mode;

            return (
              <Card
                key={mode}
                onClick={() => handleModeSelect(mode)}
                className={`p-5 cursor-pointer transition-all duration-200 bg-gradient-to-br ${modeColors[mode]} ${
                  isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`${iconColors[mode]}`}>{modeIcons[mode]}</div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">
                      {info.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {info.description}
                    </p>
                    {profile.bestScores[mode] > 0 && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                        <Trophy className="w-3 h-3" />
                        Best: {profile.bestScores[mode].toLocaleString()}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            onClick={handleStartTraining}
            size="lg"
            className="flex-1 h-14 text-lg gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Play className="w-5 h-5" />
            Start Training
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setGameState("settings")}
            className="gap-2"
          >
            <Settings className="w-5 h-5" />
            Settings
          </Button>
        </div>
      </section>

      {/* Goals Section */}
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange" />
          Daily Goals
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.goals.map((goal) => (
            <Card
              key={goal.id}
              className={`p-4 ${goal.completed ? "bg-green-500/10 border-green-500/30" : "bg-card/50"}`}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-foreground">{goal.title}</p>
                {goal.completed && (
                  <Trophy className="w-4 h-4 text-green-400" />
                )}
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    goal.completed ? "bg-green-500" : "bg-primary"
                  }`}
                  style={{
                    width: `${Math.min((goal.current / goal.target) * 100, 100)}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {goal.current} / {goal.target}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
