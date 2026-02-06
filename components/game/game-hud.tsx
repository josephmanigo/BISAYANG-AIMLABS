"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useGameStore, WEAPONS } from "@/lib/game-store"
import { cn } from "@/lib/utils"
import { Heart, Shield, Crosshair, Clock, Users, Target, Skull } from "lucide-react"

interface GameHUDProps {
  onAbilityUse: (abilityId: string) => void
  onWeaponSwitch: (weaponId: string) => void
  onReload: () => void
  killFeed: Array<{ killer: string; victim: string; weapon: string; isHeadshot: boolean; timestamp: number }>
}

export function GameHUD({ onAbilityUse, onWeaponSwitch, onReload, killFeed }: GameHUDProps) {
  const { player, enemies, gameState } = useGameStore()
  const [showWeaponWheel, setShowWeaponWheel] = useState(false)

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!player) return

      // Ability keys
      const abilityKeys: Record<string, number> = { KeyC: 0, KeyQ: 1, KeyE: 2, KeyX: 3 }
      if (abilityKeys[e.code] !== undefined) {
        const ability = player.agent.abilities[abilityKeys[e.code]]
        if (ability && (ability.currentCharges || 0) > 0) {
          onAbilityUse(ability.id)
        }
      }

      // Reload
      if (e.code === "KeyR") {
        onReload()
      }

      // Weapon wheel
      if (e.code === "KeyB") {
        setShowWeaponWheel(true)
      }

      // Quick weapon switch
      if (e.code === "Digit1") onWeaponSwitch("vandal")
      if (e.code === "Digit2") onWeaponSwitch("ghost")
      if (e.code === "Digit3") onWeaponSwitch("knife")
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "KeyB") {
        setShowWeaponWheel(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("keyup", handleKeyUp)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("keyup", handleKeyUp)
    }
  }, [player, onAbilityUse, onWeaponSwitch, onReload])

  if (!player) return null

  const aliveEnemies = enemies.filter((e) => e.isAlive).length
  const totalEnemies = enemies.length

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Top Bar - Match Info */}
      <div className="absolute top-0 left-0 right-0 flex justify-center p-4">
        <div className="flex items-center gap-8 bg-secondary/80 backdrop-blur-sm px-6 py-3 rounded-lg border border-border">
          {/* Attacker Score */}
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-primary">{gameState.attackerScore}</span>
            <span className="text-xs text-muted-foreground uppercase">ATK</span>
          </div>

          {/* Round Info */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span className="font-mono">{Math.floor(gameState.timeRemaining / 60)}:{(gameState.timeRemaining % 60).toString().padStart(2, "0")}</span>
            </div>
            <span className="text-xs text-muted-foreground">Round {gameState.round}</span>
          </div>

          {/* Defender Score */}
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground uppercase">DEF</span>
            <span className="text-2xl font-bold text-accent">{gameState.defenderScore}</span>
          </div>
        </div>
      </div>

      {/* Kill Feed - Top Right */}
      <div className="absolute top-20 right-4 flex flex-col gap-1 max-w-xs">
        <AnimatePresence>
          {killFeed.slice(-5).map((kill, i) => (
            <motion.div
              key={kill.timestamp}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              className="flex items-center gap-2 bg-secondary/80 backdrop-blur-sm px-3 py-1.5 rounded text-sm"
            >
              <span className="text-primary font-medium">{kill.killer}</span>
              <div className="flex items-center gap-1">
                {kill.isHeadshot && <Target className="w-3 h-3 text-yellow-400" />}
                <Skull className="w-3 h-3 text-muted-foreground" />
              </div>
              <span className="text-foreground">{kill.victim}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative w-6 h-6">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-white/80" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-white/80" />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-white/80" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-0.5 bg-white/80" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-primary/50" />
        </div>
      </div>

      {/* Enemy Counter - Left Side */}
      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center gap-2 bg-secondary/60 backdrop-blur-sm px-3 py-2 rounded-lg">
        <Users className="w-5 h-5 text-primary" />
        <span className="text-xl font-bold text-foreground">{aliveEnemies}</span>
        <span className="text-xs text-muted-foreground">/{totalEnemies}</span>
      </div>

      {/* Bottom Left - Health & Armor */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2">
        {/* Health */}
        <div className="flex items-center gap-3 bg-secondary/80 backdrop-blur-sm px-4 py-2 rounded-lg">
          <Heart className="w-5 h-5 text-primary" />
          <div className="flex flex-col">
            <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                initial={false}
                animate={{ width: `${player.health}%` }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            </div>
            <span className="text-xs font-mono text-foreground mt-1">{player.health} HP</span>
          </div>
        </div>

        {/* Armor */}
        <div className="flex items-center gap-3 bg-secondary/80 backdrop-blur-sm px-4 py-2 rounded-lg">
          <Shield className="w-5 h-5 text-accent" />
          <div className="flex flex-col">
            <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                initial={false}
                animate={{ width: `${player.armor}%` }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            </div>
            <span className="text-xs font-mono text-foreground mt-1">{player.armor} ARMOR</span>
          </div>
        </div>
      </div>

      {/* Bottom Center - Abilities */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {player.agent.abilities.map((ability) => (
          <div
            key={ability.id}
            className={cn(
              "relative flex flex-col items-center gap-1 bg-secondary/80 backdrop-blur-sm px-3 py-2 rounded-lg border transition-all",
              (ability.currentCharges || 0) > 0
                ? "border-primary/50 hover:border-primary"
                : "border-border opacity-50"
            )}
          >
            {/* Ability Icon Placeholder */}
            <div
              className="w-10 h-10 rounded flex items-center justify-center text-lg font-bold"
              style={{ backgroundColor: player.agent.color + "40", color: player.agent.color }}
            >
              {ability.name[0]}
            </div>

            {/* Key Binding */}
            <span className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">{ability.key}</span>

            {/* Charges */}
            {ability.charges > 1 && (
              <div className="absolute -top-1 -right-1 flex gap-0.5">
                {Array.from({ length: ability.charges }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "w-2 h-2 rounded-full",
                      i < (ability.currentCharges || 0) ? "bg-primary" : "bg-muted"
                    )}
                  />
                ))}
              </div>
            )}

            {/* Ultimate points for ultimate ability */}
            {ability.type === "ultimate" && (
              <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <span className="text-xs font-bold text-primary-foreground">!</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom Right - Weapon & Ammo */}
      <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2">
        <div className="flex items-center gap-4 bg-secondary/80 backdrop-blur-sm px-4 py-3 rounded-lg">
          {/* Ammo */}
          <div className="flex flex-col items-end">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold font-mono text-foreground">
                {player.weapon.currentAmmo}
              </span>
              <span className="text-lg text-muted-foreground">
                / {player.weapon.magazineSize}
              </span>
            </div>
            <span className="text-xs text-muted-foreground uppercase">
              {player.weapon.name}
            </span>
          </div>

          {/* Weapon Icon */}
          <div className="w-16 h-8 flex items-center justify-center">
            <Crosshair className="w-8 h-8 text-primary" />
          </div>
        </div>

        {/* Weapon Quick Switch */}
        <div className="flex gap-1">
          {["1", "2", "3"].map((key) => (
            <div key={key} className="w-6 h-6 flex items-center justify-center bg-muted/50 rounded text-xs font-mono">
              {key}
            </div>
          ))}
        </div>
      </div>

      {/* Weapon Wheel */}
      <AnimatePresence>
        {showWeaponWheel && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
          >
            <div className="relative w-64 h-64">
              {WEAPONS.slice(0, 6).map((weapon, i) => {
                const angle = (i / 6) * Math.PI * 2 - Math.PI / 2
                const x = Math.cos(angle) * 90
                const y = Math.sin(angle) * 90
                return (
                  <button
                    key={weapon.id}
                    onClick={() => onWeaponSwitch(weapon.id)}
                    className="absolute w-20 h-20 -translate-x-1/2 -translate-y-1/2 bg-secondary/90 backdrop-blur-sm rounded-lg border border-border hover:border-primary transition-all flex flex-col items-center justify-center gap-1"
                    style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
                  >
                    <span className="text-sm font-medium text-foreground">{weapon.name}</span>
                    <span className="text-xs text-muted-foreground capitalize">{weapon.type}</span>
                  </button>
                )
              })}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-primary/20 border border-primary flex items-center justify-center">
                <span className="text-xs text-primary font-medium">B</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls Help */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 translate-y-16 flex gap-4 text-xs text-muted-foreground">
        <span>WASD - Move</span>
        <span>SPACE - Jump</span>
        <span>SHIFT - Sprint</span>
        <span>R - Reload</span>
        <span>B - Weapons</span>
        <span>Click - Shoot</span>
      </div>
    </div>
  )
}
