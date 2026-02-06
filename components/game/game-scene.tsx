"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { Physics } from "@react-three/rapier"
import { Sky, PointerLockControls } from "@react-three/drei"
import * as THREE from "three"
import { useGameStore } from "@/lib/game-store"
import { TacticalMap } from "./tactical-map"
import { FPSControls } from "./fps-controls"
import { WeaponView } from "./weapon-view"
import { Enemy } from "./enemy"
import { MuzzleFlash, HitMarker } from "./ability-effects"
import { GameHUD } from "./game-hud"

interface KillFeedEntry {
  killer: string
  victim: string
  weapon: string
  isHeadshot: boolean
  timestamp: number
}

function Scene({ onShoot }: { onShoot: () => void }) {
  const { player, enemies, gameState } = useGameStore()

  if (!player || gameState.phase !== "playing") return null

  return (
    <>
      {/* Environment */}
      <Sky sunPosition={[100, 20, 100]} />
      <ambientLight intensity={0.3} />
      <directionalLight
        position={[50, 50, 25]}
        intensity={1}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      <fog attach="fog" args={["#1a1a2e", 30, 80]} />

      <Physics gravity={[0, -20, 0]}>
        {/* Map */}
        <TacticalMap />

        {/* Player */}
        <FPSControls onShoot={onShoot} />

        {/* Enemies */}
        {enemies.map((enemy) => (
          <Enemy
            key={enemy.id}
            enemy={enemy}
            playerPosition={player.position}
          />
        ))}
      </Physics>

      {/* First person weapon view */}
      <WeaponCamera />
    </>
  )
}

function WeaponCamera() {
  const { player } = useGameStore()
  const groupRef = useRef<THREE.Group>(null)
  const { camera } = useThree()

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.position.copy(camera.position)
      groupRef.current.rotation.copy(camera.rotation)
    }
  })

  if (!player) return null

  return (
    <group ref={groupRef}>
      <WeaponView isShooting={false} isReloading={false} />
    </group>
  )
}

export function GameScene() {
  const { player, enemies, damageEnemy, shoot, reload, switchWeapon } = useGameStore()
  const [killFeed, setKillFeed] = useState<KillFeedEntry[]>([])
  const [isShooting, setIsShooting] = useState(false)
  const [hitMarkers, setHitMarkers] = useState<Array<{ id: string; position: [number, number, number]; isHeadshot: boolean }>>([])

  const handleShoot = useCallback(() => {
    if (!player || (player.weapon.currentAmmo || 0) <= 0) return

    shoot()
    setIsShooting(true)
    setTimeout(() => setIsShooting(false), 50)

    // Raycast to check for hits
    const direction = new THREE.Vector3(0, 0, -1)
    direction.applyEuler(new THREE.Euler(player.rotation[0], player.rotation[1], 0, "YXZ"))

    const playerPos = new THREE.Vector3(...player.position)
    const ray = new THREE.Raycaster(playerPos, direction, 0, 100)

    // Check each enemy
    for (const enemy of enemies) {
      if (!enemy.isAlive) continue

      const enemyPos = new THREE.Vector3(...enemy.position)
      const distance = playerPos.distanceTo(enemyPos)

      // Simple hit detection - check if ray points towards enemy
      const toEnemy = enemyPos.clone().sub(playerPos).normalize()
      const dot = direction.dot(toEnemy)

      // Check if we're aiming at the enemy (within a cone)
      if (dot > 0.95 && distance < 50) {
        const damage = player.weapon.damage
        const isHeadshot = Math.random() > 0.7 // 30% headshot chance when hitting

        const actualDamage = isHeadshot ? damage * 2 : damage
        damageEnemy(enemy.id, actualDamage)

        // Add hit marker
        setHitMarkers((prev) => [
          ...prev,
          { id: `${Date.now()}-${enemy.id}`, position: enemy.position, isHeadshot },
        ])

        // Remove hit marker after delay
        setTimeout(() => {
          setHitMarkers((prev) => prev.filter((h) => h.id !== `${Date.now()}-${enemy.id}`))
        }, 300)

        // Check for kill
        if (enemy.health - actualDamage <= 0) {
          setKillFeed((prev) => [
            ...prev,
            {
              killer: player.agent.name,
              victim: `Enemy ${enemy.id.split("-")[1]}`,
              weapon: player.weapon.name,
              isHeadshot,
              timestamp: Date.now(),
            },
          ])
        }
        break // Only hit one enemy per shot
      }
    }
  }, [player, enemies, shoot, damageEnemy])

  const [useAbility] = useState(() => (abilityId: string) => {})

  const handleAbilityUse = useCallback(
    (abilityId: string) => {
      useAbility(abilityId)
      // Could add ability effects here
    },
    [useAbility]
  )

  const handleWeaponSwitch = useCallback(
    (weaponId: string) => {
      switchWeapon(weaponId)
    },
    [switchWeapon]
  )

  const handleReload = useCallback(() => {
    reload()
  }, [reload])

  // Clean up old kill feed entries
  useEffect(() => {
    const interval = setInterval(() => {
      setKillFeed((prev) => prev.filter((k) => Date.now() - k.timestamp < 5000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full h-screen relative">
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.1, far: 1000 }}
        gl={{ antialias: true }}
      >
        <Scene onShoot={handleShoot} />
      </Canvas>

      <GameHUD
        onAbilityUse={handleAbilityUse}
        onWeaponSwitch={handleWeaponSwitch}
        onReload={handleReload}
        killFeed={killFeed}
      />

      {/* Click to play instruction */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-foreground text-center pointer-events-none opacity-50">
        <p className="text-lg font-medium">Click to start</p>
        <p className="text-sm text-muted-foreground">Press ESC to exit</p>
      </div>
    </div>
  )
}
