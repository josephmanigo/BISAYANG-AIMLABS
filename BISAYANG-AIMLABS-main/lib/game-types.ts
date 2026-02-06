export type AgentRole = "duelist" | "controller" | "sentinel" | "initiator"

export interface Agent {
  id: string
  name: string
  role: AgentRole
  color: string
  abilities: Ability[]
  description: string
  portrait: string
}

export interface Ability {
  id: string
  name: string
  key: string
  cooldown: number
  description: string
  type: "basic" | "signature" | "ultimate"
  charges: number
  currentCharges?: number
  isReady?: boolean
}

export interface Weapon {
  id: string
  name: string
  damage: number
  fireRate: number
  magazineSize: number
  reloadTime: number
  type: "pistol" | "rifle" | "smg" | "shotgun" | "sniper" | "knife"
  currentAmmo?: number
}

export interface Player {
  id: string
  position: [number, number, number]
  rotation: [number, number]
  health: number
  armor: number
  agent: Agent
  weapon: Weapon
  isAlive: boolean
  team: "attacker" | "defender"
  credits: number
}

export interface Enemy {
  id: string
  position: [number, number, number]
  health: number
  isAlive: boolean
  team: "attacker" | "defender"
}

export interface GameState {
  phase: "agent-select" | "buy" | "playing" | "round-end" | "match-end"
  round: number
  maxRounds: number
  attackerScore: number
  defenderScore: number
  timeRemaining: number
  spikeStatus: "carried" | "planted" | "defused" | "detonated" | null
  spikePlantTime?: number
}

export interface MatchConfig {
  mapId: string
  maxRounds: number
  roundTime: number
  buyTime: number
  spikePlantTime: number
  spikeDetonationTime: number
}
