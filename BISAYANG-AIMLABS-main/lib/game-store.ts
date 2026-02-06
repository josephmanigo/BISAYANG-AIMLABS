import { create } from "zustand"
import type { Agent, Weapon, Player, Enemy, GameState, Ability } from "./game-types"

// Agent definitions
export const AGENTS: Agent[] = [
  {
    id: "phoenix",
    name: "Phoenix",
    role: "duelist",
    color: "#f97316",
    description: "UK, London. Phoenix's star power shines through in his fighting style, igniting the battlefield with flash and flare.",
    portrait: "/agents/phoenix.jpg",
    abilities: [
      { id: "blaze", name: "Blaze", key: "C", cooldown: 0, type: "basic", charges: 1, description: "Cast a flame wall that blocks vision and damages enemies" },
      { id: "curveball", name: "Curveball", key: "Q", cooldown: 0, type: "basic", charges: 2, description: "Throw a flare orb that curves and blinds enemies" },
      { id: "hot-hands", name: "Hot Hands", key: "E", cooldown: 35, type: "signature", charges: 1, description: "Throw a fireball that explodes and creates a healing zone" },
      { id: "run-it-back", name: "Run It Back", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Mark your current location. If you die, respawn at the marker" },
    ],
  },
  {
    id: "sage",
    name: "Sage",
    role: "sentinel",
    color: "#22c55e",
    description: "China. The bastion of China, Sage creates safety for herself and her team wherever she goes.",
    portrait: "/agents/sage.jpg",
    abilities: [
      { id: "barrier-orb", name: "Barrier Orb", key: "C", cooldown: 0, type: "basic", charges: 1, description: "Create a solid wall that blocks movement" },
      { id: "slow-orb", name: "Slow Orb", key: "Q", cooldown: 0, type: "basic", charges: 2, description: "Cast an orb that creates a slowing field on impact" },
      { id: "healing-orb", name: "Healing Orb", key: "E", cooldown: 45, type: "signature", charges: 1, description: "Heal an ally or yourself over time" },
      { id: "resurrection", name: "Resurrection", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Revive a fallen teammate with full health" },
    ],
  },
  {
    id: "jett",
    name: "Jett",
    role: "duelist",
    color: "#38bdf8",
    description: "South Korea. Representing her home country of South Korea, Jett's agile and evasive fighting style lets her take risks.",
    portrait: "/agents/jett.jpg",
    abilities: [
      { id: "cloudburst", name: "Cloudburst", key: "C", cooldown: 0, type: "basic", charges: 2, description: "Throw a projectile that creates a brief vision-blocking cloud" },
      { id: "updraft", name: "Updraft", key: "Q", cooldown: 0, type: "basic", charges: 2, description: "Propel yourself upwards" },
      { id: "tailwind", name: "Tailwind", key: "E", cooldown: 12, type: "signature", charges: 1, description: "Dash in the direction you're moving" },
      { id: "blade-storm", name: "Blade Storm", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Equip deadly throwing knives that recharge on kill" },
    ],
  },
  {
    id: "omen",
    name: "Omen",
    role: "controller",
    color: "#8b5cf6",
    description: "A phantom of a memory, Omen hunts in the shadows. He renders enemies blind, teleports across the field.",
    portrait: "/agents/omen.jpg",
    abilities: [
      { id: "shrouded-step", name: "Shrouded Step", key: "C", cooldown: 0, type: "basic", charges: 2, description: "Teleport a short distance" },
      { id: "paranoia", name: "Paranoia", key: "Q", cooldown: 0, type: "basic", charges: 1, description: "Send out a shadow that blinds enemies" },
      { id: "dark-cover", name: "Dark Cover", key: "E", cooldown: 30, type: "signature", charges: 2, description: "Cast a shadow orb that creates a sphere of darkness" },
      { id: "from-the-shadows", name: "From the Shadows", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Teleport to any location on the map" },
    ],
  },
  {
    id: "sova",
    name: "Sova",
    role: "initiator",
    color: "#3b82f6",
    description: "Russia. Born from the eternal winter of Russia's tundra, Sova tracks, finds, and eliminates enemies with precision.",
    portrait: "/agents/sova.jpg",
    abilities: [
      { id: "owl-drone", name: "Owl Drone", key: "C", cooldown: 0, type: "basic", charges: 1, description: "Deploy a drone to scout and tag enemies" },
      { id: "shock-bolt", name: "Shock Bolt", key: "Q", cooldown: 0, type: "basic", charges: 2, description: "Fire a bolt that emits a damaging pulse" },
      { id: "recon-bolt", name: "Recon Bolt", key: "E", cooldown: 35, type: "signature", charges: 1, description: "Fire a bolt that reveals enemies in its area" },
      { id: "hunters-fury", name: "Hunter's Fury", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Fire up to three wall-piercing energy blasts" },
    ],
  },
  {
    id: "reyna",
    name: "Reyna",
    role: "duelist",
    color: "#ec4899",
    description: "Mexico. Forged in the heart of Mexico, Reyna dominates single combat, popping off with each kill she scores.",
    portrait: "/agents/reyna.jpg",
    abilities: [
      { id: "leer", name: "Leer", key: "C", cooldown: 0, type: "basic", charges: 2, description: "Cast an eye that nearsights enemies who look at it" },
      { id: "devour", name: "Devour", key: "Q", cooldown: 0, type: "basic", charges: 2, description: "Consume a soul orb to rapidly heal" },
      { id: "dismiss", name: "Dismiss", key: "E", cooldown: 0, type: "signature", charges: 2, description: "Consume a soul orb to become intangible" },
      { id: "empress", name: "Empress", key: "X", cooldown: 0, type: "ultimate", charges: 1, description: "Enter a frenzy with increased fire rate and infinite charges" },
    ],
  },
]

// Weapon definitions
export const WEAPONS: Weapon[] = [
  { id: "classic", name: "Classic", damage: 26, fireRate: 6.75, magazineSize: 12, reloadTime: 1.75, type: "pistol" },
  { id: "ghost", name: "Ghost", damage: 30, fireRate: 6.75, magazineSize: 15, reloadTime: 1.5, type: "pistol" },
  { id: "sheriff", name: "Sheriff", damage: 55, fireRate: 4, magazineSize: 6, reloadTime: 2.25, type: "pistol" },
  { id: "spectre", name: "Spectre", damage: 26, fireRate: 13.33, magazineSize: 30, reloadTime: 2.25, type: "smg" },
  { id: "phantom", name: "Phantom", damage: 39, fireRate: 11, magazineSize: 30, reloadTime: 2.5, type: "rifle" },
  { id: "vandal", name: "Vandal", damage: 40, fireRate: 9.75, magazineSize: 25, reloadTime: 2.5, type: "rifle" },
  { id: "operator", name: "Operator", damage: 150, fireRate: 0.75, magazineSize: 5, reloadTime: 3.7, type: "sniper" },
  { id: "knife", name: "Tactical Knife", damage: 50, fireRate: 2, magazineSize: 1, reloadTime: 0, type: "knife" },
]

interface GameStore {
  // Game state
  gameState: GameState
  player: Player | null
  enemies: Enemy[]
  selectedAgent: Agent | null
  
  // UI state
  showCrosshair: boolean
  sensitivity: number
  
  // Actions
  setSelectedAgent: (agent: Agent) => void
  startGame: () => void
  updatePlayerPosition: (position: [number, number, number]) => void
  updatePlayerRotation: (rotation: [number, number]) => void
  damagePlayer: (damage: number) => void
  damageEnemy: (enemyId: string, damage: number) => void
  useAbility: (abilityId: string) => void
  switchWeapon: (weaponId: string) => void
  shoot: () => void
  reload: () => void
  nextRound: () => void
  resetGame: () => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: {
    phase: "agent-select",
    round: 1,
    maxRounds: 13,
    attackerScore: 0,
    defenderScore: 0,
    timeRemaining: 100,
    spikeStatus: null,
  },
  player: null,
  enemies: [],
  selectedAgent: null,
  showCrosshair: true,
  sensitivity: 0.002,

  setSelectedAgent: (agent) => set({ selectedAgent: agent }),

  startGame: () => {
    const { selectedAgent } = get()
    if (!selectedAgent) return

    const initialAbilities = selectedAgent.abilities.map((ability) => ({
      ...ability,
      currentCharges: ability.charges,
      isReady: true,
    }))

    const player: Player = {
      id: "player-1",
      position: [0, 1, 10],
      rotation: [0, 0],
      health: 100,
      armor: 50,
      agent: { ...selectedAgent, abilities: initialAbilities },
      weapon: { ...WEAPONS.find((w) => w.id === "vandal")!, currentAmmo: 25 },
      isAlive: true,
      team: "attacker",
      credits: 800,
    }

    const enemies: Enemy[] = [
      { id: "enemy-1", position: [-8, 1, -15], health: 100, isAlive: true, team: "defender" },
      { id: "enemy-2", position: [0, 1, -20], health: 100, isAlive: true, team: "defender" },
      { id: "enemy-3", position: [8, 1, -15], health: 100, isAlive: true, team: "defender" },
      { id: "enemy-4", position: [-5, 1, -25], health: 100, isAlive: true, team: "defender" },
      { id: "enemy-5", position: [5, 3, -18], health: 100, isAlive: true, team: "defender" },
    ]

    set({
      player,
      enemies,
      gameState: {
        ...get().gameState,
        phase: "playing",
        timeRemaining: 100,
      },
    })
  },

  updatePlayerPosition: (position) =>
    set((state) => ({
      player: state.player ? { ...state.player, position } : null,
    })),

  updatePlayerRotation: (rotation) =>
    set((state) => ({
      player: state.player ? { ...state.player, rotation } : null,
    })),

  damagePlayer: (damage) =>
    set((state) => {
      if (!state.player) return state
      const newHealth = Math.max(0, state.player.health - damage)
      return {
        player: {
          ...state.player,
          health: newHealth,
          isAlive: newHealth > 0,
        },
      }
    }),

  damageEnemy: (enemyId, damage) =>
    set((state) => ({
      enemies: state.enemies.map((enemy) =>
        enemy.id === enemyId
          ? {
              ...enemy,
              health: Math.max(0, enemy.health - damage),
              isAlive: enemy.health - damage > 0,
            }
          : enemy
      ),
    })),

  useAbility: (abilityId) =>
    set((state) => {
      if (!state.player) return state
      const abilities = state.player.agent.abilities.map((ability) =>
        ability.id === abilityId && ability.currentCharges && ability.currentCharges > 0
          ? { ...ability, currentCharges: ability.currentCharges - 1 }
          : ability
      )
      return {
        player: {
          ...state.player,
          agent: { ...state.player.agent, abilities },
        },
      }
    }),

  switchWeapon: (weaponId) =>
    set((state) => {
      if (!state.player) return state
      const weapon = WEAPONS.find((w) => w.id === weaponId)
      if (!weapon) return state
      return {
        player: {
          ...state.player,
          weapon: { ...weapon, currentAmmo: weapon.magazineSize },
        },
      }
    }),

  shoot: () =>
    set((state) => {
      if (!state.player || !state.player.weapon.currentAmmo) return state
      return {
        player: {
          ...state.player,
          weapon: {
            ...state.player.weapon,
            currentAmmo: Math.max(0, (state.player.weapon.currentAmmo || 0) - 1),
          },
        },
      }
    }),

  reload: () =>
    set((state) => {
      if (!state.player) return state
      return {
        player: {
          ...state.player,
          weapon: {
            ...state.player.weapon,
            currentAmmo: state.player.weapon.magazineSize,
          },
        },
      }
    }),

  nextRound: () =>
    set((state) => ({
      gameState: {
        ...state.gameState,
        round: state.gameState.round + 1,
        timeRemaining: 100,
      },
    })),

  resetGame: () =>
    set({
      gameState: {
        phase: "agent-select",
        round: 1,
        maxRounds: 13,
        attackerScore: 0,
        defenderScore: 0,
        timeRemaining: 100,
        spikeStatus: null,
      },
      player: null,
      enemies: [],
      selectedAgent: null,
    }),
}))
