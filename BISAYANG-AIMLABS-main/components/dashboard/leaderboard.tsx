'use client'

import React from "react"

import { cn } from '@/lib/utils'
import type { Player, Team } from '@/lib/match-types'
import { Trophy, Target, Crosshair, Flame } from 'lucide-react'

interface LeaderboardProps {
  teams: { red: Team; blue: Team }
  onPlayerClick?: (player: Player) => void
}

type LeaderboardCategory = 'kills' | 'damage' | 'headshots' | 'kda'

function getLeaderboardData(teams: { red: Team; blue: Team }, category: LeaderboardCategory) {
  const allPlayers = [...teams.red.players, ...teams.blue.players]
  
  return allPlayers.sort((a, b) => {
    switch (category) {
      case 'kills':
        return b.kills - a.kills
      case 'damage':
        return b.damage - a.damage
      case 'headshots':
        return b.headshots - a.headshots
      case 'kda':
        const kdaA = a.deaths === 0 ? a.kills + a.assists : (a.kills + a.assists) / a.deaths
        const kdaB = b.deaths === 0 ? b.kills + b.assists : (b.kills + b.assists) / b.deaths
        return kdaB - kdaA
      default:
        return 0
    }
  }).slice(0, 5)
}

function LeaderboardCard({ 
  title, 
  icon: Icon, 
  players, 
  valueKey,
  formatValue,
  onPlayerClick 
}: { 
  title: string
  icon: React.ElementType
  players: Player[]
  valueKey: keyof Player | 'kda'
  formatValue?: (player: Player) => string
  onPlayerClick?: (player: Player) => void
}) {
  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-border bg-secondary/30 px-4 py-3">
        <Icon className="h-4 w-4 text-neon-cyan" />
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      </div>
      <div className="divide-y divide-border">
        {players.map((player, index) => {
          const value = formatValue 
            ? formatValue(player) 
            : String(player[valueKey as keyof Player])
          
          return (
            <div 
              key={player.id}
              className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-secondary/50 transition-colors"
              onClick={() => onPlayerClick?.(player)}
            >
              <span className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                index === 0 && "bg-neon-cyan/20 text-neon-cyan",
                index === 1 && "bg-foreground/20 text-foreground",
                index === 2 && "bg-neon-red/20 text-neon-red",
                index > 2 && "bg-muted text-muted-foreground"
              )}>
                {index + 1}
              </span>
              <div className={cn(
                "h-2 w-2 rounded-full",
                player.team === 'red' ? "bg-team-red" : "bg-team-blue"
              )} />
              <span className="flex-1 text-sm font-medium text-foreground truncate">
                {player.name}
              </span>
              <span className="font-mono text-sm text-muted-foreground">
                {value}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function Leaderboard({ teams, onPlayerClick }: LeaderboardProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Trophy className="h-5 w-5 text-neon-cyan" />
        <h2 className="text-lg font-bold text-foreground">Match Leaderboards</h2>
      </div>
      
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <LeaderboardCard
          title="Top Fraggers"
          icon={Crosshair}
          players={getLeaderboardData(teams, 'kills')}
          valueKey="kills"
          formatValue={(p) => `${p.kills} K`}
          onPlayerClick={onPlayerClick}
        />
        
        <LeaderboardCard
          title="Damage Dealers"
          icon={Flame}
          players={getLeaderboardData(teams, 'damage')}
          valueKey="damage"
          formatValue={(p) => `${p.damage.toLocaleString()}`}
          onPlayerClick={onPlayerClick}
        />
        
        <LeaderboardCard
          title="Headshot Kings"
          icon={Target}
          players={getLeaderboardData(teams, 'headshots')}
          valueKey="headshots"
          formatValue={(p) => `${p.headshots} HS`}
          onPlayerClick={onPlayerClick}
        />
        
        <LeaderboardCard
          title="Best KDA"
          icon={Trophy}
          players={getLeaderboardData(teams, 'kda')}
          valueKey="kda"
          formatValue={(p) => {
            const kda = p.deaths === 0 ? p.kills + p.assists : (p.kills + p.assists) / p.deaths
            return kda.toFixed(2)
          }}
          onPlayerClick={onPlayerClick}
        />
      </div>
    </div>
  )
}
