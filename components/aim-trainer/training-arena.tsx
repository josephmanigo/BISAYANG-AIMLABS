"use client";

import React from "react"

import { useRef, useEffect, useCallback, useState, Suspense, Component, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { useAimStore } from "@/lib/aim-store";
import { DIFFICULTY_SETTINGS, type Target } from "@/lib/aim-types";
import { PerformancePanel } from "./performance-panel";

// Arena boundaries
const ARENA_BOUNDS = {
  minX: -12,
  maxX: 12,
  minY: -4,
  maxY: 8,
  minZ: -35,
  maxZ: -12,
};

// Error boundary
class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { hasError: boolean }> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() { return this.state.hasError ? this.props.fallback : this.props.children; }
}

// First-Person Hand with Pistol
function FirstPersonHand({ isShooting }: { isShooting: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const recoilOffset = useRef(0);
  const bobTime = useRef(0);
  const swayX = useRef(0);
  const swayY = useRef(0);
  const lastMouseX = useRef(0);
  const lastMouseY = useRef(0);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const deltaX = camera.rotation.y - lastMouseX.current;
    const deltaY = camera.rotation.x - lastMouseY.current;
    lastMouseX.current = camera.rotation.y;
    lastMouseY.current = camera.rotation.x;

    swayX.current = THREE.MathUtils.lerp(swayX.current, deltaX * 1.2, 0.1);
    swayY.current = THREE.MathUtils.lerp(swayY.current, deltaY * 1.2, 0.1);

    bobTime.current += delta * 3;
    const bobY = Math.sin(bobTime.current) * 0.002;

    if (isShooting) recoilOffset.current = 0.03;
    recoilOffset.current = THREE.MathUtils.lerp(recoilOffset.current, 0, 0.2);

    groupRef.current.position.copy(camera.position);
    groupRef.current.quaternion.copy(camera.quaternion);

    const offset = new THREE.Vector3(0.18 - swayX.current * 0.2, -0.14 + bobY - swayY.current * 0.15, -0.32 - recoilOffset.current);
    offset.applyQuaternion(camera.quaternion);
    groupRef.current.position.add(offset);
    groupRef.current.rotateX(-recoilOffset.current * 3);
    groupRef.current.rotateZ(swayX.current * 0.3);
  });

  return (
    <group ref={groupRef}>
      {/* Hand */}
      <group position={[0.02, -0.03, 0.05]} rotation={[0.2, 0.15, 0.1]}>
        <mesh position={[0.03, -0.02, 0.12]}><boxGeometry args={[0.065, 0.045, 0.12]} /><meshStandardMaterial color="#d4a574" /></mesh>
        <mesh position={[0.02, 0, 0.04]}><boxGeometry args={[0.055, 0.035, 0.07]} /><meshStandardMaterial color="#d4a574" /></mesh>
        <group position={[0.04, 0.01, 0.02]} rotation={[0, 0.4, -0.3]}>
          <mesh><boxGeometry args={[0.018, 0.02, 0.035]} /><meshStandardMaterial color="#d4a574" /></mesh>
        </group>
        <group position={[0.015, -0.005, -0.02]} rotation={[0.6, 0, 0]}>
          <mesh><boxGeometry args={[0.014, 0.016, 0.03]} /><meshStandardMaterial color="#d4a574" /></mesh>
        </group>
        <group position={[0, -0.01, -0.01]} rotation={[0.8, 0, 0]}>
          <mesh><boxGeometry args={[0.013, 0.015, 0.032]} /><meshStandardMaterial color="#d4a574" /></mesh>
        </group>
        <group position={[-0.015, -0.01, -0.005]} rotation={[0.9, 0, 0]}>
          <mesh><boxGeometry args={[0.012, 0.014, 0.03]} /><meshStandardMaterial color="#d4a574" /></mesh>
        </group>
        <group position={[-0.028, -0.008, 0]} rotation={[0.85, 0, 0]}>
          <mesh><boxGeometry args={[0.01, 0.012, 0.025]} /><meshStandardMaterial color="#d4a574" /></mesh>
        </group>
      </group>

      {/* Pistol */}
      <group>
        <mesh position={[0, 0.015, -0.02]}><boxGeometry args={[0.028, 0.025, 0.12]} /><meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.3} /></mesh>
        <mesh position={[0, 0.015, -0.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.04, 8]} /><meshStandardMaterial color="#1a1a1a" metalness={0.9} /></mesh>
        <mesh position={[0, 0.032, -0.07]}><boxGeometry args={[0.004, 0.008, 0.004]} /><meshStandardMaterial color="#ff3333" emissive="#ff0000" emissiveIntensity={0.5} /></mesh>
        <mesh position={[0, -0.005, 0]}><boxGeometry args={[0.026, 0.018, 0.09]} /><meshStandardMaterial color="#333333" metalness={0.6} /></mesh>
        <mesh position={[0, -0.04, 0.025]} rotation={[0.15, 0, 0]}><boxGeometry args={[0.028, 0.055, 0.03]} /><meshStandardMaterial color="#2d2d2d" /></mesh>
        <mesh position={[0, -0.072, 0.025]}><boxGeometry args={[0.026, 0.008, 0.025]} /><meshStandardMaterial color="#1a1a1a" metalness={0.8} /></mesh>
      </group>

      {isShooting && (
        <group position={[0, 0.015, -0.13]}>
          <pointLight color="#ffaa00" intensity={5} distance={2} />
        </group>
      )}
      <pointLight color="#ffffff" intensity={0.2} distance={0.8} position={[0, 0.05, -0.05]} />
    </group>
  );
}

// FPS Camera
function FPSCamera({ sensitivity, onShoot, onHoldStart, onHoldEnd, isLocked, setIsLocked }: {
  sensitivity: number; onShoot: () => void; onHoldStart: () => void; onHoldEnd: () => void; isLocked: boolean; setIsLocked: (l: boolean) => void;
}) {
  const { camera, gl } = useThree();
  const rotationRef = useRef({ yaw: 0, pitch: 0 });

  useEffect(() => {
    const canvas = gl.domElement;

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      if (!isLocked) canvas.requestPointerLock();
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (isLocked && e.button === 0) {
        onShoot();
        onHoldStart();
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) onHoldEnd();
    };

    const handlePointerLockChange = () => setIsLocked(document.pointerLockElement === canvas);

    const handleMouseMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      const sens = (sensitivity || 5) * 0.002;
      rotationRef.current.yaw -= e.movementX * sens;
      rotationRef.current.pitch -= e.movementY * sens;
      rotationRef.current.pitch = Math.max(-Math.PI / 2.5, Math.min(Math.PI / 2.5, rotationRef.current.pitch));
      camera.rotation.order = "YXZ";
      camera.rotation.y = rotationRef.current.yaw;
      camera.rotation.x = rotationRef.current.pitch;
    };

    canvas.addEventListener("click", handleClick);
    canvas.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("pointerlockchange", handlePointerLockChange);
    document.addEventListener("mousemove", handleMouseMove);

    return () => {
      canvas.removeEventListener("click", handleClick);
      canvas.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      document.removeEventListener("mousemove", handleMouseMove);
    };
  }, [gl, sensitivity, onShoot, onHoldStart, onHoldEnd, isLocked, setIsLocked, camera]);

  return null;
}

// Cyan Target
function CyanTarget({ target, isAimed }: { target: Target; isAimed: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    let frame: number;
    const animate = () => {
      setScale((s) => s < 1 ? (frame = requestAnimationFrame(animate), Math.min(s + 0.2, 1)) : 1);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, []);

  useFrame((_, delta) => {
    if (!meshRef.current) return;

    if (target.velocity) {
      meshRef.current.position.x += target.velocity[0] * delta;
      meshRef.current.position.y += target.velocity[1] * delta;

      if (meshRef.current.position.x < ARENA_BOUNDS.minX || meshRef.current.position.x > ARENA_BOUNDS.maxX) {
        target.velocity[0] *= -1;
        meshRef.current.position.x = THREE.MathUtils.clamp(meshRef.current.position.x, ARENA_BOUNDS.minX, ARENA_BOUNDS.maxX);
      }
      if (meshRef.current.position.y < ARENA_BOUNDS.minY || meshRef.current.position.y > ARENA_BOUNDS.maxY) {
        target.velocity[1] *= -1;
        meshRef.current.position.y = THREE.MathUtils.clamp(meshRef.current.position.y, ARENA_BOUNDS.minY, ARENA_BOUNDS.maxY);
      }
    }

    meshRef.current.scale.setScalar(scale * target.size);
  });

  return (
    <mesh
      ref={meshRef}
      position={target.position}
      userData={{ targetId: target.id, spawnTime: target.spawnTime }}
    >
      <sphereGeometry args={[1, 24, 24]} />
      <meshStandardMaterial
        color={isAimed ? "#00ff88" : "#00d4ff"}
        emissive={isAimed ? "#00ff66" : "#0099cc"}
        emissiveIntensity={isAimed ? 0.5 : 0.2}
      />
    </mesh>
  );
}

// Plain Light Arena
function PlainArena() {
  return (
    <group>
      <mesh position={[0, -6, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#e8e8e8" />
      </mesh>
      <mesh position={[0, 14, -20]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[0, 4, -45]}>
        <planeGeometry args={[60, 25]} />
        <meshStandardMaterial color="#d0d0d0" />
      </mesh>
      <mesh position={[-20, 4, -20]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[60, 25]} />
        <meshStandardMaterial color="#dcdcdc" />
      </mesh>
      <mesh position={[20, 4, -20]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[60, 25]} />
        <meshStandardMaterial color="#dcdcdc" />
      </mesh>
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <directionalLight position={[-10, 15, -10]} intensity={0.5} />
    </group>
  );
}

// Crosshair
function Crosshair({ settings }: { settings: { crosshairStyle: string; crosshairSize: number; crosshairColor: string } }) {
  const { crosshairStyle, crosshairSize, crosshairColor } = settings;
  return (
    <div className="fixed top-1/2 left-1/2 pointer-events-none z-50" style={{ transform: "translate(-50%, -50%)" }}>
      {crosshairStyle === "dot" && (
        <div className="rounded-full" style={{ width: crosshairSize * 2, height: crosshairSize * 2, backgroundColor: crosshairColor }} />
      )}
      {crosshairStyle === "circle" && (
        <div className="rounded-full border-2" style={{ width: crosshairSize * 6, height: crosshairSize * 6, borderColor: crosshairColor }} />
      )}
      {(crosshairStyle === "cross" || crosshairStyle === "dynamic") && (
        <div className="relative" style={{ width: crosshairSize * 8, height: crosshairSize * 8 }}>
          <div className="absolute top-1/2 left-0 right-0" style={{ height: 2, backgroundColor: crosshairColor, transform: "translateY(-50%)" }} />
          <div className="absolute left-1/2 top-0 bottom-0" style={{ width: 2, backgroundColor: crosshairColor, transform: "translateX(-50%)" }} />
        </div>
      )}
    </div>
  );
}

// Game Controller
function GameController({ onHit, onMiss, isLocked, setIsLocked, setIsShooting }: {
  onHit: () => void; onMiss: () => void; isLocked: boolean; setIsLocked: (l: boolean) => void; setIsShooting: (s: boolean) => void;
}) {
  const { camera, scene } = useThree();
  const { targets, settings, isPlaying, isPaused, countdown, addTarget, removeTarget, recordHit, recordMiss, updateTimeElapsed, endGame } = useAimStore();

  const spawnTimerRef = useRef<NodeJS.Timeout | null>(null);
  const gameTimerRef = useRef<NodeJS.Timeout | null>(null);
  const trackingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const raycasterRef = useRef(new THREE.Raycaster());
  const [aimedTargetId, setAimedTargetId] = useState<string | null>(null);
  const isHoldingRef = useRef(false);
  const isAimingAtTargetRef = useRef(false);

  // Check if mode is tracking
  const isTrackingMode = settings.mode === "tracking";

  // Handle click/shoot for non-tracking modes
  const handleShoot = useCallback(() => {
    if (!isPlaying || isPaused || countdown !== null) return;
    if (isTrackingMode) return; // Tracking uses hold

    setIsShooting(true);
    setTimeout(() => setIsShooting(false), 50);

    raycasterRef.current.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycasterRef.current.intersectObjects(scene.children, true);

    let hit = false;
    for (const intersect of intersects) {
      const targetId = intersect.object.userData.targetId;
      if (targetId) {
        const spawnTime = intersect.object.userData.spawnTime || Date.now();
        removeTarget(targetId);
        recordHit(Date.now() - spawnTime);
        onHit();
        hit = true;
        break;
      }
    }
    if (!hit) { recordMiss(); onMiss(); }
  }, [isPlaying, isPaused, countdown, isTrackingMode, camera, scene, removeTarget, recordHit, recordMiss, onHit, onMiss, setIsShooting]);

  // Hold start - for tracking mode
  const handleHoldStart = useCallback(() => {
    isHoldingRef.current = true;
    if (isTrackingMode) {
      setIsShooting(true);
    }
  }, [isTrackingMode, setIsShooting]);

  // Hold end - for tracking mode
  const handleHoldEnd = useCallback(() => {
    isHoldingRef.current = false;
    if (isTrackingMode) {
      setIsShooting(false);
    }
  }, [isTrackingMode, setIsShooting]);

  // Check if aiming at target every frame
  useFrame(() => {
    if (!isPlaying || isPaused) return;

    raycasterRef.current.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycasterRef.current.intersectObjects(scene.children, true);

    let found = false;
    for (const intersect of intersects) {
      if (intersect.object.userData.targetId) {
        setAimedTargetId(intersect.object.userData.targetId);
        isAimingAtTargetRef.current = true;
        found = true;
        break;
      }
    }
    if (!found) {
      setAimedTargetId(null);
      isAimingAtTargetRef.current = false;
    }
  });

  // TRACKING MODE: Sample every 100ms while holding click
  // ON target = HIT (score +1), OFF target = MISS
  // Accuracy = hits / (hits + misses) * 100
  useEffect(() => {
    if (!isTrackingMode || !isPlaying || isPaused) {
      if (trackingTimerRef.current) clearInterval(trackingTimerRef.current);
      return;
    }

    trackingTimerRef.current = setInterval(() => {
      // Only count while user is holding click (actively tracking)
      if (isHoldingRef.current) {
        if (isAimingAtTargetRef.current) {
          // Crosshair IS on the target circle = HIT (+1 score like Aimlabs)
          recordHit(100); // Use 100 for normal reaction time scoring
        } else {
          // Crosshair is OUTSIDE the target circle = MISS
          recordMiss();
        }
      }
      // Not holding = not tracking, don't record anything
    }, 100); // Sample 10 times per second (cleaner scoring)

    return () => {
      if (trackingTimerRef.current) clearInterval(trackingTimerRef.current);
    };
  }, [isTrackingMode, isPlaying, isPaused, recordHit, recordMiss]);

  // Spawn target
  const spawnTarget = useCallback(() => {
    if (!isPlaying || isPaused || countdown !== null) return;

    const diffSettings = DIFFICULTY_SETTINGS[settings.difficulty];
    const id = Math.random().toString(36).substr(2, 9);

    const x = ARENA_BOUNDS.minX + Math.random() * (ARENA_BOUNDS.maxX - ARENA_BOUNDS.minX);
    const y = ARENA_BOUNDS.minY + Math.random() * (ARENA_BOUNDS.maxY - ARENA_BOUNDS.minY);
    const z = ARENA_BOUNDS.minZ + Math.random() * (ARENA_BOUNDS.maxZ - ARENA_BOUNDS.minZ);

    const velocity: [number, number, number] = isTrackingMode
      ? [(Math.random() - 0.5) * settings.targetSpeed * 2.5, (Math.random() - 0.5) * settings.targetSpeed * 2, 0]
      : [0, 0, 0];

    addTarget({
      id,
      position: [x, y, z],
      size: diffSettings.targetSize * 1.3,
      velocity,
      spawnTime: Date.now(),
      lifetime: diffSettings.lifetime,
      hit: false,
      isActive: true,
    });

    // Auto-remove for non-tracking modes
    if (!isTrackingMode) {
      setTimeout(() => {
        const t = useAimStore.getState().targets.find((t) => t.id === id);
        if (t && !t.hit) { removeTarget(id); recordMiss(); }
      }, diffSettings.lifetime);
    }
  }, [isPlaying, isPaused, countdown, settings, isTrackingMode, addTarget, removeTarget, recordMiss]);

  // Spawn loop - MAX 3 targets for non-tracking, 1 for tracking
  useEffect(() => {
    if (!isPlaying || isPaused || countdown !== null) return;

    const diffSettings = DIFFICULTY_SETTINGS[settings.difficulty];
    const maxTargets = isTrackingMode ? 1 : Math.min(settings.targetCount, 3); // Max 3 targets

    // Initial spawn - only spawn up to max
    const currentCount = useAimStore.getState().targets.length;
    const toSpawn = Math.max(0, maxTargets - currentCount);
    for (let i = 0; i < toSpawn; i++) {
      setTimeout(() => {
        if (useAimStore.getState().targets.length < maxTargets) {
          spawnTarget();
        }
      }, i * 200);
    }

    // Continuous spawn to maintain target count
    const spawnRate = isTrackingMode ? 8000 : Math.max(diffSettings.spawnRate, 800);
    spawnTimerRef.current = setInterval(() => {
      const current = useAimStore.getState().targets;
      if (current.length < maxTargets) {
        spawnTarget();
      }
    }, spawnRate);

    return () => { if (spawnTimerRef.current) clearInterval(spawnTimerRef.current); };
  }, [isPlaying, isPaused, countdown, isTrackingMode, settings.targetCount, settings.difficulty, spawnTarget]);

  // Game timer
  useEffect(() => {
    if (!isPlaying || isPaused || countdown !== null) return;
    startTimeRef.current = Date.now();

    gameTimerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      updateTimeElapsed(elapsed);
      if (elapsed >= settings.duration) endGame();
    }, 100);

    return () => { if (gameTimerRef.current) clearInterval(gameTimerRef.current); };
  }, [isPlaying, isPaused, countdown, settings.duration, updateTimeElapsed, endGame]);

  return (
    <>
      <PlainArena />
      <FPSCamera
        sensitivity={settings.sensitivity || 5}
        onShoot={handleShoot}
        onHoldStart={handleHoldStart}
        onHoldEnd={handleHoldEnd}
        isLocked={isLocked}
        setIsLocked={setIsLocked}
      />
      {targets.map((t) => <CyanTarget key={t.id} target={t} isAimed={aimedTargetId === t.id} />)}
      {countdown !== null && (
        <Text position={[0, 2, -15]} fontSize={4} color="#00aaff" anchorX="center" anchorY="middle">{countdown}</Text>
      )}
    </>
  );
}

export function TrainingArena() {
  const { isPlaying, isPaused, pauseGame, resumeGame, endGame, currentStats, settings, targets } = useAimStore();
  const [showHit, setShowHit] = useState(false);
  const [showMiss, setShowMiss] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [lastShot, setLastShot] = useState<number | null>(null);
  const [isShooting, setIsShooting] = useState(false);

  useEffect(() => {
    const onChange = () => setIsLocked(document.pointerLockElement === document.querySelector("canvas"));
    document.addEventListener("pointerlockchange", onChange);
    return () => document.removeEventListener("pointerlockchange", onChange);
  }, []);

  const onHit = () => { setShowHit(true); setLastShot(performance.now()); setTimeout(() => setShowHit(false), 60); };
  const onMiss = () => { setShowMiss(true); setLastShot(performance.now()); setTimeout(() => setShowMiss(false), 60); };

  const timeLeft = Math.max(0, settings.duration - currentStats.timeElapsed);
  const isTrackingMode = settings.mode === "tracking";

  return (
    <div className="w-full h-screen relative overflow-hidden bg-gray-100">
      <CanvasErrorBoundary fallback={<div className="w-full h-full flex items-center justify-center"><p>WebGL Error</p></div>}>
        <Suspense fallback={<div className="w-full h-full flex items-center justify-center"><div className="w-10 h-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>}>
          <Canvas
            camera={{ position: [0, 2, 5], fov: 75, near: 0.01, far: 150 }}
            style={{ cursor: isLocked ? "none" : "pointer" }}
            gl={{ antialias: true }}
            onCreated={({ gl }) => gl.setClearColor("#f0f0f0")}
          >
            <GameController onHit={onHit} onMiss={onMiss} isLocked={isLocked} setIsLocked={setIsLocked} setIsShooting={setIsShooting} />
            <FirstPersonHand isShooting={isShooting} />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>

      {isLocked && <Crosshair settings={settings} />}

      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 cursor-pointer" onClick={() => document.querySelector("canvas")?.requestPointerLock()}>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-blue-500 flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M12 2v4m0 12v4M2 12h4m12 0h4" /></svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">BISAYANG AIMLABS</h2>
            <p className="text-gray-600 mb-1">Click to Start</p>
            <p className="text-sm text-gray-500">
              {isTrackingMode ? "Hold click and track the target!" : "Click on targets to score!"}
            </p>
          </div>
        </div>
      )}

      {/* HUD */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center bg-white/90 rounded-lg shadow-lg overflow-hidden">
          <div className="px-5 py-2 border-r border-gray-200">
            <span className="text-xs text-gray-500 uppercase">Score</span>
            <p className="text-xl font-bold text-gray-800 font-mono">{currentStats.score}</p>
          </div>
          <div className="px-5 py-2 border-r border-gray-200">
            <span className="text-xs text-gray-500 uppercase">Time</span>
            <p className={`text-xl font-bold font-mono ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-800'}`}>
              {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
            </p>
          </div>
          <div className="px-5 py-2">
            <span className="text-xs text-gray-500 uppercase">Accuracy</span>
            <p className="text-xl font-bold text-gray-800 font-mono">{currentStats.accuracy.toFixed(1)}%</p>
          </div>
        </div>

        <div className="absolute top-4 right-4 flex gap-2 pointer-events-auto">
          <button onClick={() => { document.exitPointerLock(); isPaused ? resumeGame() : pauseGame(); }} className="px-4 py-2 bg-white rounded shadow text-gray-700 hover:bg-gray-100">
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button onClick={() => { document.exitPointerLock(); endGame(); }} className="px-4 py-2 bg-red-500 rounded shadow text-white hover:bg-red-600">
            End
          </button>
        </div>

        <div className="absolute bottom-4 left-4 bg-white/90 rounded-lg px-4 py-2 shadow text-sm text-gray-600">
          <span>Hits: <span className="text-green-600 font-mono font-bold">{currentStats.hits}</span></span>
          <span className="ml-4">Misses: <span className="text-red-500 font-mono font-bold">{currentStats.misses}</span></span>
          <span className="ml-4">Mode: <span className="text-blue-600 capitalize font-semibold">{settings.mode}</span></span>
        </div>

        <PerformancePanel targetCount={targets.length} isPlaying={isPlaying && isLocked} lastShotTime={lastShot} />

        {showHit && <div className="absolute inset-0 border-4 border-green-400 pointer-events-none" />}
        {showMiss && <div className="absolute inset-0 border-4 border-red-400 pointer-events-none" />}

        {isTrackingMode && isLocked && (
          <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-white/95 rounded-lg px-4 py-2 shadow">
            <p className="text-sm text-gray-700 text-center font-medium">🎯 Hold click and keep crosshair on target! Off target = Miss</p>
          </div>
        )}
      </div>
    </div>
  );
}
