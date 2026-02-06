'use client'

import { cn } from '@/lib/utils'
import type { Player } from '@/lib/match-types'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Crosshair, Target, Zap, DollarSign, Activity, Award } from 'lucide-react'

interface PlayerProfileProps {
  player: Player | null
  open: boolean
  onClose: () => void
}

export function PlayerProfile({ player, open, onClose }: PlayerProfileProps) {
  if (!player) return null

  const kda = player.deaths === 0 
    ? (player.kills + player.assists).toFixed(1) 
    : ((player.kills + player.assists) / player.deaths).toFixed(2)

  const hsPercent = player.kills > 0 ? Math.round((player.headshots / player.kills) * 100) : 0

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="border-border bg-card max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div className={cn(
              "flex h-12 w-12 items-center justify-center rounded-lg",
              player.team === 'red' ? "bg-team-red/20 border border-team-red" : "bg-team-blue/20 border border-team-blue"
            )}>
              <span className={cn(
                "text-lg font-bold",
                player.team === 'red' ? "text-team-red" : "text-team-blue"
              )}>
                {player.name.slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">{player.name}</p>
              <p className="text-sm text-muted-foreground">{player.agent}</p>
            </div>
            <Badge variant={player.isAlive ? "default" : "destructive"} className="ml-auto">
              {player.isAlive ? 'ALIVE' : 'ELIMINATED'}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* KDA Section */}
          <div className="grid grid-cols-4 gap-4 text-center">
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-2xl font-bold text-alive">{player.kills}</p>
              <p className="text-xs text-muted-foreground">Kills</p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-2xl font-bold text-eliminated">{player.deaths}</p>
              <p className="text-xs text-muted-foreground">Deaths</p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-2xl font-bold text-neon-cyan">{player.assists}</p>
              <p className="text-xs text-muted-foreground">Assists</p>
            </div>
            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-2xl font-bold text-foreground">{kda}</p>
              <p className="text-xs text-muted-foreground">KDA</p>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-red/10">
                <Target className="h-5 w-5 text-neon-red" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{player.damage.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Total Damage</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neon-cyan/10">
                <Crosshair className="h-5 w-5 text-neon-cyan" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">{player.headshots}</p>
                <p className="text-xs text-muted-foreground">Headshots ({hsPercent}%)</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-alive/10">
                <DollarSign className="h-5 w-5 text-alive" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">${player.economy.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Economy</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                <Activity className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">${player.loadoutValue.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">Loadout Value</p>
              </div>
            </div>
          </div>

          {/* Ultimate Charge */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className={cn("h-4 w-4", player.ultimateCharge >= 100 ? "text-neon-cyan" : "text-muted-foreground")} />
                <span className="text-sm font-medium text-foreground">Ultimate Charge</span>
              </div>
              <span className={cn(
                "font-mono text-sm",
                player.ultimateCharge >= 100 ? "text-neon-cyan" : "text-muted-foreground"
              )}>
                {player.ultimateCharge}%
              </span>
            </div>
            <Progress 
              value={player.ultimateCharge} 
              className={cn("h-3", player.ultimateCharge >= 100 && "[&>div]:bg-neon-cyan")}
            />
          </div>

          {/* Ability Charges */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">Ability Charges</span>
            </div>
            <div className="flex gap-2">
              {player.abilityCharges.map((charge, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded border font-mono text-sm",
                    charge > 0 
                      ? "border-neon-cyan/50 bg-neon-cyan/10 text-neon-cyan" 
                      : "border-border bg-secondary text-muted-foreground"
                  )}
                >
                  {charge}
                </div>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
