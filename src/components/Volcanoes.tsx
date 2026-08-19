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
    const r = PLANET_RADIUS;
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

  useFrame(({ clock }) => {
    if (lightRef.current && isActive) {
      const t = clock.getElapsedTime() * 4;
      lightRef.current.intensity = 1.8 + Math.sin(t) * 0.6 + Math.sin(t * 2.3) * 0.3;
    }
  });

  return (
    <group position={position} quaternion={orientation} scale={scale}>

      {/* === Volcanic Mountain Base — layered rocky cone === */}
      {/* Bottom wide base with rougher rock texture */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.95, 1.5, 0.4, 18]} />
        <meshStandardMaterial color={isActive ? '#3d3d3d' : '#4a4a4a'} roughness={0.92} />
      </mesh>

      {/* Mid layer with slightly different rock color */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.65, 1.0, 0.5, 16]} />
        <meshStandardMaterial
          color={isActive ? '#514b47' : '#5a5550'}
          roughness={0.88}
        />
      </mesh>

      {/* Upper cone section */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.5, 0.7, 0.35, 14]} />
        <meshStandardMaterial
          color={isActive ? '#4a4340' : '#555050'}
          roughness={0.85}
        />
      </mesh>

      {/* === Crater Rim — thicker and textured === */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <torusGeometry args={[0.47, 0.1, 14, 28]} />
        <meshStandardMaterial
          color={isActive ? '#3a2e28' : '#4e4844'}
          roughness={0.9}
        />
      </mesh>

      {/* Irregular rock bumps around the crater rim */}
      {[0, 1.2, 2.5, 3.8, 5.1].map((ang, i) => (
        <mesh
          key={`bump-${i}`}
          position={[Math.cos(ang) * 0.52, 1.05 + Math.sin(ang * 3) * 0.04, Math.sin(ang) * 0.52]}
          castShadow
        >
          <sphereGeometry args={[0.08 + Math.sin(i * 2.1) * 0.03, 8, 8]} />
          <meshStandardMaterial color="#3a3230" roughness={0.95} />
        </mesh>
      ))}

      {/* === Inside the Crater: Magma Pool or Cooled Rock === */}
      <mesh position={[0, 0.95, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 24]} />
        <meshStandardMaterial
          color={isActive ? '#ff3838' : '#2d2d2d'}
          emissive={isActive ? '#ff6348' : '#000000'}
          emissiveIntensity={isActive ? 1.2 : 0}
          roughness={isActive ? 0.2 : 0.9}
        />
      </mesh>

      {/* === Active Volcano Effects === */}
      {isActive && (
        <>
          {/* Core magma glow */}
          <pointLight
            ref={lightRef}
            position={[0, 1.2, 0]}
            color="#ff6b35"
            intensity={2.0}
            distance={6.0}
            decay={2}
          />

          {/* Fire embers shooting up */}
          <Sparkles
            position={[0, 1.3, 0]}
            count={28}
            scale={[1.0, 1.8, 1.0]}
            size={3.5}
            speed={0.8}
            color="#ff4500"
            opacity={0.95}
          />

          {/* Warm orange glow sparks */}
          <Sparkles
            position={[0, 1.1, 0]}
            count={18}
            scale={[0.8, 0.6, 0.8]}
            size={2.5}
            speed={0.5}
            color="#ffa502"
            opacity={0.85}
          />

          {/* Rising smoke/steam column */}
          <Sparkles
            position={[0, 2.0, 0]}
            count={20}
            scale={[1.5, 2.5, 1.5]}
            size={5.0}
            speed={0.25}
            color="#b0b0b0"
            opacity={0.45}
          />
        </>
      )}

      {/* === Cooking Pot on active volcano === */}
      {hasCookingPot && isActive && (
        <group position={[0.3, 1.08, 0.15]} scale={0.8}>
          {/* Pot body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.2, 0.17, 0.25, 16]} />
            <meshStandardMaterial color="#8e2323" metalness={0.75} roughness={0.25} />
          </mesh>
          {/* Pot lid */}
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.38]} />
            <meshStandardMaterial color="#a83232" metalness={0.7} roughness={0.25} />
          </mesh>
          {/* Lid handle knob */}
          <mesh position={[0, 0.21, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color="#f1c40f" metalness={0.85} roughness={0.15} />
          </mesh>
          {/* Side handles */}
          {[0, Math.PI].map((ang, i) => (
            <mesh key={i} position={[Math.cos(ang) * 0.24, 0.06, Math.sin(ang) * 0.24]} rotation={[0, ang + Math.PI / 2, 0]}>
              <torusGeometry args={[0.05, 0.015, 8, 12, Math.PI]} />
              <meshStandardMaterial color="#2c3e50" roughness={0.4} metalness={0.6} />
            </mesh>
          ))}
          {/* Cooking steam */}
          <Sparkles
            position={[0, 0.4, 0]}
            count={12}
            scale={[0.4, 0.8, 0.4]}
            size={3.0}
            speed={0.6}
            color="#ffffff"
            opacity={0.55}
          />
        </group>
      )}

      {/* === Extinct volcano: cleaning broom left by Little Prince === */}
      {!isActive && (
        <group position={[0.4, 0.5, 0.2]} rotation={[0.3, 0.5, -0.7]}>
          {/* Broom handle */}
          <mesh castShadow>
            <cylinderGeometry args={[0.025, 0.02, 1.0, 8]} />
            <meshStandardMaterial color="#c4a56a" roughness={0.8} />
          </mesh>
          {/* Broom bristles */}
          <mesh position={[0, -0.52, 0]}>
            <coneGeometry args={[0.1, 0.2, 10]} />
            <meshStandardMaterial color="#8a7045" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * 3 Volcanoes of Asteroid B-612
 */
export default function Volcanoes() {
  return (
    <group>
      <SingleVolcano latitude={0.75} longitude={1.1} isActive={true} hasCookingPot={true} scale={0.9} />
      <SingleVolcano latitude={0.25} longitude={2.6} isActive={true} hasCookingPot={false} scale={0.82} />
      <SingleVolcano latitude={-0.5} longitude={0.85} isActive={false} hasCookingPot={false} scale={0.78} />
    </group>
  );
}
