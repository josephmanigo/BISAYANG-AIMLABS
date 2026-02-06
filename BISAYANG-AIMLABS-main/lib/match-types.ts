export interface Player {
  id: string
  name: string
  team: 'red' | 'blue'
  agent: string
  kills: number
  deaths: number
  assists: number
  damage: number
  headshots: number
  economy: number
  loadoutValue: number
  isAlive: boolean
  ultimateCharge: number
  abilityCharges: number[]
}

export interface Team {
  id: string
  name: string
  color: 'red' | 'blue'
  logo: string
  score: number
  totalKills: number
  totalDeaths: number
  objectivesCompleted: number
  players: Player[]
}

export interface MatchEvent {
  id: string
  timestamp: number
  type: 'kill' | 'objective' | 'clutch' | 'round_start' | 'round_end' | 'ace'
  description: string
  team?: 'red' | 'blue'
  highlight?: boolean
}

export interface RoundData {
  round: number
  winner: 'red' | 'blue'
  redKills: number
  blueKills: number
  redDamage: number
  blueDamage: number
}

export interface MatchState {
  matchId: string
  status: 'live' | 'paused' | 'finished'
  currentRound: number
  maxRounds: number
  timeRemaining: number
  phase: 'buy' | 'combat' | 'post-round'
  teams: {
    red: Team
    blue: Team
  }
  events: MatchEvent[]
  roundHistory: RoundData[]
}
