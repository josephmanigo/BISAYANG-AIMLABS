"use client"

import React from "react"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AGENTS, useGameStore } from "@/lib/game-store"
import type { Agent, AgentRole } from "@/lib/game-types"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Shield, Crosshair, Eye, Zap } from "lucide-react"

const roleIcons: Record<AgentRole, React.ReactNode> = {
  duelist: <Crosshair className="w-4 h-4" />,
  controller: <Eye className="w-4 h-4" />,
  sentinel: <Shield className="w-4 h-4" />,
  initiator: <Zap className="w-4 h-4" />,
}

const roleColors: Record<AgentRole, string> = {
  duelist: "text-red-400",
  controller: "text-purple-400",
  sentinel: "text-green-400",
  initiator: "text-blue-400",
}

export function AgentSelect() {
  const { selectedAgent, setSelectedAgent, startGame } = useGameStore()
  const [hoveredAgent, setHoveredAgent] = useState<Agent | null>(null)

  const displayAgent = hoveredAgent || selectedAgent

  return (
    <div className="fixed inset-0 bg-background flex">
      {/* Left Panel - Agent Grid */}
      <div className="w-1/2 p-8 flex flex-col">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            SELECT YOUR <span className="text-primary">AGENT</span>
          </h1>
          <p className="text-muted-foreground mt-2">Choose your agent wisely. Each brings unique abilities to the battlefield.</p>
        </div>

        {/* Role Filter */}
        <div className="flex gap-4 mb-6">
          {(["duelist", "controller", "sentinel", "initiator"] as AgentRole[]).map((role) => (
            <div key={role} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary/50", roleColors[role])}>
              {roleIcons[role]}
              <span className="text-sm capitalize">{role}</span>
            </div>
          ))}
        </div>

        {/* Agent Grid */}
        <div className="grid grid-cols-3 gap-4 flex-1">
          {AGENTS.map((agent) => (
            <motion.button
              key={agent.id}
              onClick={() => setSelectedAgent(agent)}
              onMouseEnter={() => setHoveredAgent(agent)}
              onMouseLeave={() => setHoveredAgent(null)}
              className={cn(
                "relative aspect-square rounded-lg overflow-hidden border-2 transition-all duration-200",
                selectedAgent?.id === agent.id
                  ? "border-primary shadow-lg shadow-primary/20"
                  : "border-border hover:border-primary/50"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Agent Color Background */}
              <div
                className="absolute inset-0 opacity-30"
                style={{ backgroundColor: agent.color }}
              />
              
              {/* Grid Pattern Overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]" />
              
              {/* Agent Info */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                <div
                  className="w-16 h-16 rounded-full mb-3 flex items-center justify-center text-2xl font-bold"
                  style={{ backgroundColor: agent.color }}
                >
                  {agent.name[0]}
                </div>
                <h3 className="text-lg font-bold text-foreground">{agent.name}</h3>
                <div className={cn("flex items-center gap-1 mt-1", roleColors[agent.role])}>
                  {roleIcons[agent.role]}
                  <span className="text-xs capitalize">{agent.role}</span>
                </div>
              </div>

              {/* Selected Indicator */}
              {selectedAgent?.id === agent.id && (
                <motion.div
                  className="absolute top-2 right-2 w-3 h-3 rounded-full bg-primary"
                  layoutId="selected-indicator"
                />
              )}
            </motion.button>
          ))}
        </div>

        {/* Start Button */}
        <div className="mt-8">
          <Button
            size="lg"
            className="w-full h-14 text-lg font-bold"
            disabled={!selectedAgent}
            onClick={startGame}
          >
            {selectedAgent ? `LOCK IN ${selectedAgent.name.toUpperCase()}` : "SELECT AN AGENT"}
          </Button>
        </div>
      </div>

      {/* Right Panel - Agent Details */}
      <div className="w-1/2 relative overflow-hidden">
        {/* Background Gradient */}
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{
            background: displayAgent
              ? `linear-gradient(135deg, ${displayAgent.color}20 0%, transparent 50%, ${displayAgent.color}10 100%)`
              : "transparent",
          }}
        />

        <AnimatePresence mode="wait">
          {displayAgent && (
            <motion.div
              key={displayAgent.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 p-8 flex flex-col"
            >
              {/* Agent Header */}
              <div className="mb-8">
                <motion.h2
                  className="text-6xl font-black tracking-tighter"
                  style={{ color: displayAgent.color }}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                >
                  {displayAgent.name.toUpperCase()}
                </motion.h2>
                <motion.div
                  className={cn("flex items-center gap-2 mt-2", roleColors[displayAgent.role])}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.15 }}
                >
                  {roleIcons[displayAgent.role]}
                  <span className="text-lg capitalize font-medium">{displayAgent.role}</span>
                </motion.div>
              </div>

              {/* Description */}
              <motion.p
                className="text-muted-foreground text-lg mb-8 max-w-md"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {displayAgent.description}
              </motion.p>

              {/* Abilities */}
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                  Abilities
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  {displayAgent.abilities.map((ability, index) => (
                    <motion.div
                      key={ability.id}
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.25 + index * 0.05 }}
                      className="bg-secondary/30 rounded-lg p-4 border border-border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-foreground">{ability.name}</span>
                        <span
                          className="text-xs font-mono px-2 py-1 rounded"
                          style={{ backgroundColor: displayAgent.color + "30", color: displayAgent.color }}
                        >
                          {ability.key}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{ability.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-xs text-muted-foreground capitalize">{ability.type}</span>
                        {ability.cooldown > 0 && (
                          <span className="text-xs text-muted-foreground">
                            {ability.cooldown}s cooldown
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Large Agent Initial */}
              <div
                className="absolute bottom-0 right-0 text-[400px] font-black leading-none opacity-5 select-none pointer-events-none"
                style={{ color: displayAgent.color }}
              >
                {displayAgent.name[0]}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!displayAgent && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mx-auto mb-4">
                <Crosshair className="w-12 h-12 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground">Hover over an agent to see details</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
