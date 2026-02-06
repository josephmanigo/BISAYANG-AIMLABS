"use client";

import React from "react"

import { useEffect, useRef, useState, useCallback } from "react";
import { Activity, Cpu, Gauge, Clock, Zap, TrendingUp, ChevronDown, ChevronUp } from "lucide-react";

interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  memoryUsed: number;
  memoryLimit: number;
  inputLatency: number;
  renderTime: number;
  targetCount: number;
  avgFrameTime: number;
}

interface PerformancePanelProps {
  targetCount: number;
  isPlaying: boolean;
  lastShotTime: number | null;
}

// Circular buffer for storing frame times
class FrameTimeBuffer {
  private buffer: number[] = [];
  private maxSize: number;
  private index = 0;

  constructor(size: number) {
    this.maxSize = size;
    this.buffer = new Array(size).fill(16.67);
  }

  push(value: number) {
    this.buffer[this.index] = value;
    this.index = (this.index + 1) % this.maxSize;
  }

  average(): number {
    return this.buffer.reduce((a, b) => a + b, 0) / this.buffer.length;
  }

  latest(): number {
    const lastIndex = (this.index - 1 + this.maxSize) % this.maxSize;
    return this.buffer[lastIndex];
  }
}

function MetricBar({ 
  value, 
  max, 
  color, 
  showValue = true 
}: { 
  value: number; 
  max: number; 
  color: string; 
  showValue?: boolean;
}) {
  const percentage = Math.min((value / max) * 100, 100);
  
  return (
    <div className="relative h-1.5 bg-muted rounded-full overflow-hidden">
      <div
        className="absolute inset-y-0 left-0 rounded-full transition-all duration-150"
        style={{ 
          width: `${percentage}%`,
          backgroundColor: color,
          boxShadow: `0 0 8px ${color}40`
        }}
      />
    </div>
  );
}

function MetricRow({
  icon: Icon,
  label,
  value,
  unit,
  barValue,
  barMax,
  barColor,
  trend,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  unit: string;
  barValue?: number;
  barMax?: number;
  barColor?: string;
  trend?: "up" | "down" | "stable";
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <Icon className="w-3 h-3" />
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="font-mono font-medium text-foreground">
            {value}
          </span>
          <span className="text-muted-foreground">{unit}</span>
          {trend && (
            <span className={`${
              trend === "up" ? "text-green" : 
              trend === "down" ? "text-red" : 
              "text-muted-foreground"
            }`}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"}
            </span>
          )}
        </div>
      </div>
      {barValue !== undefined && barMax !== undefined && barColor && (
        <MetricBar value={barValue} max={barMax} color={barColor} />
      )}
    </div>
  );
}

export function PerformancePanel({ targetCount, isPlaying, lastShotTime }: PerformancePanelProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    frameTime: 16.67,
    memoryUsed: 0,
    memoryLimit: 0,
    inputLatency: 0,
    renderTime: 0,
    targetCount: 0,
    avgFrameTime: 16.67,
  });
  const [isExpanded, setIsExpanded] = useState(true);
  const [fpsTrend, setFpsTrend] = useState<"up" | "down" | "stable">("stable");
  
  const frameTimeBuffer = useRef(new FrameTimeBuffer(60));
  const lastFrameTime = useRef(performance.now());
  const frameCountRef = useRef(0);
  const lastFpsUpdate = useRef(performance.now());
  const lastFps = useRef(60);
  const animationFrameId = useRef<number>();
  const lastShotTimeRef = useRef<number | null>(null);
  const inputLatencyRef = useRef(0);

  // Track input latency from shot to now
  useEffect(() => {
    if (lastShotTime && lastShotTime !== lastShotTimeRef.current) {
      inputLatencyRef.current = performance.now() - lastShotTime;
      lastShotTimeRef.current = lastShotTime;
    }
  }, [lastShotTime]);

  const updateMetrics = useCallback(() => {
    const now = performance.now();
    const deltaTime = now - lastFrameTime.current;
    lastFrameTime.current = now;
    
    frameTimeBuffer.current.push(deltaTime);
    frameCountRef.current++;

    // Update FPS every 500ms for stability
    if (now - lastFpsUpdate.current >= 500) {
      const avgFrameTime = frameTimeBuffer.current.average();
      const currentFps = Math.round(1000 / avgFrameTime);
      
      // Determine trend
      if (currentFps > lastFps.current + 2) {
        setFpsTrend("up");
      } else if (currentFps < lastFps.current - 2) {
        setFpsTrend("down");
      } else {
        setFpsTrend("stable");
      }
      lastFps.current = currentFps;

      // Get memory info if available
      let memoryUsed = 0;
      let memoryLimit = 0;
      // @ts-expect-error - memory is a non-standard property
      if (performance.memory) {
        // @ts-expect-error - memory is a non-standard property
        memoryUsed = Math.round(performance.memory.usedJSHeapSize / (1024 * 1024));
        // @ts-expect-error - memory is a non-standard property
        memoryLimit = Math.round(performance.memory.jsHeapSizeLimit / (1024 * 1024));
      }

      setMetrics({
        fps: currentFps,
        frameTime: Math.round(avgFrameTime * 100) / 100,
        memoryUsed,
        memoryLimit,
        inputLatency: Math.round(inputLatencyRef.current * 100) / 100,
        renderTime: Math.round(deltaTime * 100) / 100,
        targetCount,
        avgFrameTime: Math.round(avgFrameTime * 100) / 100,
      });

      frameCountRef.current = 0;
      lastFpsUpdate.current = now;
    }

    animationFrameId.current = requestAnimationFrame(updateMetrics);
  }, [targetCount]);

  useEffect(() => {
    if (isPlaying) {
      lastFrameTime.current = performance.now();
      lastFpsUpdate.current = performance.now();
      animationFrameId.current = requestAnimationFrame(updateMetrics);
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isPlaying, updateMetrics]);

  // FPS color based on performance
  const getFpsColor = (fps: number) => {
    if (fps >= 55) return "oklch(0.7 0.18 145)"; // green
    if (fps >= 30) return "oklch(0.85 0.18 90)"; // yellow
    return "oklch(0.6 0.22 25)"; // red
  };

  // Frame time color (lower is better)
  const getFrameTimeColor = (frameTime: number) => {
    if (frameTime <= 16.67) return "oklch(0.7 0.18 145)"; // green - 60fps
    if (frameTime <= 33.33) return "oklch(0.85 0.18 90)"; // yellow - 30fps
    return "oklch(0.6 0.22 25)"; // red
  };

  if (!isPlaying) return null;

  return (
    <div className="absolute top-4 right-4 w-56 bg-card/90 backdrop-blur-md border border-border rounded-lg overflow-hidden shadow-lg">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-3 py-2 bg-secondary/50 hover:bg-secondary/70 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Performance</span>
        </div>
        <div className="flex items-center gap-2">
          <span 
            className="text-xs font-mono font-bold"
            style={{ color: getFpsColor(metrics.fps) }}
          >
            {metrics.fps} FPS
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {/* Metrics */}
      {isExpanded && (
        <div className="p-3 space-y-3">
          {/* FPS */}
          <MetricRow
            icon={Gauge}
            label="Frame Rate"
            value={metrics.fps}
            unit="fps"
            barValue={metrics.fps}
            barMax={120}
            barColor={getFpsColor(metrics.fps)}
            trend={fpsTrend}
          />

          {/* Frame Time */}
          <MetricRow
            icon={Clock}
            label="Frame Time"
            value={metrics.frameTime.toFixed(1)}
            unit="ms"
            barValue={33.33 - Math.min(metrics.frameTime, 33.33)}
            barMax={33.33}
            barColor={getFrameTimeColor(metrics.frameTime)}
          />

          {/* Input Latency */}
          <MetricRow
            icon={Zap}
            label="Input Latency"
            value={metrics.inputLatency > 0 ? metrics.inputLatency.toFixed(1) : "-"}
            unit="ms"
            barValue={metrics.inputLatency > 0 ? Math.max(0, 100 - metrics.inputLatency) : 100}
            barMax={100}
            barColor="oklch(0.72 0.18 195)"
          />

          {/* Memory Usage */}
          {metrics.memoryLimit > 0 && (
            <MetricRow
              icon={Cpu}
              label="Memory"
              value={metrics.memoryUsed}
              unit={`/ ${metrics.memoryLimit} MB`}
              barValue={metrics.memoryUsed}
              barMax={metrics.memoryLimit}
              barColor="oklch(0.65 0.2 280)"
            />
          )}

          {/* Active Targets */}
          <MetricRow
            icon={TrendingUp}
            label="Active Targets"
            value={metrics.targetCount}
            unit="objects"
          />

          {/* Performance Summary */}
          <div className="pt-2 border-t border-border">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Status</span>
              <span 
                className="font-medium"
                style={{ color: getFpsColor(metrics.fps) }}
              >
                {metrics.fps >= 55 ? "Optimal" : metrics.fps >= 30 ? "Acceptable" : "Low"}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
