"use client"

import { useRef, useEffect, useCallback } from "react"
import { useThree, useFrame } from "@react-three/fiber"
import { RigidBody, CapsuleCollider, useRapier } from "@react-three/rapier"
import type { RapierRigidBody } from "@react-three/rapier"
import * as THREE from "three"
import { useGameStore } from "@/lib/game-store"

const SPEED = 8
const SPRINT_MULTIPLIER = 1.5
const JUMP_FORCE = 6

interface FPSControlsProps {
  onShoot: () => void
}

export function FPSControls({ onShoot }: FPSControlsProps) {
  const bodyRef = useRef<RapierRigidBody>(null)
  const { camera } = useThree()
  const { rapier, world } = useRapier()
  
  const { sensitivity, updatePlayerPosition, updatePlayerRotation } = useGameStore()
  
  const moveState = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
    jump: false,
  })
  
  const rotation = useRef({ x: 0, y: 0 })
  const isLocked = useRef(false)

  // Handle pointer lock
  useEffect(() => {
    const canvas = document.querySelector("canvas")
    if (!canvas) return

    const handleClick = () => {
      canvas.requestPointerLock()
    }

    const handleLockChange = () => {
      isLocked.current = document.pointerLockElement === canvas
    }

    canvas.addEventListener("click", handleClick)
    document.addEventListener("pointerlockchange", handleLockChange)

    return () => {
      canvas.removeEventListener("click", handleClick)
      document.removeEventListener("pointerlockchange", handleLockChange)
    }
  }, [])

  // Handle mouse movement
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isLocked.current) return

      rotation.current.y -= e.movementX * sensitivity
      rotation.current.x -= e.movementY * sensitivity
      rotation.current.x = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, rotation.current.x))
    }

    document.addEventListener("mousemove", handleMouseMove)
    return () => document.removeEventListener("mousemove", handleMouseMove)
  }, [sensitivity])

  // Handle shooting
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (!isLocked.current) return
      if (e.button === 0) {
        onShoot()
      }
    }

    document.addEventListener("mousedown", handleMouseDown)
    return () => document.removeEventListener("mousedown", handleMouseDown)
  }, [onShoot])

  // Handle keyboard
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isLocked.current) return
      switch (e.code) {
        case "KeyW":
          moveState.current.forward = true
          break
        case "KeyS":
          moveState.current.backward = true
          break
        case "KeyA":
          moveState.current.left = true
          break
        case "KeyD":
          moveState.current.right = true
          break
        case "ShiftLeft":
          moveState.current.sprint = true
          break
        case "Space":
          moveState.current.jump = true
          break
      }
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case "KeyW":
          moveState.current.forward = false
          break
        case "KeyS":
          moveState.current.backward = false
          break
        case "KeyA":
          moveState.current.left = false
          break
        case "KeyD":
          moveState.current.right = false
          break
        case "ShiftLeft":
          moveState.current.sprint = false
          break
        case "Space":
          moveState.current.jump = false
          break
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("keyup", handleKeyUp)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("keyup", handleKeyUp)
    }
  }, [])

  // Ground check for jumping
  const isGrounded = useCallback(() => {
    if (!bodyRef.current) return false
    const origin = bodyRef.current.translation()
    const ray = new rapier.Ray(
      { x: origin.x, y: origin.y - 0.5, z: origin.z },
      { x: 0, y: -1, z: 0 }
    )
    const hit = world.castRay(ray, 0.6, true)
    return hit !== null
  }, [rapier, world])

  useFrame(() => {
    if (!bodyRef.current) return

    // Update camera rotation
    camera.rotation.order = "YXZ"
    camera.rotation.x = rotation.current.x
    camera.rotation.y = rotation.current.y

    // Get current velocity
    const velocity = bodyRef.current.linvel()

    // Calculate movement direction
    const direction = new THREE.Vector3()
    const frontVector = new THREE.Vector3(0, 0, Number(moveState.current.backward) - Number(moveState.current.forward))
    const sideVector = new THREE.Vector3(Number(moveState.current.left) - Number(moveState.current.right), 0, 0)

    direction
      .subVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(SPEED * (moveState.current.sprint ? SPRINT_MULTIPLIER : 1))
      .applyEuler(new THREE.Euler(0, rotation.current.y, 0))

    // Apply movement
    bodyRef.current.setLinvel({ x: direction.x, y: velocity.y, z: direction.z }, true)

    // Jump
    if (moveState.current.jump && isGrounded()) {
      bodyRef.current.setLinvel({ x: velocity.x, y: JUMP_FORCE, z: velocity.z }, true)
    }

    // Update camera position
    const position = bodyRef.current.translation()
    camera.position.set(position.x, position.y + 0.5, position.z)

    // Update store
    updatePlayerPosition([position.x, position.y, position.z])
    updatePlayerRotation([rotation.current.x, rotation.current.y])
  })

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={[0, 2, 10]}
      enabledRotations={[false, false, false]}
      linearDamping={0.5}
    >
      <CapsuleCollider args={[0.5, 0.4]} />
    </RigidBody>
  )
}
