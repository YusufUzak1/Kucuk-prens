import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import { Suspense, useRef, useMemo, useState, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import LittlePrinceModel from './LittlePrinceModel';

// ─── Mini-planet configuration for the landing screen ───────────────────────
const LANDING_PLANET_RADIUS = 3;

// ─── Colors ─────────────────────────────────────────────────────────────────
const SURFACE_GREEN = '#5fa66a';
const TEAL_BG = '#5aaca8';

// ─── Helpers ────────────────────────────────────────────────────────────────
function getSurfacePos(lat: number, lon: number, r: number): THREE.Vector3 {
  return new THREE.Vector3(
    r * Math.cos(lat) * Math.sin(lon),
    r * Math.sin(lat),
    r * Math.cos(lat) * Math.cos(lon)
  );
}

function getSurfaceNormal(pos: THREE.Vector3): THREE.Vector3 {
  return pos.clone().normalize();
}

function buildOrientation(normal: THREE.Vector3, forward: THREE.Vector3): THREE.Quaternion {
  const right = new THREE.Vector3().crossVectors(forward, normal).normalize();
  const correctedForward = new THREE.Vector3().crossVectors(normal, right).normalize();
  const m = new THREE.Matrix4().makeBasis(right, normal, correctedForward);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

function surfaceTransform(lat: number, lon: number, r: number) {
  const pos = getSurfacePos(lat, lon, r);
  const normal = getSurfaceNormal(pos);
  let forward = new THREE.Vector3(0, 0, 1);
  if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
  forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
  const quat = buildOrientation(normal, forward);
  return { position: pos, orientation: quat };
}

// ═══════════════════════════════════════════════════════════════════════════
// Mini-versions of the planet decorations (self-contained, no PlanetContext)
// ═══════════════════════════════════════════════════════════════════════════

/** Small toon planet sphere */
function LandingPlanet() {
  const gradientMap = useMemo(() => {
    const steps = 4;
    const data = new Uint8Array(steps);
    for (let i = 0; i < steps; i++) data[i] = Math.floor((i / (steps - 1)) * 255);
    const tex = new THREE.DataTexture(data, steps, 1, THREE.RedFormat);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.needsUpdate = true;
    return tex;
  }, []);

  return (
    <group>
      {/* Outline */}
      <mesh scale={1.006}>
        <sphereGeometry args={[LANDING_PLANET_RADIUS, 32, 32]} />
        <meshBasicMaterial color="#1a2e22" side={THREE.BackSide} />
      </mesh>
      {/* Surface */}
      <mesh receiveShadow castShadow>
        <sphereGeometry args={[LANDING_PLANET_RADIUS, 32, 32]} />
        <meshToonMaterial color={SURFACE_GREEN} gradientMap={gradientMap} />
      </mesh>
    </group>
  );
}

/** Mini tree on planet surface */
function MiniTree({ lat, lon, scale = 1 }: { lat: number; lon: number; scale?: number }) {
  const { position, orientation } = useMemo(() => surfaceTransform(lat, lon, LANDING_PLANET_RADIUS), [lat, lon]);
  return (
    <group position={position} quaternion={orientation} scale={scale * 0.35}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.2, 0.7, 10]} />
        <meshStandardMaterial color="#6a4e32" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <dodecahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#2e7d32" roughness={0.7} />
      </mesh>
      <mesh position={[-0.22, 1.1, 0.15]} castShadow>
        <dodecahedronGeometry args={[0.35, 1]} />
        <meshStandardMaterial color="#388e3c" roughness={0.7} />
      </mesh>
      <mesh position={[0.22, 1.0, -0.15]} castShadow>
        <dodecahedronGeometry args={[0.4, 1]} />
        <meshStandardMaterial color="#4caf50" roughness={0.7} />
      </mesh>
    </group>
  );
}

/** Mini rose with glass dome */
function MiniRose({ lat, lon }: { lat: number; lon: number }) {
  const { position, orientation } = useMemo(() => surfaceTransform(lat, lon, LANDING_PLANET_RADIUS), [lat, lon]);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.intensity = 0.8 + Math.sin(clock.getElapsedTime() * 2.5) * 0.25;
    }
  });

  return (
    <group position={position} quaternion={orientation} scale={0.35}>
      {/* Glow */}
      <pointLight ref={lightRef} position={[0, 0.6, 0]} color="#ff7675" intensity={0.8} distance={2.5} decay={2} />
      <Sparkles position={[0, 0.6, 0]} count={12} scale={[0.8, 0.8, 0.8]} size={2} speed={0.3} color="#ff7675" opacity={0.7} />

      {/* Base */}
      <mesh position={[0, 0.03, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.4, 0.05, 24]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.6} metalness={0.2} />
      </mesh>

      {/* Glass dome */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.7, 24, 1, true]} />
        <meshPhysicalMaterial color="#e0f7fa" transparent opacity={0.3} roughness={0.05} transmission={0.85} ior={1.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
        <meshPhysicalMaterial color="#e0f7fa" transparent opacity={0.3} roughness={0.05} transmission={0.85} ior={1.45} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>

      {/* Stem */}
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.018, 0.022, 0.5, 8]} />
        <meshStandardMaterial color="#2d863f" roughness={0.7} />
      </mesh>
      {/* Flower head */}
      <group position={[0, 0.58, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#a7001e" roughness={0.4} />
        </mesh>
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
          <mesh key={i} position={[Math.cos(angle) * 0.04, 0.015, Math.sin(angle) * 0.04]} rotation={[0.3, angle, 0.4]} castShadow>
            <sphereGeometry args={[0.065, 10, 10, 0, Math.PI]} />
            <meshStandardMaterial color="#d61b3c" roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
        ))}
        {[0.5, 2.0, 3.6, 5.2].map((angle, i) => (
          <mesh key={`o${i}`} position={[Math.cos(angle) * 0.06, -0.01, Math.sin(angle) * 0.06]} rotation={[0.55, angle + 0.3, 0.6]} castShadow>
            <sphereGeometry args={[0.075, 10, 10, 0, Math.PI]} />
            <meshStandardMaterial color="#ff2d55" roughness={0.35} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Mini volcano */
function MiniVolcano({ lat, lon, isActive = false }: { lat: number; lon: number; isActive?: boolean }) {
  const { position, orientation } = useMemo(() => surfaceTransform(lat, lon, LANDING_PLANET_RADIUS), [lat, lon]);
  return (
    <group position={position} quaternion={orientation} scale={0.3}>
      {/* Outer cone */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <coneGeometry args={[0.5, 0.38, 16]} />
        <meshStandardMaterial color="#6b4423" roughness={0.9} />
      </mesh>
      {/* Crater rim */}
      <mesh position={[0, 0.34, 0]}>
        <torusGeometry args={[0.18, 0.05, 10, 16]} />
        <meshStandardMaterial color="#4a3019" roughness={0.95} />
      </mesh>
      {/* Lava glow for active volcanoes */}
      {isActive && (
        <>
          <mesh position={[0, 0.34, 0]}>
            <circleGeometry args={[0.15, 16]} />
            <meshStandardMaterial color="#ff4500" emissive="#ff4500" emissiveIntensity={0.8} roughness={0.3} />
          </mesh>
          <pointLight position={[0, 0.5, 0]} color="#ff6600" intensity={0.5} distance={1.5} decay={2} />
        </>
      )}
    </group>
  );
}

/** Mini grass patches */
function MiniGrass() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 400;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    let seed = 42;
    const rng = () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); };

    for (let i = 0; i < count; i++) {
      const u = rng();
      const v = rng();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = LANDING_PLANET_RADIUS;
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
      const normal = getSurfaceNormal(pos);
      let forward = new THREE.Vector3(0, 0, 1);
      if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
      forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
      const quat = buildOrientation(normal, forward);
      const twist = new THREE.Quaternion().setFromAxisAngle(normal, rng() * Math.PI * 2);
      quat.multiply(twist);

      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      const s = 0.3 + rng() * 0.5;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <coneGeometry args={[0.04, 0.22, 4]} />
      <meshStandardMaterial color="#4caf50" roughness={0.8} />
    </instancedMesh>
  );
}

/** Character standing on top of the planet in idle pose */
function LandingCharacter() {
  const isMovingRef = useRef(false);
  const { position, orientation } = useMemo(() => {
    // Place at the very top of the planet
    const pos = new THREE.Vector3(0, LANDING_PLANET_RADIUS, 0);
    const normal = new THREE.Vector3(0, 1, 0);
    const forward = new THREE.Vector3(0, 0, -1);
    const quat = buildOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, []);

  return (
    <group position={position} quaternion={orientation}>
      <LittlePrinceModel isMovingRef={isMovingRef} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Rotating scene that contains all planet elements
// ═══════════════════════════════════════════════════════════════════════════

function RotatingPlanetScene() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15; // gentle slow rotation
    }
  });

  return (
    <group ref={groupRef}>
      <LandingPlanet />
      <MiniGrass />

      {/* Trees scattered around the planet */}
      <MiniTree lat={0.6} lon={1.0} scale={1.2} />
      <MiniTree lat={-0.4} lon={-1.2} scale={0.9} />
      <MiniTree lat={0.3} lon={2.5} scale={1.4} />
      <MiniTree lat={-0.7} lon={0.3} scale={1.0} />
      <MiniTree lat={0.1} lon={-2.3} scale={1.1} />

      {/* The Rose */}
      <MiniRose lat={0.5} lon={Math.PI} />

      {/* Volcanoes */}
      <MiniVolcano lat={-0.3} lon={0.7} isActive={true} />
      <MiniVolcano lat={0.8} lon={-0.8} isActive={false} />
      <MiniVolcano lat={-0.6} lon={-2.0} isActive={true} />

      {/* The Little Prince character standing on top */}
      <LandingCharacter />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Landing Screen Component
// ═══════════════════════════════════════════════════════════════════════════

interface LandingScreenProps {
  onEnter: () => void;
}

export default function LandingScreen({ onEnter }: LandingScreenProps) {
  const [fadeOut, setFadeOut] = useState(false);
  const [visible, setVisible] = useState(true);
  const [titleVisible, setTitleVisible] = useState(false);
  const [buttonVisible, setButtonVisible] = useState(false);

  // Staggered entrance animations
  useEffect(() => {
    const t1 = setTimeout(() => setTitleVisible(true), 600);
    const t2 = setTimeout(() => setButtonVisible(true), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleEnter = useCallback(() => {
    setFadeOut(true);
    setTimeout(() => {
      setVisible(false);
      onEnter();
    }, 1000);
  }, [onEnter]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: TEAL_BG,
        transition: 'opacity 1s ease-in-out',
        opacity: fadeOut ? 0 : 1,
        pointerEvents: fadeOut ? 'none' : 'auto',
      }}
    >
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ fov: 40, near: 0.1, far: 100, position: [0, 1.5, 12] }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Suspense fallback={null}>
          {/* Background color */}
          <color attach="background" args={[TEAL_BG]} />

          {/* Star particles */}
          <Sparkles count={80} scale={35} size={2.5} speed={0.2} opacity={0.45} color="#ffffff" />

          {/* Lighting */}
          <ambientLight intensity={0.5} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.2}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <directionalLight position={[-3, 4, -4]} intensity={0.4} color="#b0d4f1" />

          {/* The planet scene */}
          <RotatingPlanetScene />
        </Suspense>
      </Canvas>

      {/* ═══ HTML Overlay ═══ */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {/* Title */}
        <h1
          style={{
            fontFamily: "'Cinzel', 'Playfair Display', serif",
            fontSize: 'clamp(2.5rem, 7vw, 5.5rem)',
            fontWeight: 900,
            color: '#ffffff',
            textShadow: `
              0 2px 8px rgba(0,0,0,0.35),
              0 0 40px rgba(255,255,255,0.15),
              2px 2px 0px rgba(0,0,0,0.2)
            `,
            letterSpacing: '0.12em',
            lineHeight: 1.15,
            textAlign: 'center',
            margin: 0,
            padding: '0 20px',
            transform: titleVisible ? 'translateY(0)' : 'translateY(-30px)',
            opacity: titleVisible ? 1 : 0,
            transition: 'all 1.2s cubic-bezier(0.16, 1, 0.3, 1)',
            userSelect: 'none',
            // Position above the planet center
            marginTop: '-10vh',
          }}
        >
          KÜÇÜK
          <br />
          PRENS
        </h1>

        {/* Spacer to push button below */}
        <div style={{ flex: '0 0 35vh' }} />

        {/* Enter button */}
        <button
          onClick={handleEnter}
          style={{
            fontFamily: "'Cinzel', 'Playfair Display', serif",
            fontSize: 'clamp(1rem, 2.2vw, 1.4rem)',
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#4a3500',
            background: 'linear-gradient(180deg, #f5d76e 0%, #f0c040 50%, #e8a820 100%)',
            border: '2px solid rgba(255,255,255,0.4)',
            borderRadius: 8,
            padding: '14px 52px',
            cursor: 'pointer',
            boxShadow: `
              0 4px 16px rgba(0,0,0,0.2),
              inset 0 1px 2px rgba(255,255,255,0.4),
              0 0 20px rgba(245,215,110,0.3)
            `,
            transform: buttonVisible ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.9)',
            opacity: buttonVisible ? 1 : 0,
            transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            pointerEvents: 'auto',
            userSelect: 'none',
            position: 'relative',
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget;
            btn.style.transform = 'translateY(-2px) scale(1.05)';
            btn.style.boxShadow = `
              0 6px 24px rgba(0,0,0,0.25),
              inset 0 1px 2px rgba(255,255,255,0.5),
              0 0 30px rgba(245,215,110,0.5)
            `;
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget;
            btn.style.transform = 'translateY(0) scale(1)';
            btn.style.boxShadow = `
              0 4px 16px rgba(0,0,0,0.2),
              inset 0 1px 2px rgba(255,255,255,0.4),
              0 0 20px rgba(245,215,110,0.3)
            `;
          }}
        >
          GİRİŞ
        </button>
      </div>

      {/* Subtle vignette overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.15) 100%)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
