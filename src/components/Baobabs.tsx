import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { PLANET_RADIUS } from '../constants';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

interface SproutProps {
  latitude: number;
  longitude: number;
  scale?: number;
  swaySpeed?: number;
}

function BaobabSprout({ latitude, longitude, scale = 1, swaySpeed = 2 }: SproutProps) {
  const sproutGroupRef = useRef<THREE.Group>(null);

  const { position, orientation } = useMemo(() => {
    const lat = latitude;
    const lon = longitude;
    const r = PLANET_RADIUS;

    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );

    const normal = getSurfaceNormal(pos);
    let forward = new THREE.Vector3(0, 0, 1);
    if (Math.abs(normal.dot(forward)) > 0.9) {
      forward = new THREE.Vector3(1, 0, 0);
    }
    forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();

    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [latitude, longitude]);

  // Subtle living sway animation for the invasive sprout
  useFrame(({ clock }) => {
    if (sproutGroupRef.current) {
      const t = clock.getElapsedTime() * swaySpeed;
      sproutGroupRef.current.rotation.z = Math.sin(t) * 0.08;
      sproutGroupRef.current.rotation.x = Math.cos(t * 0.8) * 0.06;
    }
  });

  return (
    <group position={position} quaternion={orientation} scale={scale}>
      {/* Root Base Mound */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.35, 0.08, 12]} />
        <meshStandardMaterial color="#533c2a" roughness={0.9} />
      </mesh>

      {/* Creeping Root Tendrils burrowing into the planet crust */}
      {[0, 2.1, 4.2].map((ang, i) => (
        <mesh
          key={i}
          position={[Math.cos(ang) * 0.28, 0.02, Math.sin(ang) * 0.28]}
          rotation={[0, ang, 0]}
          castShadow
        >
          <boxGeometry args={[0.2, 0.04, 0.08]} />
          <meshStandardMaterial color="#6e4d34" roughness={0.9} />
        </mesh>
      ))}

      {/* Main Sprout Stem & Foliage Group */}
      <group ref={sproutGroupRef} position={[0, 0.08, 0]}>
        {/* Curving Baobab Young Stem */}
        <mesh position={[0, 0.25, 0]} rotation={[0.1, 0, 0.05]} castShadow>
          <cylinderGeometry args={[0.08, 0.14, 0.5, 12]} />
          <meshStandardMaterial color="#795548" roughness={0.8} />
        </mesh>

        {/* Upper Branches */}
        <mesh position={[0.07, 0.52, 0.03]} rotation={[0.4, 0.2, -0.3]} castShadow>
          <cylinderGeometry args={[0.04, 0.07, 0.25, 8]} />
          <meshStandardMaterial color="#8d6e63" roughness={0.8} />
        </mesh>
        <mesh position={[-0.06, 0.5, -0.04]} rotation={[-0.3, -0.2, 0.4]} castShadow>
          <cylinderGeometry args={[0.04, 0.07, 0.24, 8]} />
          <meshStandardMaterial color="#8d6e63" roughness={0.8} />
        </mesh>

        {/* Fresh Invasive Baobab Leaves */}
        <mesh position={[0.12, 0.65, 0.06]} castShadow>
          <sphereGeometry args={[0.15, 10, 10]} />
          <meshStandardMaterial color="#2e7d32" roughness={0.6} />
        </mesh>
        <mesh position={[-0.1, 0.63, -0.07]} castShadow>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshStandardMaterial color="#388e3c" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#43a047" roughness={0.6} />
        </mesh>
      </group>

      {/* Little spore indicator sparkles */}
      <Sparkles
        position={[0, 0.5, 0]}
        count={6}
        scale={[0.6, 0.6, 0.6]}
        size={2.0}
        speed={0.3}
        color="#81c784"
        opacity={0.6}
      />
    </group>
  );
}

/**
 * Baobab Sprouts scattered on the planet surface.
 * The Little Prince must weed these out every morning to protect his tiny asteroid!
 */
export default function Baobabs() {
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
