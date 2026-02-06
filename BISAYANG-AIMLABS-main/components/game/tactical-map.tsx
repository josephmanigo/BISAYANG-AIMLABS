"use client"

import { useRef } from "react"
import { RigidBody, CuboidCollider } from "@react-three/rapier"
import * as THREE from "three"

// Map configuration for a tactical FPS map
const MAP_CONFIG = {
  // Ground
  ground: { size: [60, 1, 80], position: [0, -0.5, 0], color: "#1a1a2e" },
  
  // Walls and boundaries
  walls: [
    // Outer walls
    { size: [60, 8, 1], position: [0, 4, -40], color: "#16213e" },
    { size: [60, 8, 1], position: [0, 4, 40], color: "#16213e" },
    { size: [1, 8, 80], position: [-30, 4, 0], color: "#16213e" },
    { size: [1, 8, 80], position: [30, 4, 0], color: "#16213e" },
  ],
  
  // Cover and obstacles
  cover: [
    // A Site
    { size: [8, 3, 1], position: [-15, 1.5, -25], color: "#0f3460" },
    { size: [1, 3, 6], position: [-18, 1.5, -22], color: "#0f3460" },
    { size: [1, 3, 6], position: [-12, 1.5, -22], color: "#0f3460" },
    { size: [4, 1.5, 4], position: [-15, 0.75, -30], color: "#e94560" }, // A plant spot
    
    // B Site
    { size: [8, 3, 1], position: [15, 1.5, -25], color: "#0f3460" },
    { size: [1, 3, 6], position: [18, 1.5, -22], color: "#0f3460" },
    { size: [1, 3, 6], position: [12, 1.5, -22], color: "#0f3460" },
    { size: [4, 1.5, 4], position: [15, 0.75, -30], color: "#e94560" }, // B plant spot
    
    // Mid boxes
    { size: [3, 2, 3], position: [0, 1, -10], color: "#533483" },
    { size: [2, 1.5, 2], position: [-5, 0.75, -5], color: "#533483" },
    { size: [2, 1.5, 2], position: [5, 0.75, -5], color: "#533483" },
    { size: [4, 3, 1], position: [0, 1.5, -15], color: "#0f3460" },
    
    // Spawn area cover
    { size: [3, 2, 3], position: [-10, 1, 15], color: "#533483" },
    { size: [3, 2, 3], position: [10, 1, 15], color: "#533483" },
    { size: [2, 1.5, 4], position: [0, 0.75, 20], color: "#533483" },
    
    // Long A
    { size: [1, 4, 15], position: [-22, 2, -5], color: "#16213e" },
    { size: [5, 3, 1], position: [-25, 1.5, 5], color: "#0f3460" },
    
    // Long B
    { size: [1, 4, 15], position: [22, 2, -5], color: "#16213e" },
    { size: [5, 3, 1], position: [25, 1.5, 5], color: "#0f3460" },
    
    // Heaven/Elevated positions
    { size: [6, 0.5, 6], position: [-15, 4, -32], color: "#1a1a2e" }, // A Heaven platform
    { size: [6, 0.5, 6], position: [15, 4, -32], color: "#1a1a2e" }, // B Heaven platform
    
    // Ramps to heaven
    { size: [3, 0.3, 6], position: [-20, 2, -32], rotation: [0, 0, 0.5], color: "#16213e" },
    { size: [3, 0.3, 6], position: [20, 2, -32], rotation: [0, 0, -0.5], color: "#16213e" },
  ],
  
  // Chokepoints/Doorways
  doorways: [
    // A Main entrance
    { size: [0.5, 4, 4], position: [-18, 2, -10], color: "#533483" },
    { size: [0.5, 4, 4], position: [-12, 2, -10], color: "#533483" },
    
    // B Main entrance
    { size: [0.5, 4, 4], position: [18, 2, -10], color: "#533483" },
    { size: [0.5, 4, 4], position: [12, 2, -10], color: "#533483" },
    
    // Mid connector walls
    { size: [6, 4, 0.5], position: [-7, 2, 0], color: "#0f3460" },
    { size: [6, 4, 0.5], position: [7, 2, 0], color: "#0f3460" },
  ],
}

function Box({ size, position, color, rotation }: { 
  size: [number, number, number]
  position: [number, number, number]
  color: string
  rotation?: [number, number, number]
}) {
  return (
    <RigidBody type="fixed" position={position} rotation={rotation}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial color={color} />
      </mesh>
      <CuboidCollider args={[size[0] / 2, size[1] / 2, size[2] / 2]} />
    </RigidBody>
  )
}

export function TacticalMap() {
  const groundRef = useRef<THREE.Mesh>(null)

  return (
    <group>
      {/* Ground */}
      <RigidBody type="fixed" position={MAP_CONFIG.ground.position as [number, number, number]}>
        <mesh ref={groundRef} receiveShadow>
          <boxGeometry args={MAP_CONFIG.ground.size as [number, number, number]} />
          <meshStandardMaterial color={MAP_CONFIG.ground.color} />
        </mesh>
        <CuboidCollider args={[MAP_CONFIG.ground.size[0] / 2, MAP_CONFIG.ground.size[1] / 2, MAP_CONFIG.ground.size[2] / 2]} />
      </RigidBody>

      {/* Grid lines on ground */}
      <gridHelper 
        args={[60, 30, "#2d2d44", "#2d2d44"]} 
        position={[0, 0.01, 0]} 
      />

      {/* Walls */}
      {MAP_CONFIG.walls.map((wall, index) => (
        <Box
          key={`wall-${index}`}
          size={wall.size as [number, number, number]}
          position={wall.position as [number, number, number]}
          color={wall.color}
        />
      ))}

      {/* Cover */}
      {MAP_CONFIG.cover.map((cover, index) => (
        <Box
          key={`cover-${index}`}
          size={cover.size as [number, number, number]}
          position={cover.position as [number, number, number]}
          color={cover.color}
          rotation={cover.rotation as [number, number, number]}
        />
      ))}

      {/* Doorways */}
      {MAP_CONFIG.doorways.map((door, index) => (
        <Box
          key={`door-${index}`}
          size={door.size as [number, number, number]}
          position={door.position as [number, number, number]}
          color={door.color}
        />
      ))}

      {/* Site markers */}
      <group position={[-15, 0.02, -30]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.3, 32]} />
          <meshBasicMaterial color="#e94560" transparent opacity={0.8} />
        </mesh>
      </group>
      <group position={[15, 0.02, -30]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2, 2.3, 32]} />
          <meshBasicMaterial color="#e94560" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Ambient lighting markers */}
      <pointLight position={[-15, 6, -30]} intensity={50} color="#e94560" distance={15} />
      <pointLight position={[15, 6, -30]} intensity={50} color="#e94560" distance={15} />
      <pointLight position={[0, 6, 0]} intensity={30} color="#38bdf8" distance={20} />
    </group>
  )
}
