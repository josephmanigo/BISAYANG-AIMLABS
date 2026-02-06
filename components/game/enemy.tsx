"use client"

import { useRef, useState, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import { RigidBody, CapsuleCollider } from "@react-three/rapier"
import type { RapierRigidBody } from "@react-three/rapier"
import { Html } from "@react-three/drei"
import * as THREE from "three"
import type { Enemy as EnemyType } from "@/lib/game-types"
import { useGameStore } from "@/lib/game-store"

interface EnemyProps {
  enemy: EnemyType
  playerPosition: [number, number, number]
}

export function Enemy({ enemy, playerPosition }: EnemyProps) {
  const bodyRef = useRef<RapierRigidBody>(null)
  const meshRef = useRef<THREE.Mesh>(null)
  const [showDamage, setShowDamage] = useState(false)
  const [lastHealth, setLastHealth] = useState(enemy.health)
  
  const { player } = useGameStore()

  // Track damage
  useEffect(() => {
    if (enemy.health < lastHealth) {
      setShowDamage(true)
      setTimeout(() => setShowDamage(false), 200)
    }
    setLastHealth(enemy.health)
  }, [enemy.health, lastHealth])

  // Simple AI behavior - look at player
  useFrame(() => {
    if (!meshRef.current || !enemy.isAlive) return
    
    const lookTarget = new THREE.Vector3(playerPosition[0], enemy.position[1], playerPosition[2])
    meshRef.current.lookAt(lookTarget)
  })

  if (!enemy.isAlive) return null

  return (
    <RigidBody
      ref={bodyRef}
      type="fixed"
      position={enemy.position}
      colliders={false}
    >
      <group>
        {/* Body */}
        <mesh ref={meshRef} castShadow>
          <capsuleGeometry args={[0.4, 1.2, 8, 16]} />
          <meshStandardMaterial 
            color={showDamage ? "#ff0000" : "#e94560"} 
            emissive={showDamage ? "#ff0000" : "#000000"}
            emissiveIntensity={showDamage ? 0.5 : 0}
          />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 1, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color={showDamage ? "#ff0000" : "#e94560"} />
        </mesh>

        {/* Visor */}
        <mesh position={[0, 1, 0.2]}>
          <boxGeometry args={[0.4, 0.1, 0.1]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} />
        </mesh>

        {/* Health bar */}
        <Html position={[0, 1.8, 0]} center distanceFactor={10}>
          <div className="flex flex-col items-center gap-1 pointer-events-none">
            <div className="w-16 h-1.5 bg-secondary/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-200"
                style={{ width: `${enemy.health}%` }}
              />
            </div>
            <span className="text-xs font-mono text-foreground/80">{enemy.health}</span>
          </div>
        </Html>
      </group>
      
      <CapsuleCollider args={[0.6, 0.4]} position={[0, 0.5, 0]} />
    </RigidBody>
  )
}
