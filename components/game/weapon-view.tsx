"use client"

import { useRef, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"
import { useGameStore } from "@/lib/game-store"

interface WeaponViewProps {
  isShooting: boolean
  isReloading: boolean
}

export function WeaponView({ isShooting, isReloading }: WeaponViewProps) {
  const groupRef = useRef<THREE.Group>(null)
  const { player } = useGameStore()
  
  const bobTime = useRef(0)
  const recoilOffset = useRef(0)
  const reloadRotation = useRef(0)

  // Weapon bob and recoil animation
  useFrame((state, delta) => {
    if (!groupRef.current) return

    // Walking bob
    bobTime.current += delta * 8
    const bobY = Math.sin(bobTime.current) * 0.01
    const bobX = Math.cos(bobTime.current * 0.5) * 0.005

    // Recoil
    if (isShooting) {
      recoilOffset.current = 0.05
    }
    recoilOffset.current = THREE.MathUtils.lerp(recoilOffset.current, 0, 0.2)

    // Reload
    if (isReloading) {
      reloadRotation.current = THREE.MathUtils.lerp(reloadRotation.current, -0.5, 0.1)
    } else {
      reloadRotation.current = THREE.MathUtils.lerp(reloadRotation.current, 0, 0.1)
    }

    groupRef.current.position.x = 0.3 + bobX
    groupRef.current.position.y = -0.25 + bobY
    groupRef.current.position.z = -0.5 - recoilOffset.current
    groupRef.current.rotation.x = reloadRotation.current
  })

  if (!player) return null

  const weaponType = player.weapon.type

  return (
    <group ref={groupRef}>
      {weaponType === "rifle" && <RifleModel />}
      {weaponType === "pistol" && <PistolModel />}
      {weaponType === "sniper" && <SniperModel />}
      {weaponType === "smg" && <SMGModel />}
      {weaponType === "knife" && <KnifeModel />}
    </group>
  )
}

function RifleModel() {
  return (
    <group>
      {/* Main body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.08, 0.5]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Barrel */}
      <mesh position={[0, 0.01, -0.35]}>
        <cylinderGeometry args={[0.015, 0.015, 0.3, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#0f0f1a" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Stock */}
      <mesh position={[0, -0.02, 0.3]}>
        <boxGeometry args={[0.04, 0.1, 0.2]} />
        <meshStandardMaterial color="#2d2d44" metalness={0.5} roughness={0.4} />
      </mesh>
      
      {/* Magazine */}
      <mesh position={[0, -0.08, 0.05]}>
        <boxGeometry args={[0.03, 0.1, 0.08]} />
        <meshStandardMaterial color="#e94560" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Sight */}
      <mesh position={[0, 0.06, -0.05]}>
        <boxGeometry args={[0.02, 0.03, 0.08]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.3} />
      </mesh>
      
      {/* Grip */}
      <mesh position={[0, -0.08, 0.18]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.03, 0.08, 0.03]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </group>
  )
}

function PistolModel() {
  return (
    <group>
      {/* Slide */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.04, 0.05, 0.18]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Frame */}
      <mesh position={[0, -0.02, 0.02]}>
        <boxGeometry args={[0.035, 0.04, 0.12]} />
        <meshStandardMaterial color="#2d2d44" metalness={0.6} roughness={0.3} />
      </mesh>
      
      {/* Grip */}
      <mesh position={[0, -0.06, 0.06]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[0.03, 0.08, 0.04]} />
        <meshStandardMaterial color="#e94560" />
      </mesh>
      
      {/* Barrel */}
      <mesh position={[0, 0.02, -0.12]}>
        <cylinderGeometry args={[0.01, 0.01, 0.08, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#0f0f1a" metalness={0.9} roughness={0.1} />
      </mesh>
    </group>
  )
}

function SniperModel() {
  return (
    <group>
      {/* Main body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.1, 0.7]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Long barrel */}
      <mesh position={[0, 0.02, -0.5]}>
        <cylinderGeometry args={[0.02, 0.025, 0.5, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#0f0f1a" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Scope */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.2, 12]} rotation={[0, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#2d2d44" metalness={0.7} roughness={0.2} />
      </mesh>
      
      {/* Scope lens */}
      <mesh position={[0, 0.1, -0.1]}>
        <circleGeometry args={[0.02, 16]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} />
      </mesh>
      
      {/* Stock */}
      <mesh position={[0, -0.02, 0.45]}>
        <boxGeometry args={[0.04, 0.12, 0.25]} />
        <meshStandardMaterial color="#2d2d44" />
      </mesh>
      
      {/* Magazine */}
      <mesh position={[0, -0.1, 0.1]}>
        <boxGeometry args={[0.03, 0.08, 0.1]} />
        <meshStandardMaterial color="#e94560" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  )
}

function SMGModel() {
  return (
    <group>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.05, 0.07, 0.3]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
      
      {/* Barrel */}
      <mesh position={[0, 0.01, -0.22]}>
        <cylinderGeometry args={[0.012, 0.012, 0.15, 8]} rotation={[Math.PI / 2, 0, 0]} />
        <meshStandardMaterial color="#0f0f1a" metalness={0.9} roughness={0.1} />
      </mesh>
      
      {/* Stock (folded) */}
      <mesh position={[0, 0.02, 0.18]}>
        <boxGeometry args={[0.03, 0.05, 0.08]} />
        <meshStandardMaterial color="#2d2d44" />
      </mesh>
      
      {/* Magazine */}
      <mesh position={[0, -0.08, 0.02]}>
        <boxGeometry args={[0.025, 0.12, 0.06]} />
        <meshStandardMaterial color="#e94560" metalness={0.7} roughness={0.3} />
      </mesh>
      
      {/* Grip */}
      <mesh position={[0, -0.06, 0.12]} rotation={[0.25, 0, 0]}>
        <boxGeometry args={[0.025, 0.06, 0.03]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>
    </group>
  )
}

function KnifeModel() {
  return (
    <group rotation={[0, 0.3, 0]}>
      {/* Blade */}
      <mesh position={[0, 0, -0.1]}>
        <boxGeometry args={[0.01, 0.04, 0.15]} />
        <meshStandardMaterial color="#c0c0c0" metalness={0.95} roughness={0.05} />
      </mesh>
      
      {/* Blade edge */}
      <mesh position={[0.01, 0, -0.1]}>
        <boxGeometry args={[0.005, 0.03, 0.15]} />
        <meshStandardMaterial color="#ffffff" metalness={0.98} roughness={0.02} />
      </mesh>
      
      {/* Handle */}
      <mesh position={[0, 0, 0.05]}>
        <boxGeometry args={[0.02, 0.035, 0.1]} />
        <meshStandardMaterial color="#e94560" />
      </mesh>
      
      {/* Guard */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[0.04, 0.02, 0.01]} />
        <meshStandardMaterial color="#1a1a2e" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  )
}
