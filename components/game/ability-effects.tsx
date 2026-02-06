"use client"

import { useRef, useState, useEffect } from "react"
import { useFrame } from "@react-three/fiber"
import * as THREE from "three"

interface AbilityEffectProps {
  type: string
  position: [number, number, number]
  color: string
  onComplete?: () => void
}

export function AbilityEffect({ type, position, color, onComplete }: AbilityEffectProps) {
  const [isActive, setIsActive] = useState(true)
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsActive(false)
      onComplete?.()
    }, 2000)
    return () => clearTimeout(timer)
  }, [onComplete])

  if (!isActive) return null

  switch (type) {
    case "flash":
      return <FlashEffect position={position} color={color} />
    case "smoke":
      return <SmokeEffect position={position} color={color} />
    case "fire":
      return <FireEffect position={position} color={color} />
    case "wall":
      return <WallEffect position={position} color={color} />
    case "heal":
      return <HealEffect position={position} color={color} />
    default:
      return null
  }
}

function FlashEffect({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [opacity, setOpacity] = useState(1)

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.scale.multiplyScalar(1.05)
      setOpacity((prev) => Math.max(0, prev - delta * 2))
    }
  })

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  )
}

function SmokeEffect({ position, color }: { position: [number, number, number]; color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  const particles = useRef<THREE.Vector3[]>([])
  
  useEffect(() => {
    particles.current = Array.from({ length: 20 }, () => 
      new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        Math.random() * 3,
        (Math.random() - 0.5) * 2
      )
    )
  }, [])

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.children.forEach((child, i) => {
        child.position.y += delta * 0.5
        const scale = Math.max(0.1, child.scale.x - delta * 0.1)
        child.scale.set(scale, scale, scale)
      })
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {particles.current.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.8, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  )
}

function FireEffect({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 2
      const scale = 1 + Math.sin(state.clock.elapsedTime * 10) * 0.1
      meshRef.current.scale.set(scale, scale, scale)
    }
  })

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <cylinderGeometry args={[2, 2, 0.1, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} />
      </mesh>
      <pointLight color={color} intensity={50} distance={5} />
    </group>
  )
}

function WallEffect({ position, color }: { position: [number, number, number]; color: string }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [scale, setScale] = useState(0)

  useFrame((state, delta) => {
    if (scale < 1) {
      setScale((prev) => Math.min(1, prev + delta * 3))
    }
  })

  return (
    <mesh ref={meshRef} position={position} scale={[scale, scale, 1]}>
      <boxGeometry args={[6, 4, 0.3]} />
      <meshStandardMaterial color={color} transparent opacity={0.8} emissive={color} emissiveIntensity={0.3} />
    </mesh>
  )
}

function HealEffect({ position, color }: { position: [number, number, number]; color: string }) {
  const groupRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 2
      groupRef.current.children.forEach((child, i) => {
        const y = Math.sin(state.clock.elapsedTime * 3 + i) * 0.5 + 1
        child.position.y = y
      })
    }
  })

  return (
    <group ref={groupRef} position={position}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.cos((i / 8) * Math.PI * 2) * 1.5,
            1,
            Math.sin((i / 8) * Math.PI * 2) * 1.5,
          ]}
        >
          <sphereGeometry args={[0.15, 8, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
      ))}
      <pointLight color={color} intensity={30} distance={4} />
    </group>
  )
}

// Muzzle flash effect
export function MuzzleFlash({ position, active }: { position: [number, number, number]; active: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.random() * Math.PI * 2
    }
  })

  if (!active) return null

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <planeGeometry args={[0.15, 0.15]} />
        <meshBasicMaterial color="#ffaa00" transparent opacity={0.9} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#ffaa00" intensity={20} distance={3} />
    </group>
  )
}

// Bullet tracer
export function BulletTracer({ start, end, color = "#ffaa00" }: { 
  start: [number, number, number]
  end: [number, number, number]
  color?: string
}) {
  const lineRef = useRef<THREE.Line>(null)
  const [opacity, setOpacity] = useState(1)

  useFrame((state, delta) => {
    setOpacity((prev) => Math.max(0, prev - delta * 10))
  })

  if (opacity <= 0) return null

  const points = [new THREE.Vector3(...start), new THREE.Vector3(...end)]
  const geometry = new THREE.BufferGeometry().setFromPoints(points)

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </line>
  )
}

// Hit marker effect
export function HitMarker({ position, isHeadshot }: { 
  position: [number, number, number]
  isHeadshot: boolean 
}) {
  const [scale, setScale] = useState(1)
  const [opacity, setOpacity] = useState(1)

  useFrame((state, delta) => {
    setScale((prev) => prev + delta * 2)
    setOpacity((prev) => Math.max(0, prev - delta * 3))
  })

  if (opacity <= 0) return null

  return (
    <group position={position} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.3, 0.05]} />
        <meshBasicMaterial 
          color={isHeadshot ? "#ff0000" : "#ffffff"} 
          transparent 
          opacity={opacity}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh rotation={[0, 0, -Math.PI / 4]}>
        <planeGeometry args={[0.3, 0.05]} />
        <meshBasicMaterial 
          color={isHeadshot ? "#ff0000" : "#ffffff"} 
          transparent 
          opacity={opacity}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
