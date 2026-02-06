'use client'

import { useState, useEffect, useCallback } from 'react'
import type { MatchState, MatchEvent, Player } from '@/lib/match-types'

const AGENT_NAMES = ['Phoenix', 'Viper', 'Sage', 'Jett', 'Reyna', 'Omen', 'Cypher', 'Sova', 'Killjoy', 'Breach']

function generateInitialMatchState(): MatchState {
  const createPlayer = (id: string, name: string, team: 'red' | 'blue'): Player => ({
    id,
    name,
    team,
    agent: AGENT_NAMES[Math.floor(Math.random() * AGENT_NAMES.length)],
    kills: Math.floor(Math.random() * 15),
    deaths: Math.floor(Math.random() * 10),
    assists: Math.floor(Math.random() * 8),
    damage: Math.floor(Math.random() * 3000) + 1000,
    headshots: Math.floor(Math.random() * 8),
    economy: Math.floor(Math.random() * 5000) + 2000,
    loadoutValue: Math.floor(Math.random() * 4500) + 500,
    isAlive: Math.random() > 0.3,
    ultimateCharge: Math.floor(Math.random() * 100),
    abilityCharges: [Math.floor(Math.random() * 3), Math.floor(Math.random() * 2), Math.floor(Math.random() * 2)],
  })

  const redPlayers: Player[] = [
    createPlayer('r1', 'TenZ', 'red'),
    createPlayer('r2', 'ShahZaM', 'red'),
    createPlayer('r3', 'SicK', 'red'),
    createPlayer('r4', 'dapr', 'red'),
    createPlayer('r5', 'zombs', 'red'),
  ]

  const bluePlayers: Player[] = [
    createPlayer('b1', 'ScreaM', 'blue'),
    createPlayer('b2', 'Nivera', 'blue'),
    createPlayer('b3', 'cNed', 'blue'),
    createPlayer('b4', 'Derke', 'blue'),
    createPlayer('b5', 'Chronicle', 'blue'),
  ]

  const redScore = Math.floor(Math.random() * 7) + 3
  const blueScore = Math.floor(Math.random() * 7) + 3

  return {
    matchId: 'NEXUS-2026-FINALS',
    status: 'live',
    currentRound: redScore + blueScore + 1,
    maxRounds: 13,
    timeRemaining: Math.floor(Math.random() * 100) + 20,
    phase: 'combat',
    teams: {
      red: {
        id: 'sentinels',
        name: 'SENTINELS',
        color: 'red',
        logo: 'SEN',
        score: redScore,
        totalKills: redPlayers.reduce((sum, p) => sum + p.kills, 0),
        totalDeaths: redPlayers.reduce((sum, p) => sum + p.deaths, 0),
        objectivesCompleted: Math.floor(Math.random() * 5),
        players: redPlayers,
      },
      blue: {
        id: 'fnatic',
        name: 'FNATIC',
        color: 'blue',
        logo: 'FNC',
        score: blueScore,
        totalKills: bluePlayers.reduce((sum, p) => sum + p.kills, 0),
        totalDeaths: bluePlayers.reduce((sum, p) => sum + p.deaths, 0),
        objectivesCompleted: Math.floor(Math.random() * 5),
        players: bluePlayers,
      },
    },
    events: generateInitialEvents(),
    roundHistory: generateRoundHistory(redScore + blueScore),
  }
}

function generateInitialEvents(): MatchEvent[] {
  const events: MatchEvent[] = []
  const playerNames = ['TenZ', 'ShahZaM', 'SicK', 'dapr', 'zombs', 'ScreaM', 'Nivera', 'cNed', 'Derke', 'Chronicle']
  
  for (let i = 0; i < 10; i++) {
    const type = Math.random()
    const killer = playerNames[Math.floor(Math.random() * playerNames.length)]
    const victim = playerNames[Math.floor(Math.random() * playerNames.length)]
    
    if (type < 0.6) {
      events.push({
        id: `evt-${i}`,
        timestamp: Date.now() - i * 5000,
        type: 'kill',
        description: `${killer} eliminated ${victim}`,
        team: Math.random() > 0.5 ? 'red' : 'blue',
      })
    } else if (type < 0.8) {
      events.push({
        id: `evt-${i}`,
        timestamp: Date.now() - i * 5000,
        type: 'objective',
        description: `Spike planted at Site A`,
        team: Math.random() > 0.5 ? 'red' : 'blue',
      })
    } else {
      events.push({
        id: `evt-${i}`,
        timestamp: Date.now() - i * 5000,
        type: 'clutch',
        description: `${killer} clutches 1v3!`,
        team: Math.random() > 0.5 ? 'red' : 'blue',
        highlight: true,
      })
    }
  }
  
  return events
}

function generateRoundHistory(rounds: number): { round: number; winner: 'red' | 'blue'; redKills: number; blueKills: number; redDamage: number; blueDamage: number }[] {
  const history = []
  for (let i = 1; i <= rounds; i++) {
    history.push({
      round: i,
      winner: Math.random() > 0.5 ? 'red' as const : 'blue' as const,
      redKills: Math.floor(Math.random() * 5),
      blueKills: Math.floor(Math.random() * 5),
      redDamage: Math.floor(Math.random() * 800) + 200,
      blueDamage: Math.floor(Math.random() * 800) + 200,
    })
  }
  return history
}

export function useMatchData() {
  const [matchState, setMatchState] = useState<MatchState>(() => generateInitialMatchState())

  const updateMatchState = useCallback(() => {
    setMatchState(prev => {
      const newState = { ...prev }
      
      // Update timer
      newState.timeRemaining = Math.max(0, prev.timeRemaining - 1)
      
      // Randomly update player stats
      const teamKey = Math.random() > 0.5 ? 'red' : 'blue'
      const playerIndex = Math.floor(Math.random() * 5)
      const player = { ...newState.teams[teamKey].players[playerIndex] }
      
      // Random stat updates
      if (Math.random() > 0.7) {
        player.kills += 1
        player.damage += Math.floor(Math.random() * 150) + 50
        
        // Update team stats
        newState.teams[teamKey] = {
          ...newState.teams[teamKey],
          totalKills: newState.teams[teamKey].totalKills + 1,
          players: newState.teams[teamKey].players.map((p, i) => 
            i === playerIndex ? player : p
          ),
        }
        
        // Add kill event
        const otherTeam = teamKey === 'red' ? 'blue' : 'red'
        const victimIndex = Math.floor(Math.random() * 5)
        const victim = newState.teams[otherTeam].players[victimIndex]
        
        const newEvent: MatchEvent = {
          id: `evt-${Date.now()}`,
          timestamp: Date.now(),
          type: 'kill',
          description: `${player.name} eliminated ${victim.name}`,
          team: teamKey,
        }
        
        newState.events = [newEvent, ...prev.events.slice(0, 19)]
        
        // Update victim death count
        newState.teams[otherTeam] = {
          ...newState.teams[otherTeam],
          totalDeaths: newState.teams[otherTeam].totalDeaths + 1,
          players: newState.teams[otherTeam].players.map((p, i) => 
            i === victimIndex ? { ...p, deaths: p.deaths + 1, isAlive: false } : p
          ),
        }
      }
      
      // Update ultimate charge
      if (Math.random() > 0.5) {
        player.ultimateCharge = Math.min(100, player.ultimateCharge + Math.floor(Math.random() * 15))
        newState.teams[teamKey] = {
          ...newState.teams[teamKey],
          players: newState.teams[teamKey].players.map((p, i) => 
            i === playerIndex ? player : p
          ),
        }
      }
      
      return newState
    })
  }, [])

  useEffect(() => {
    const interval = setInterval(updateMatchState, 2000)
    return () => clearInterval(interval)
  }, [updateMatchState])

  return matchState
}
