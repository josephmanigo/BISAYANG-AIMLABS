'use client'

import { cn } from '@/lib/utils'
import type { MatchEvent } from '@/lib/match-types'
import { Crosshair, Target, Trophy, Flag, Zap } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'

interface EventFeedProps {
  events: MatchEvent[]
}

function getEventIcon(type: MatchEvent['type']) {
  switch (type) {
    case 'kill':
      return <Crosshair className="h-4 w-4" />
    case 'objective':
      return <Target className="h-4 w-4" />
    case 'clutch':
      return <Trophy className="h-4 w-4" />
    case 'round_start':
      return <Flag className="h-4 w-4" />
    case 'round_end':
      return <Flag className="h-4 w-4" />
    case 'ace':
      return <Zap className="h-4 w-4" />
    default:
      return <Crosshair className="h-4 w-4" />
  }
}

function formatTimestamp(timestamp: number) {
  const now = Date.now()
  const diff = Math.floor((now - timestamp) / 1000)
  
  if (diff < 5) return 'Just now'
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  return `${Math.floor(diff / 3600)}h ago`
}

export function EventFeed({ events }: EventFeedProps) {
  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border p-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <span className="absolute inline-flex h-2 w-2 animate-ping rounded-full bg-neon-cyan opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-cyan" />
          </div>
          <h3 className="font-semibold text-foreground">Live Event Feed</h3>
        </div>
      </div>
      
      <ScrollArea className="h-[400px]">
        <div className="p-4 space-y-2">
          {events.map((event, index) => (
            <div
              key={event.id}
              className={cn(
                "flex items-start gap-3 rounded-md border p-3 transition-all",
                event.highlight 
                  ? "border-neon-cyan/50 bg-neon-cyan/10 animate-pulse" 
                  : "border-border bg-secondary/30",
                index === 0 && "ring-1 ring-neon-red/50"
              )}
            >
              <div className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded",
                event.team === 'red' 
                  ? "bg-team-red/20 text-team-red" 
                  : event.team === 'blue'
                    ? "bg-team-blue/20 text-team-blue"
                    : "bg-muted text-muted-foreground"
              )}>
                {getEventIcon(event.type)}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={cn(
                  "text-sm font-medium",
                  event.highlight ? "text-neon-cyan" : "text-foreground"
                )}>
                  {event.description}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTimestamp(event.timestamp)}
                </p>
              </div>
              
              {event.highlight && (
                <span className="shrink-0 rounded-full bg-neon-cyan/20 px-2 py-0.5 text-xs font-semibold text-neon-cyan">
                  HIGHLIGHT
                </span>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}
