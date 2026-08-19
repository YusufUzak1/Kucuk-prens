import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { PLANET_RADIUS } from '../constants';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

interface VolcanoProps {
  latitude: number;
  longitude: number;
  isActive: boolean;
  hasCookingPot?: boolean;
  scale?: number;
}

function SingleVolcano({ latitude, longitude, isActive, hasCookingPot = false, scale = 1 }: VolcanoProps) {
  const lightRef = useRef<THREE.PointLight>(null);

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

  // Gentle magma bubbling light flicker for active volcanoes
  useFrame(({ clock }) => {
    if (lightRef.current && isActive) {
      const t = clock.getElapsedTime() * 4;
      lightRef.current.intensity = 1.2 + Math.sin(t) * 0.4 + Math.sin(t * 2.3) * 0.2;
    }
  });

  return (
    <group position={position} quaternion={orientation} scale={scale}>
      {/* Mountain Base Cone with truncated crater top */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 1.2, 0.8, 16]} />
        <meshStandardMaterial
          color={isActive ? '#4b4b4b' : '#3d3d3d'}
          roughness={0.85}
          metalness={0.1}
        />
      </mesh>

      {/* Crater Rim */}
      <mesh position={[0, 0.8, 0]} castShadow>
        <torusGeometry args={[0.48, 0.08, 12, 24]} />
        <meshStandardMaterial color="#2f3542" roughness={0.8} />
      </mesh>

      {/* Inside the Crater: Magma or Cooled Rock */}
      <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.44, 24]} />
        <meshStandardMaterial
          color={isActive ? '#ff4757' : '#1e272e'}
          emissive={isActive ? '#ff6348' : '#000000'}
          emissiveIntensity={isActive ? 0.9 : 0}
          roughness={isActive ? 0.3 : 0.9}
        />
      </mesh>

      {/* Active Volcano Effects: Fire Glow, Sparks & Rising Cooking Smoke */}
      {isActive && (
        <>
          <pointLight
            ref={lightRef}
            position={[0, 1.0, 0]}
            color="#ff7f50"
            intensity={1.4}
            distance={5.0}
            decay={2}
          />
          {/* Fire embers */}
          <Sparkles
            position={[0, 1.1, 0]}
            count={20}
            scale={[0.8, 1.2, 0.8]}
            size={3.0}
            speed={0.6}
            color="#ffa502"
            opacity={0.9}
          />
          {/* Rising warm smoke */}
          <Sparkles
            position={[0, 1.6, 0]}
            count={15}
            scale={[1.2, 1.8, 1.2]}
            size={4.0}
            speed={0.3}
            color="#ced6e0"
            opacity={0.5}
          />
        </>
      )}

      {/* Breakfast Cooking Pot (Little Prince's breakfast heater on the active volcano) */}
      {hasCookingPot && isActive && (
        <group position={[0.2, 0.84, 0.1]} scale={0.7}>
          {/* Pot Body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.18, 0.16, 0.22, 16]} />
            <meshStandardMaterial color="#c0392b" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Pot Lid */}
          <mesh position={[0, 0.12, 0]}>
            <sphereGeometry args={[0.18, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
            <meshStandardMaterial color="#e74c3c" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Lid Handle */}
          <mesh position={[0, 0.19, 0]}>
            <sphereGeometry args={[0.035, 12, 12]} />
            <meshStandardMaterial color="#f1c40f" metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Pot Handle */}
          <mesh position={[-0.22, 0.04, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
            <meshStandardMaterial color="#2c3e50" roughness={0.5} />
          </mesh>
          {/* Cooking Steam */}
          <Sparkles
            position={[0, 0.3, 0]}
            count={8}
            scale={[0.3, 0.6, 0.3]}
            size={2.5}
            speed={0.5}
            color="#ffffff"
            opacity={0.6}
          />
        </group>
      )}
    </group>
  );
}

/**
 * The 3 Iconic Volcanoes of Asteroid B-612:
 * - 2 Active volcanoes (used for cooking breakfast & heating food)
 * - 1 Extinct volcano (cleaned regularly "just in case")
 */
export default function Volcanoes() {
  return (
    <group>
      {/* 1. Active Volcano (with Little Prince's breakfast pot on top) */}
      <SingleVolcano
        latitude={0.75}
        longitude={1.1}
        isActive={true}
        hasCookingPot={true}
        scale={0.9}
      />

      {/* 2. Active Volcano (second glowing active volcano) */}
      <SingleVolcano
        latitude={0.25}
        longitude={2.6}
        isActive={true}
        hasCookingPot={false}
        scale={0.82}
      />

      {/* 3. Extinct Volcano (cleaned regularly "just in case") */}
      <SingleVolcano
        latitude={-0.5}
        longitude={0.85}
        isActive={false}
        hasCookingPot={false}
        scale={0.78}
      />
    </group>
  );
}
