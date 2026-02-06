'use client'

import { cn } from '@/lib/utils'
import type { MatchState } from '@/lib/match-types'

interface LiveScoreboardProps {
  matchState: MatchState
}

export function LiveScoreboard({ matchState }: LiveScoreboardProps) {
  const { teams, currentRound, maxRounds, timeRemaining, status, phase } = matchState

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-border bg-card p-4">
      {/* Live indicator */}
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-red opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-neon-red" />
        </span>
        <span className="text-xs font-bold uppercase tracking-wider text-neon-red">
          {status === 'live' ? 'LIVE' : status.toUpperCase()}
        </span>
      </div>

      {/* Round info */}
      <div className="mb-6 text-center">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">
          Round {currentRound} / {maxRounds}
        </p>
        <p className="mt-1 text-xs uppercase tracking-wider text-neon-cyan">
          {phase === 'buy' ? 'BUY PHASE' : phase === 'combat' ? 'IN PROGRESS' : 'POST ROUND'}
        </p>
      </div>

      {/* Scoreboard */}
      <div className="flex items-center justify-between gap-4">
        {/* Team Red */}
        <div className="flex flex-1 items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-team-red/20 border border-team-red/50">
            <span className="text-xl font-black text-team-red">{teams.red.logo}</span>
          </div>
          <div className="text-left">
            <p className="text-lg font-bold text-foreground">{teams.red.name}</p>
            <p className="text-xs text-muted-foreground">
              {teams.red.players.filter(p => p.isAlive).length} alive
            </p>
          </div>
        </div>

        {/* Score */}
        <div className="flex items-center gap-4">
          <span className={cn(
            "text-5xl font-black tabular-nums",
            teams.red.score > teams.blue.score ? "text-team-red" : "text-foreground/60"
          )}>
            {teams.red.score}
          </span>
          <div className="flex flex-col items-center">
            <span className="text-2xl font-mono text-neon-cyan">{formatTime(timeRemaining)}</span>
            <span className="text-xs text-muted-foreground">-</span>
          </div>
          <span className={cn(
            "text-5xl font-black tabular-nums",
            teams.blue.score > teams.red.score ? "text-team-blue" : "text-foreground/60"
          )}>
            {teams.blue.score}
          </span>
        </div>

        {/* Team Blue */}
        <div className="flex flex-1 flex-row-reverse items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-team-blue/20 border border-team-blue/50">
            <span className="text-xl font-black text-team-blue">{teams.blue.logo}</span>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-foreground">{teams.blue.name}</p>
            <p className="text-xs text-muted-foreground">
              {teams.blue.players.filter(p => p.isAlive).length} alive
            </p>
          </div>
        </div>
      </div>

      {/* Team stats bar */}
      <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-4">
        <div className="text-center">
          <p className="text-2xl font-bold text-team-red">{teams.red.totalKills}</p>
          <p className="text-xs text-muted-foreground">Kills</p>
        </div>
        <div className="text-center">
          <p className="text-sm uppercase tracking-wider text-muted-foreground">vs</p>
        </div>
        <div className="text-center">
          <p className="text-2xl font-bold text-team-blue">{teams.blue.totalKills}</p>
          <p className="text-xs text-muted-foreground">Kills</p>
        </div>
      </div>
    </div>
  )
}
