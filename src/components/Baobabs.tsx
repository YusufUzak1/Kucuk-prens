import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

interface SproutProps {
  latitude: number;
  longitude: number;
  scale?: number;
  swaySpeed?: number;
}

function BaobabSprout({ latitude, longitude, scale = 1, swaySpeed = 2 }: SproutProps) {
  const { config } = usePlanet();
  const sproutGroupRef = useRef<THREE.Group>(null);

  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(latitude) * Math.sin(longitude),
      r * Math.sin(latitude),
      r * Math.cos(latitude) * Math.cos(longitude)
    );
    const normal = getSurfaceNormal(pos);
    let forward = new THREE.Vector3(0, 0, 1);
    if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
    forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [latitude, longitude]);

  // Living sway and creep animation
  useFrame(({ clock }) => {
    if (sproutGroupRef.current) {
      const t = clock.getElapsedTime() * swaySpeed;
      sproutGroupRef.current.rotation.z = Math.sin(t) * 0.1;
      sproutGroupRef.current.rotation.x = Math.cos(t * 0.7) * 0.07;
    }
  });

  return (
    <group position={position} quaternion={orientation} scale={scale}>
      {/* === Root Base Mound — earth cracking === */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.45, 0.12, 14]} />
        <meshStandardMaterial color="#4a3728" roughness={0.92} />
      </mesh>

      {/* Cracked soil ring around the base */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[0.5, 0.55, 0.02, 14]} />
        <meshStandardMaterial color="#6b5b44" roughness={0.95} transparent opacity={0.7} />
      </mesh>

      {/* Creeping Root Tendrils */}
      {[0, 1.5, 3.0, 4.5].map((ang, i) => (
        <mesh
          key={`root-${i}`}
          position={[Math.cos(ang) * 0.38, 0.03, Math.sin(ang) * 0.38]}
          rotation={[0.1, ang, 0]}
          castShadow
        >
          <boxGeometry args={[0.25, 0.05, 0.08]} />
          <meshStandardMaterial color="#5d4230" roughness={0.9} />
        </mesh>
      ))}

      {/* === Main Sprout — trunk and canopy === */}
      <group ref={sproutGroupRef} position={[0, 0.12, 0]}>
        {/* Thick young baobab trunk */}
        <mesh position={[0, 0.3, 0]} rotation={[0.08, 0, 0.04]} castShadow>
          <cylinderGeometry args={[0.1, 0.18, 0.6, 12]} />
          <meshStandardMaterial color="#6d4c2e" roughness={0.85} />
        </mesh>

        {/* Trunk bark texture rings */}
        {[0.18, 0.32, 0.46].map((h, i) => (
          <mesh key={`bark-${i}`} position={[0, h, 0]}>
            <torusGeometry args={[0.11 + i * 0.01, 0.015, 8, 16]} />
            <meshStandardMaterial color="#5a3d22" roughness={0.95} />
          </mesh>
        ))}

        {/* Branch 1 */}
        <mesh position={[0.1, 0.6, 0.05]} rotation={[0.35, 0.3, -0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.08, 0.3, 8]} />
          <meshStandardMaterial color="#7a5c3e" roughness={0.85} />
        </mesh>

        {/* Branch 2 */}
        <mesh position={[-0.08, 0.58, -0.06]} rotation={[-0.3, -0.3, 0.5]} castShadow>
          <cylinderGeometry args={[0.04, 0.08, 0.28, 8]} />
          <meshStandardMaterial color="#7a5c3e" roughness={0.85} />
        </mesh>

        {/* Branch 3 (smaller) */}
        <mesh position={[0.04, 0.64, -0.1]} rotation={[-0.5, 0.6, 0.2]} castShadow>
          <cylinderGeometry args={[0.03, 0.06, 0.22, 8]} />
          <meshStandardMaterial color="#7a5c3e" roughness={0.85} />
        </mesh>

        {/* === Canopy — dense threatening leaf clusters === */}
        {/* Main top cluster */}
        <mesh position={[0, 0.78, 0]} castShadow>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial color="#2d6b2e" roughness={0.55} />
        </mesh>

        {/* Left cluster */}
        <mesh position={[0.18, 0.72, 0.08]} castShadow>
          <sphereGeometry args={[0.18, 10, 10]} />
          <meshStandardMaterial color="#348735" roughness={0.55} />
        </mesh>

        {/* Right cluster */}
        <mesh position={[-0.15, 0.7, -0.1]} castShadow>
          <sphereGeometry args={[0.17, 10, 10]} />
          <meshStandardMaterial color="#3a9440" roughness={0.55} />
        </mesh>

        {/* Top small cluster */}
        <mesh position={[0.06, 0.9, -0.04]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#2e8030" roughness={0.55} />
        </mesh>

        {/* Growing tip (lighter green) */}
        <mesh position={[0, 0.98, 0]} castShadow>
          <coneGeometry args={[0.08, 0.15, 8]} />
          <meshStandardMaterial color="#68c96c" roughness={0.5} />
        </mesh>
      </group>

      {/* Threatening green glow spores */}
      <Sparkles
        position={[0, 0.6, 0]}
        count={10}
        scale={[0.8, 0.8, 0.8]}
        size={2.2}
        speed={0.35}
        color="#7bed7b"
        opacity={0.6}
      />
    </group>
  );
}

/**
 * Baobab Sprouts on Asteroid B-612 — must be pulled every morning!
 */
export default function Baobabs() {
  const { config } = usePlanet();
  const sproutLocations = useMemo(
    () => [
      { lat: 0.95, lon: -1.2, scale: 0.85, speed: 2.2 },
      { lat: -0.2, lon: -2.1, scale: 1.0, speed: 1.8 },
      { lat: -0.7, lon: 2.4, scale: 0.75, speed: 2.5 },
      { lat: 0.4, lon: -0.6, scale: 0.9, speed: 1.9 },
      { lat: -0.85, lon: -0.5, scale: 0.8, speed: 2.1 },
    ],
    []
  );

  return (
    <group>
      {sproutLocations.map((loc, idx) => (
        <BaobabSprout
          key={idx}
          latitude={loc.lat}
          longitude={loc.lon}
          scale={loc.scale}
          swaySpeed={loc.speed}
        />
      ))}
    </group>
  );
}
