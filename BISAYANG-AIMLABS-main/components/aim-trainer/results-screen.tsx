"use client";

import React from "react"

import { useAimStore } from "@/lib/aim-store";
import { MODE_INFO } from "@/lib/aim-types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import {
  Trophy,
  Target,
  Zap,
  Clock,
  TrendingUp,
  RotateCcw,
  Home,
  Share2,
  Star,
} from "lucide-react";

export function ResultsScreen() {
  const { currentStats, settings, profile, resetGame, setGameState, startGame, setCountdown } =
    useAimStore();

  const modeInfo = MODE_INFO[settings.mode];
  const isNewBest = currentStats.score > (profile.bestScores[settings.mode] || 0);

  // Prepare reaction time chart data
  const reactionData = currentStats.reactionTimes.slice(-20).map((rt, i) => ({
    shot: i + 1,
    time: rt,
  }));

  // Calculate performance grade
  const getGrade = () => {
    const accuracy = currentStats.accuracy;
    if (accuracy >= 95) return { grade: "S+", color: "text-yellow-400" };
    if (accuracy >= 90) return { grade: "S", color: "text-yellow-400" };
    if (accuracy >= 85) return { grade: "A+", color: "text-green-400" };
    if (accuracy >= 80) return { grade: "A", color: "text-green-400" };
    if (accuracy >= 75) return { grade: "B+", color: "text-cyan-400" };
    if (accuracy >= 70) return { grade: "B", color: "text-cyan-400" };
    if (accuracy >= 65) return { grade: "C+", color: "text-orange-400" };
    if (accuracy >= 60) return { grade: "C", color: "text-orange-400" };
    return { grade: "D", color: "text-red-400" };
  };

  const gradeInfo = getGrade();

  const handlePlayAgain = () => {
    setCountdown(3);
    setGameState("playing");

    let count = 3;
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(interval);
        setCountdown(null);
        startGame();
      }
    }, 1000);
  };

  const chartConfig = {
    time: {
      label: "Reaction Time",
      color: "hsl(var(--chart-1))",
    },
  };

  return (
    <div className="min-h-screen bg-background p-6 md:p-8 overflow-auto">
      {/* Header */}
      <header className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-2">
          {isNewBest && (
            <div className="flex items-center gap-1 px-3 py-1 bg-yellow-500/20 border border-yellow-500/50 rounded-full text-yellow-400 text-sm animate-pulse">
              <Star className="w-4 h-4" />
              New Best!
            </div>
          )}
        </div>
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Training Complete
        </h1>
        <p className="text-muted-foreground">
          {modeInfo.name} - {settings.difficulty.charAt(0).toUpperCase() + settings.difficulty.slice(1)}
        </p>
      </header>

      {/* Main Score Card */}
      <Card className="p-8 mb-8 bg-gradient-to-br from-card to-card/50 border-primary/20 max-w-2xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Grade */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">Grade</p>
            <div
              className={`text-7xl font-black ${gradeInfo.color}`}
            >
              {gradeInfo.grade}
            </div>
          </div>

          {/* Score */}
          <div className="text-center flex-1">
            <p className="text-sm text-muted-foreground mb-2">Final Score</p>
            <div className="text-6xl font-bold text-primary mb-2">
              {currentStats.score.toLocaleString()}
            </div>
            {isNewBest && (
              <p className="text-sm text-yellow-400">
                Previous best: {profile.bestScores[settings.mode].toLocaleString()}
              </p>
            )}
          </div>

          {/* XP Gained */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">XP Earned</p>
            <div className="text-4xl font-bold text-accent">
              +{Math.round(
                currentStats.score * 0.1 +
                  currentStats.hits * 5 +
                  currentStats.accuracy * 2
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 max-w-4xl mx-auto">
        <StatCard
          icon={<Target className="w-5 h-5 text-cyan" />}
          label="Accuracy"
          value={`${currentStats.accuracy.toFixed(1)}%`}
          subvalue={`${currentStats.hits}/${currentStats.totalShots} hits`}
        />
        <StatCard
          icon={<Clock className="w-5 h-5 text-orange" />}
          label="Avg Reaction"
          value={`${currentStats.avgReactionTime.toFixed(0)}ms`}
          subvalue={`Best: ${Math.min(...(currentStats.reactionTimes.length > 0 ? currentStats.reactionTimes : [0])).toFixed(0)}ms`}
        />
        <StatCard
          icon={<Zap className="w-5 h-5 text-yellow-400" />}
          label="Max Streak"
          value={currentStats.maxStreak.toString()}
          subvalue="Consecutive hits"
        />
        <StatCard
          icon={<TrendingUp className="w-5 h-5 text-green" />}
          label="Targets Hit"
          value={currentStats.targetsDestroyed.toString()}
          subvalue={`${(currentStats.targetsDestroyed / (currentStats.timeElapsed || 1) * 60).toFixed(1)}/min`}
        />
      </div>

      {/* Charts */}
      {reactionData.length > 0 && (
        <Card className="p-6 mb-8 max-w-4xl mx-auto bg-card/50">
          <h3 className="text-lg font-semibold text-foreground mb-4">
            Reaction Time Over Session
          </h3>
          <ChartContainer config={chartConfig} className="h-48 w-full">
            <LineChart data={reactionData}>
              <XAxis
                dataKey="shot"
                stroke="#666"
                fontSize={12}
                tickLine={false}
              />
              <YAxis
                stroke="#666"
                fontSize={12}
                tickLine={false}
                tickFormatter={(v) => `${v}ms`}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Line
                type="monotone"
                dataKey="time"
                stroke="var(--color-time)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </Card>
      )}

      {/* Performance Breakdown */}
      <Card className="p-6 mb-8 max-w-4xl mx-auto bg-card/50">
        <h3 className="text-lg font-semibold text-foreground mb-4">
          Performance Breakdown
        </h3>
        <div className="space-y-4">
          <PerformanceBar
            label="Accuracy"
            value={currentStats.accuracy}
            max={100}
            color="bg-cyan"
          />
          <PerformanceBar
            label="Speed"
            value={Math.max(0, 100 - currentStats.avgReactionTime / 10)}
            max={100}
            color="bg-orange"
          />
          <PerformanceBar
            label="Consistency"
            value={calculateConsistency(currentStats.reactionTimes)}
            max={100}
            color="bg-green"
          />
          <PerformanceBar
            label="Streaking"
            value={Math.min((currentStats.maxStreak / 20) * 100, 100)}
            max={100}
            color="bg-yellow-400"
          />
        </div>
      </Card>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-xl mx-auto">
        <Button
          onClick={handlePlayAgain}
          size="lg"
          className="flex-1 gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </Button>
        <Button
          variant="outline"
          size="lg"
          onClick={() => setGameState("settings")}
          className="flex-1 gap-2"
        >
          <Trophy className="w-5 h-5" />
          Change Mode
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={resetGame}
          className="gap-2"
        >
          <Home className="w-5 h-5" />
          Menu
        </Button>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  subvalue,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  subvalue: string;
}) {
  return (
    <Card className="p-4 bg-card/50">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{subvalue}</p>
    </Card>
  );
}

function PerformanceBar({
  label,
  value,
  max,
  color,
}: {
  label: string;
  value: number;
  max: number;
  color: string;
}) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-foreground font-medium">{percentage.toFixed(0)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

function calculateConsistency(reactionTimes: number[]): number {
  if (reactionTimes.length < 2) return 100;

  const mean = reactionTimes.reduce((a, b) => a + b, 0) / reactionTimes.length;
  const variance =
    reactionTimes.reduce((sum, rt) => sum + (rt - mean) ** 2, 0) /
    reactionTimes.length;
  const stdDev = Math.sqrt(variance);

  // Lower std dev = higher consistency
  // Map std dev to 0-100 scale (lower is better)
  const consistency = Math.max(0, 100 - stdDev / 3);
  return consistency;
}
