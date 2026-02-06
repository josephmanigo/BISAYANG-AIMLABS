'use client'

import { cn } from '@/lib/utils'
import type { Team } from '@/lib/match-types'
import { Progress } from '@/components/ui/progress'
import { Crosshair, Shield, Zap, DollarSign } from 'lucide-react'

interface TacticalHUDProps {
  teams: { red: Team; blue: Team }
}

function MiniMap() {
  return (
    <div className="relative aspect-square w-full rounded-lg border border-border bg-secondary/30 overflow-hidden">
      {/* Grid lines */}
      <div className="absolute inset-0 grid grid-cols-4 grid-rows-4">
        {Array.from({ length: 16 }).map((_, i) => (
          <div key={i} className="border border-border/30" />
        ))}
      </div>
      
      {/* Map elements */}
      <div className="absolute inset-4">
        {/* Site A */}
        <div className="absolute top-4 left-4 h-8 w-12 rounded border border-neon-cyan/50 bg-neon-cyan/10 flex items-center justify-center">
          <span className="text-[10px] font-bold text-neon-cyan">A</span>
        </div>
        
        {/* Site B */}
        <div className="absolute bottom-4 right-4 h-8 w-12 rounded border border-neon-cyan/50 bg-neon-cyan/10 flex items-center justify-center">
          <span className="text-[10px] font-bold text-neon-cyan">B</span>
        </div>
        
        {/* Mid */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-8 rounded border border-border bg-muted/50 flex items-center justify-center">
          <span className="text-[8px] text-muted-foreground">MID</span>
        </div>
        
        {/* Player dots - Red team */}
        {[
          { x: '20%', y: '30%' },
          { x: '25%', y: '45%' },
          { x: '40%', y: '55%' },
          { x: '15%', y: '70%' },
          { x: '35%', y: '25%' },
        ].map((pos, i) => (
          <div
            key={`red-${i}`}
            className="absolute h-2 w-2 rounded-full bg-team-red shadow-[0_0_6px_rgba(239,68,68,0.6)]"
            style={{ left: pos.x, top: pos.y }}
          />
        ))}
        
        {/* Player dots - Blue team */}
        {[
          { x: '75%', y: '25%' },
          { x: '80%', y: '40%' },
          { x: '65%', y: '60%' },
          { x: '85%', y: '75%' },
          { x: '70%', y: '45%' },
        ].map((pos, i) => (
          <div
            key={`blue-${i}`}
            className="absolute h-2 w-2 rounded-full bg-team-blue shadow-[0_0_6px_rgba(59,130,246,0.6)]"
            style={{ left: pos.x, top: pos.y }}
          />
        ))}
      </div>
      
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent pointer-events-none" />
    </div>
  )
}

function EconomyBar({ team, color }: { team: Team; color: 'red' | 'blue' }) {
  const totalEconomy = team.players.reduce((sum, p) => sum + p.economy, 0)
  const avgEconomy = Math.round(totalEconomy / team.players.length)
  const maxEconomy = 9000
  
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DollarSign className={cn("h-4 w-4", color === 'red' ? "text-team-red" : "text-team-blue")} />
          <span className="text-xs font-medium text-foreground">{team.name}</span>
        </div>
        <span className="text-sm font-mono text-foreground">${totalEconomy.toLocaleString()}</span>
      </div>
      <Progress 
        value={(avgEconomy / maxEconomy) * 100} 
        className={cn("h-2 bg-secondary", color === 'red' ? "[&>div]:bg-team-red" : "[&>div]:bg-team-blue")}
      />
      <p className="text-xs text-muted-foreground">Avg: ${avgEconomy.toLocaleString()}</p>
    </div>
  )
}

function AbilityCooldowns({ team, color }: { team: Team; color: 'red' | 'blue' }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Zap className={cn("h-4 w-4", color === 'red' ? "text-team-red" : "text-team-blue")} />
        <span className="text-xs font-medium text-foreground">Ultimate Status</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {team.players.map((player) => (
          <div key={player.id} className="text-center">
            <div className={cn(
              "relative mx-auto mb-1 h-8 w-8 rounded flex items-center justify-center",
              player.ultimateCharge >= 100 
                ? "bg-neon-cyan/20 border border-neon-cyan" 
                : "bg-secondary border border-border"
            )}>
              {player.ultimateCharge >= 100 ? (
                <Zap className="h-4 w-4 text-neon-cyan" />
              ) : (
                <span className="text-[10px] font-mono text-muted-foreground">
                  {player.ultimateCharge}%
                </span>
              )}
            </div>
            <p className="text-[10px] text-muted-foreground truncate">{player.name.slice(0, 4)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TacticalHUD({ teams }: TacticalHUDProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Mini Map */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Crosshair className="h-4 w-4 text-neon-cyan" />
          <h3 className="text-sm font-semibold text-foreground">Tactical Map</h3>
        </div>
        <MiniMap />
      </div>

      {/* Economy */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-neon-cyan" />
          <h3 className="text-sm font-semibold text-foreground">Team Economy</h3>
        </div>
        <div className="space-y-4">
          <EconomyBar team={teams.red} color="red" />
          <EconomyBar team={teams.blue} color="blue" />
        </div>
      </div>

      {/* Ultimate Status */}
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center gap-2">
          <Zap className="h-4 w-4 text-neon-cyan" />
          <h3 className="text-sm font-semibold text-foreground">Ultimate Charges</h3>
        </div>
        <div className="space-y-4">
          <AbilityCooldowns team={teams.red} color="red" />
          <div className="border-t border-border pt-4">
            <AbilityCooldowns team={teams.blue} color="blue" />
          </div>
        </div>
      </div>
    </div>
  )
}
