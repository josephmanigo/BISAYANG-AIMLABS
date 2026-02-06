'use client'

import { cn } from '@/lib/utils'
import type { Player, Team } from '@/lib/match-types'
import { Progress } from '@/components/ui/progress'

interface PlayerLiveStatsProps {
  teams: { red: Team; blue: Team }
  onPlayerClick?: (player: Player) => void
}

function PlayerRow({ player, onPlayerClick }: { player: Player; onPlayerClick?: (player: Player) => void }) {
  const kda = player.deaths === 0 ? player.kills + player.assists : ((player.kills + player.assists) / player.deaths).toFixed(1)
  
  return (
    <div 
      className={cn(
        "group flex items-center gap-3 rounded-md border p-3 transition-all cursor-pointer hover:bg-secondary/50",
        player.isAlive 
          ? "border-border bg-card" 
          : "border-eliminated/30 bg-eliminated/10 opacity-60",
        player.team === 'red' ? "hover:border-team-red/50" : "hover:border-team-blue/50"
      )}
      onClick={() => onPlayerClick?.(player)}
    >
      {/* Status indicator */}
      <div className={cn(
        "h-2 w-2 rounded-full",
        player.isAlive ? "bg-alive" : "bg-eliminated"
      )} />
      
      {/* Agent & Name */}
      <div className="min-w-[120px]">
        <p className="font-semibold text-foreground">{player.name}</p>
        <p className="text-xs text-muted-foreground">{player.agent}</p>
      </div>
      
      {/* KDA */}
      <div className="flex items-center gap-1 font-mono text-sm">
        <span className="text-alive">{player.kills}</span>
        <span className="text-muted-foreground">/</span>
        <span className="text-eliminated">{player.deaths}</span>
        <span className="text-muted-foreground">/</span>
        <span className="text-neon-cyan">{player.assists}</span>
      </div>
      
      {/* Stats */}
      <div className="ml-auto flex items-center gap-4 text-xs">
        <div className="text-center">
          <p className="font-mono text-foreground">{player.damage}</p>
          <p className="text-muted-foreground">DMG</p>
        </div>
        <div className="text-center">
          <p className="font-mono text-foreground">{player.headshots}</p>
          <p className="text-muted-foreground">HS</p>
        </div>
        <div className="text-center">
          <p className="font-mono text-foreground">${player.economy}</p>
          <p className="text-muted-foreground">ECO</p>
        </div>
      </div>
      
      {/* Ultimate charge */}
      <div className="w-16">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">ULT</span>
          <span className={cn(
            "font-mono",
            player.ultimateCharge >= 100 ? "text-neon-cyan" : "text-muted-foreground"
          )}>
            {player.ultimateCharge}%
          </span>
        </div>
        <Progress 
          value={player.ultimateCharge} 
          className="h-1.5 bg-secondary"
        />
      </div>
    </div>
  )
}

export function PlayerLiveStats({ teams, onPlayerClick }: PlayerLiveStatsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Red Team */}
      <div className="rounded-lg border border-team-red/30 bg-card p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-team-red/20">
            <span className="font-bold text-team-red">{teams.red.logo}</span>
          </div>
          <div>
            <p className="font-bold text-foreground">{teams.red.name}</p>
            <p className="text-xs text-muted-foreground">
              K: {teams.red.totalKills} | D: {teams.red.totalDeaths} | OBJ: {teams.red.objectivesCompleted}
            </p>
          </div>
        </div>
        <div className="space-y-2">
          {teams.red.players.map(player => (
            <PlayerRow key={player.id} player={player} onPlayerClick={onPlayerClick} />
          ))}
        </div>
      </div>

      {/* Blue Team */}
      <div className="rounded-lg border border-team-blue/30 bg-card p-4">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-team-blue/20">
            <span className="font-bold text-team-blue">{teams.blue.logo}</span>
          </div>
          <div>
            <p className="font-bold text-foreground">{teams.blue.name}</p>
            <p className="text-xs text-muted-foreground">
              K: {teams.blue.totalKills} | D: {teams.blue.totalDeaths} | OBJ: {teams.blue.objectivesCompleted}
            </p>
          </div>
        </div>
        <div className="space-y-2">
          {teams.blue.players.map(player => (
            <PlayerRow key={player.id} player={player} onPlayerClick={onPlayerClick} />
          ))}
        </div>
      </div>
    </div>
  )
}
