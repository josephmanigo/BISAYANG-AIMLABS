"use client";

import React from "react"

import { useAimStore } from "@/lib/aim-store";
import { MODE_INFO, type TrainingMode } from "@/lib/aim-types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  AreaChart,
  Area,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts";
import {
  ArrowLeft,
  Trophy,
  Target,
  Clock,
  TrendingUp,
  Award,
  Calendar,
  Edit2,
  Check,
} from "lucide-react";
import { useState } from "react";

export function ProfileScreen() {
  const { profile, updateProfile, setGameState } = useAimStore();
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState(profile.username);

  const handleSaveUsername = () => {
    updateProfile({ username });
    setIsEditing(false);
  };

  // Prepare skill radar data
  const skillData = [
    { skill: "Flicking", value: profile.skillRatings.flicking, fullMark: 100 },
    { skill: "Tracking", value: profile.skillRatings.tracking, fullMark: 100 },
    { skill: "Precision", value: profile.skillRatings.precision, fullMark: 100 },
    { skill: "Reaction", value: profile.skillRatings.reaction, fullMark: 100 },
  ];

  // Prepare history chart data
  const historyData = profile.history
    .slice(0, 20)
    .reverse()
    .map((session, i) => ({
      session: i + 1,
      score: session.stats.score,
      accuracy: session.stats.accuracy,
    }));

  // Prepare accuracy trend data
  const accuracyTrend = profile.history
    .slice(0, 30)
    .reverse()
    .map((session, i) => ({
      session: i + 1,
      accuracy: session.stats.accuracy,
    }));

  const chartConfig = {
    score: { label: "Score", color: "hsl(var(--chart-1))" },
    accuracy: { label: "Accuracy", color: "hsl(var(--chart-2))" },
    value: { label: "Skill", color: "hsl(var(--chart-1))" },
  };

  const xpPercentage = (profile.xp / profile.xpToNextLevel) * 100;

  return (
    <div className="min-h-screen bg-background p-6 md:p-8 overflow-auto">
      {/* Header */}
      <header className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setGameState("menu")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-2xl font-bold text-foreground">Player Profile</h1>
      </header>

      {/* Profile Card */}
      <Card className="p-6 mb-8 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar & Level */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-4xl font-bold">
              {profile.level}
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-card border-2 border-primary flex items-center justify-center">
              <Award className="w-5 h-5 text-primary" />
            </div>
          </div>

          {/* Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-48"
                  />
                  <Button size="icon" variant="ghost" onClick={handleSaveUsername}>
                    <Check className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-foreground">
                    {profile.username}
                  </h2>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                </>
              )}
            </div>
            <p className="text-muted-foreground mb-4">Level {profile.level}</p>

            {/* XP Bar */}
            <div className="max-w-md">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-muted-foreground">Experience</span>
                <span className="text-primary">
                  {profile.xp} / {profile.xpToNextLevel} XP
                </span>
              </div>
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
              <p className="text-xs text-muted-foreground">Total Time</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-accent">
                {profile.skillRatings.overall}
              </p>
              <p className="text-xs text-muted-foreground">Skill Rating</p>
            </div>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="stats" className="space-y-6">
        <TabsList className="bg-card">
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="space-y-6">
          {/* Skill Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 bg-card/50">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Target className="w-5 h-5 text-primary" />
                Skill Breakdown
              </h3>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <RadarChart data={skillData}>
                  <PolarGrid stroke="#333" />
                  <PolarAngleAxis dataKey="skill" stroke="#666" fontSize={12} />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    stroke="#444"
                    fontSize={10}
                  />
                  <Radar
                    name="Skill"
                    dataKey="value"
                    stroke="var(--color-value)"
                    fill="var(--color-value)"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ChartContainer>
            </Card>

            {/* Best Scores */}
            <Card className="p-6 bg-card/50">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-400" />
                Best Scores
              </h3>
              <div className="space-y-4">
                {(Object.keys(MODE_INFO) as TrainingMode[]).map((mode) => {
                  const score = profile.bestScores[mode];
                  const modeInfo = MODE_INFO[mode];
                  return (
                    <div
                      key={mode}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-2 h-2 rounded-full bg-${modeInfo.color}`}
                        />
                        <span className="text-foreground">{modeInfo.name}</span>
                      </div>
                      <span className="font-mono font-bold text-foreground">
                        {score > 0 ? score.toLocaleString() : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Accuracy Trend */}
          {accuracyTrend.length > 0 && (
            <Card className="p-6 bg-card/50">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green" />
                Accuracy Trend
              </h3>
              <ChartContainer config={chartConfig} className="h-48 w-full">
                <AreaChart data={accuracyTrend}>
                  <XAxis
                    dataKey="session"
                    stroke="#666"
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#666"
                    fontSize={12}
                    tickLine={false}
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke="var(--color-accuracy)"
                    fill="var(--color-accuracy)"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ChartContainer>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {profile.history.length === 0 ? (
            <Card className="p-12 text-center bg-card/50">
              <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-foreground mb-2">
                No Training History
              </h3>
              <p className="text-muted-foreground">
                Complete your first training session to see your history here.
              </p>
            </Card>
          ) : (
            <>
              {/* Score Progress Chart */}
              {historyData.length > 0 && (
                <Card className="p-6 bg-card/50">
                  <h3 className="text-lg font-semibold text-foreground mb-4">
                    Score Progress
                  </h3>
                  <ChartContainer config={chartConfig} className="h-48 w-full">
                    <LineChart data={historyData}>
                      <XAxis
                        dataKey="session"
                        stroke="#666"
                        fontSize={12}
                        tickLine={false}
                      />
                      <YAxis stroke="#666" fontSize={12} tickLine={false} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="score"
                        stroke="var(--color-score)"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ChartContainer>
                </Card>
              )}

              {/* Session List */}
              <div className="space-y-3">
                {profile.history.slice(0, 20).map((session) => {
                  const modeInfo = MODE_INFO[session.mode];
                  const date = new Date(session.date);
                  return (
                    <Card
                      key={session.id}
                      className="p-4 bg-card/50 hover:bg-card/70 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-10 h-10 rounded-lg bg-${modeInfo.color}/20 flex items-center justify-center`}
                          >
                            <Target className={`w-5 h-5 text-${modeInfo.color}`} />
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">
                              {modeInfo.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {date.toLocaleDateString()} at{" "}
                              {date.toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <p className="font-bold text-foreground">
                              {session.stats.score.toLocaleString()}
                            </p>
                            <p className="text-xs text-muted-foreground">Score</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-primary">
                              {session.stats.accuracy.toFixed(1)}%
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Accuracy
                            </p>
                          </div>
                          <div className="text-right hidden sm:block">
                            <p className="font-bold text-accent">
                              {session.stats.avgReactionTime.toFixed(0)}ms
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Avg RT
                            </p>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AchievementCard
              title="First Blood"
              description="Complete your first training session"
              unlocked={profile.sessionsCompleted >= 1}
              icon={<Target className="w-6 h-6" />}
            />
            <AchievementCard
              title="Dedicated"
              description="Complete 10 training sessions"
              unlocked={profile.sessionsCompleted >= 10}
              icon={<Calendar className="w-6 h-6" />}
            />
            <AchievementCard
              title="Sharpshooter"
              description="Achieve 90% accuracy in a session"
              unlocked={profile.history.some((s) => s.stats.accuracy >= 90)}
              icon={<Target className="w-6 h-6" />}
            />
            <AchievementCard
              title="Speed Demon"
              description="Average reaction time under 200ms"
              unlocked={profile.history.some(
                (s) => s.stats.avgReactionTime < 200
              )}
              icon={<Clock className="w-6 h-6" />}
            />
            <AchievementCard
              title="On Fire"
              description="Achieve a 30 hit streak"
              unlocked={profile.history.some((s) => s.stats.maxStreak >= 30)}
              icon={<TrendingUp className="w-6 h-6" />}
            />
            <AchievementCard
              title="High Scorer"
              description="Score over 10,000 points in a session"
              unlocked={profile.history.some((s) => s.stats.score >= 10000)}
              icon={<Trophy className="w-6 h-6" />}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AchievementCard({
  title,
  description,
  unlocked,
  icon,
}: {
  title: string;
  description: string;
  unlocked: boolean;
  icon: React.ReactNode;
}) {
  return (
    <Card
      className={`p-4 transition-all ${
        unlocked
          ? "bg-gradient-to-br from-primary/20 to-accent/10 border-primary/30"
          : "bg-card/30 border-border/30 opacity-50"
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
            unlocked ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
          }`}
        >
          {icon}
        </div>
        <div>
          <h4 className="font-semibold text-foreground">{title}</h4>
          <p className="text-sm text-muted-foreground">{description}</p>
          {unlocked && (
            <p className="text-xs text-primary mt-1">Unlocked</p>
          )}
        </div>
      </div>
    </Card>
  );
}
