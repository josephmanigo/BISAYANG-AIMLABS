"use client";

import { useAimStore } from "@/lib/aim-store";
import {
  DIFFICULTY_SETTINGS,
  MODE_INFO,
  type Difficulty,
} from "@/lib/aim-types";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  ArrowLeft,
  Play,
  Volume2,
  VolumeX,
  Timer,
  Target,
  Zap,
} from "lucide-react";

const difficulties: Difficulty[] = ["easy", "medium", "hard", "extreme"];

const difficultyColors: Record<Difficulty, string> = {
  easy: "border-green-500/50 bg-green-500/10 text-green-400",
  medium: "border-yellow-500/50 bg-yellow-500/10 text-yellow-400",
  hard: "border-orange-500/50 bg-orange-500/10 text-orange-400",
  extreme: "border-red-500/50 bg-red-500/10 text-red-400",
};

const crosshairStyles = [
  { id: "dot", name: "Dot" },
  { id: "cross", name: "Cross" },
  { id: "circle", name: "Circle" },
  { id: "dynamic", name: "Dynamic" },
] as const;

export function TrainingSettings() {
  const { settings, updateSettings, setGameState, setCountdown, startGame } =
    useAimStore();

  const currentMode = MODE_INFO[settings.mode];

  const handleStartGame = () => {
    // Apply difficulty settings
    const diffSettings = DIFFICULTY_SETTINGS[settings.difficulty];
    updateSettings({
      targetSize: diffSettings.targetSize,
      targetSpeed: diffSettings.targetSpeed,
      spawnRate: diffSettings.spawnRate,
    });

    // Start countdown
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

  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      {/* Header */}
      <header className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setGameState("menu")}
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{currentMode.name}</h1>
          <p className="text-sm text-muted-foreground">{currentMode.description}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Difficulty Selection */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Difficulty
          </h2>

          <div className="grid grid-cols-2 gap-3">
            {difficulties.map((diff) => {
              const isSelected = settings.difficulty === diff;
              const diffInfo = DIFFICULTY_SETTINGS[diff];

              return (
                <Card
                  key={diff}
                  onClick={() => updateSettings({ difficulty: diff })}
                  className={`p-4 cursor-pointer transition-all border-2 ${
                    isSelected
                      ? difficultyColors[diff]
                      : "border-border/50 hover:border-border"
                  }`}
                >
                  <h3 className="font-semibold capitalize mb-2">{diff}</h3>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>Target Size: {(diffInfo.targetSize * 100).toFixed(0)}%</p>
                    <p>Speed: {diffInfo.targetSpeed}x</p>
                    <p>Lifetime: {diffInfo.lifetime}ms</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Duration */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Timer className="w-5 h-5 text-primary" />
            Duration
          </h2>

          <Card className="p-6 bg-card/50">
            <div className="text-center mb-6">
              <span className="text-5xl font-bold text-foreground">
                {settings.duration}
              </span>
              <span className="text-2xl text-muted-foreground ml-2">seconds</span>
            </div>

            <Slider
              value={[settings.duration]}
              onValueChange={([value]) => updateSettings({ duration: value })}
              min={15}
              max={180}
              step={15}
              className="mb-4"
            />

            <div className="flex justify-between text-xs text-muted-foreground">
              <span>15s</span>
              <span>60s</span>
              <span>120s</span>
              <span>180s</span>
            </div>
          </Card>
        </section>

        {/* Crosshair Settings */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Crosshair
          </h2>

          <Card className="p-6 bg-card/50 space-y-6">
            {/* Style */}
            <div>
              <Label className="text-sm text-muted-foreground mb-3 block">
                Style
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {crosshairStyles.map((style) => (
                  <Button
                    key={style.id}
                    variant={
                      settings.crosshairStyle === style.id
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() =>
                      updateSettings({
                        crosshairStyle: style.id as typeof settings.crosshairStyle,
                      })
                    }
                    className="text-xs"
                  >
                    {style.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <Label className="text-sm text-muted-foreground mb-3 block">
                Color
              </Label>
              <div className="flex gap-2">
                {["#00ffff", "#ff6b35", "#00ff88", "#ff4444", "#ffff00", "#ffffff"].map(
                  (color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => updateSettings({ crosshairColor: color })}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        settings.crosshairColor === color
                          ? "border-foreground scale-110"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: color }}
                    />
                  )
                )}
              </div>
            </div>

            {/* Size */}
            <div>
              <Label className="text-sm text-muted-foreground mb-3 block">
                Size: {settings.crosshairSize}px
              </Label>
              <Slider
                value={[settings.crosshairSize]}
                onValueChange={([value]) =>
                  updateSettings({ crosshairSize: value })
                }
                min={2}
                max={12}
                step={1}
              />
            </div>

            {/* Preview */}
            <div className="flex items-center justify-center h-24 bg-muted/30 rounded-lg">
              <CrosshairPreview
                style={settings.crosshairStyle}
                color={settings.crosshairColor}
                size={settings.crosshairSize}
              />
            </div>
          </Card>
        </section>

        {/* Sensitivity Settings */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Mouse Sensitivity
          </h2>

          <Card className="p-6 bg-card/50 space-y-4">
            <div>
              <Label className="text-sm text-muted-foreground mb-3 block">
                Sensitivity: {settings.sensitivity?.toFixed(1) || "5.0"}
              </Label>
              <Slider
                value={[settings.sensitivity || 5]}
                onValueChange={([value]) =>
                  updateSettings({ sensitivity: value })
                }
                min={1}
                max={20}
                step={0.5}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>Slow</span>
                <span>Fast</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Adjust how fast your view moves when moving your mouse. Higher = faster rotation.
            </p>
          </Card>
        </section>

        {/* Sound Settings */}
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-primary" />
            ) : (
              <VolumeX className="w-5 h-5 text-muted-foreground" />
            )}
            Audio
          </h2>

          <Card className="p-6 bg-card/50">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">Sound Effects</p>
                <p className="text-sm text-muted-foreground">
                  Play sounds on hits and misses
                </p>
              </div>
              <Switch
                checked={settings.soundEnabled}
                onCheckedChange={(checked) =>
                  updateSettings({ soundEnabled: checked })
                }
              />
            </div>
          </Card>
        </section>
      </div>

      {/* Start Button */}
      <div className="mt-8 flex justify-center">
        <Button
          onClick={handleStartGame}
          size="lg"
          className="h-16 px-12 text-xl gap-3 bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Play className="w-6 h-6" />
          Start Training
        </Button>
      </div>
    </div>
  );
}

function CrosshairPreview({
  style,
  color,
  size,
}: {
  style: string;
  color: string;
  size: number;
}) {
  const baseSize = size * 2;

  if (style === "dot") {
    return (
      <div
        className="rounded-full"
        style={{ width: baseSize, height: baseSize, backgroundColor: color }}
      />
    );
  }

  if (style === "circle") {
    return (
      <div
        className="rounded-full border-2"
        style={{
          width: baseSize * 3,
          height: baseSize * 3,
          borderColor: color,
        }}
      />
    );
  }

  if (style === "cross" || style === "dynamic") {
    const length = baseSize * 4;
    const thickness = Math.max(2, size / 2);
    const gap = style === "dynamic" ? baseSize : 0;

    return (
      <div className="relative" style={{ width: length, height: length }}>
        {/* Horizontal lines */}
        <div
          className="absolute top-1/2 left-0 -translate-y-1/2"
          style={{
            width: (length - gap) / 2,
            height: thickness,
            backgroundColor: color,
          }}
        />
        <div
          className="absolute top-1/2 right-0 -translate-y-1/2"
          style={{
            width: (length - gap) / 2,
            height: thickness,
            backgroundColor: color,
          }}
        />
        {/* Vertical lines */}
        <div
          className="absolute left-1/2 top-0 -translate-x-1/2"
          style={{
            width: thickness,
            height: (length - gap) / 2,
            backgroundColor: color,
          }}
        />
        <div
          className="absolute left-1/2 bottom-0 -translate-x-1/2"
          style={{
            width: thickness,
            height: (length - gap) / 2,
            backgroundColor: color,
          }}
        />
        {/* Center dot for dynamic */}
        {style === "dynamic" && (
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: thickness * 2,
              height: thickness * 2,
              backgroundColor: color,
            }}
          />
        )}
      </div>
    );
  }

  return null;
}
