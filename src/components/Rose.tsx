import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

interface RoseProps {
  /** Position on or slightly above the spherical surface */
  latitude?: number; // radians or degrees
  longitude?: number;
}

export default function Rose({ latitude = 0.35, longitude = 0.5 }: RoseProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const { config } = usePlanet();

  // Compute exact position and upright orientation on the sphere
  const { position, orientation } = useMemo(() => {
    const lat = latitude;
    const lon = longitude;
    const r = config.radius;

    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );

    const normal = getSurfaceNormal(pos);
    // Arbitrary reference forward perpendicular to normal
    let forward = new THREE.Vector3(0, 0, 1);
    if (Math.abs(normal.dot(forward)) > 0.9) {
      forward = new THREE.Vector3(1, 0, 0);
    }
    forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();

    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [latitude, longitude]);

  // Gentle breathing light animation for the magical rose
  useFrame(({ clock }) => {
    if (lightRef.current) {
      const t = clock.getElapsedTime();
      lightRef.current.intensity = 1.0 + Math.sin(t * 2.5) * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={position} quaternion={orientation}>
      {/* --- Rose Aura Point Light --- */}
      <pointLight
        ref={lightRef}
        position={[0, 0.6, 0]}
        color="#ff7675"
        intensity={1.2}
        distance={3.5}
        decay={2}
      />

      {/* --- Floating Rose Petal Sparkles --- */}
      <Sparkles
        position={[0, 0.6, 0]}
        count={25}
        scale={[1.2, 1.2, 1.2]}
        size={2.5}
        speed={0.4}
        color="#ff7675"
        opacity={0.8}
      />

      {/* --- Wooden / Brass Base Tray --- */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.42, 0.46, 0.06, 32]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.6} metalness={0.2} />
      </mesh>
      {/* Gold Rim on Base */}
      <mesh position={[0, 0.06, 0]}>
        <torusGeometry args={[0.4, 0.02, 16, 32]} />
        <meshStandardMaterial color="#f1c40f" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* --- Glass Bell Jar (Cam Fanus) --- */}
      <group position={[0, 0.06, 0]}>
        {/* Glass Cylinder Body */}
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.8, 32, 1, true]} />
          <meshPhysicalMaterial
            color="#e0f7fa"
            transparent
            opacity={0.38}
            roughness={0.05}
            metalness={0.1}
            transmission={0.85}
            ior={1.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Glass Dome Top */}
        <mesh position={[0, 0.8, 0]}>
          <sphereGeometry args={[0.36, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshPhysicalMaterial
            color="#e0f7fa"
            transparent
            opacity={0.38}
            roughness={0.05}
            metalness={0.1}
            transmission={0.85}
            ior={1.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Glass Handle Knob */}
        <mesh position={[0, 1.18, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.6}
            roughness={0.1}
            metalness={0.2}
          />
        </mesh>
      </group>

      {/* --- The Rose Inside --- */}
      <group position={[0, 0.06, 0]}>
        {/* Stem */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.025, 0.55, 12]} />
          <meshStandardMaterial color="#2d863f" roughness={0.7} />
        </mesh>

        {/* Leaves */}
        <mesh position={[0.08, 0.22, 0]} rotation={[0.2, 0, -0.6]} castShadow>
          <coneGeometry args={[0.06, 0.16, 8]} />
          <meshStandardMaterial color="#3cb043" roughness={0.6} />
        </mesh>
        <mesh position={[-0.07, 0.32, 0.04]} rotation={[-0.3, 0.4, 0.7]} castShadow>
          <coneGeometry args={[0.05, 0.14, 8]} />
          <meshStandardMaterial color="#3cb043" roughness={0.6} />
        </mesh>

        {/* Rose Flower Head (Layered Petals) */}
        <group position={[0, 0.58, 0]} rotation={[0.1, 0.2, 0]}>
          {/* Inner Core */}
          <mesh castShadow>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color="#a7001e" roughness={0.4} />
          </mesh>

          {/* Layer 1 Petals */}
          {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
            <mesh
              key={`petal1-${i}`}
              position={[Math.cos(angle) * 0.05, 0.02, Math.sin(angle) * 0.05]}
              rotation={[0.3, angle, 0.4]}
              castShadow
            >
              <sphereGeometry args={[0.08, 12, 12, 0, Math.PI]} />
              <meshStandardMaterial color="#d61b3c" roughness={0.4} side={THREE.DoubleSide} />
            </mesh>
          ))}

          {/* Layer 2 Petals (Outer blooming) */}
          {[0.5, 2.0, 3.6, 5.2].map((angle, i) => (
            <mesh
              key={`petal2-${i}`}
              position={[Math.cos(angle) * 0.08, -0.01, Math.sin(angle) * 0.08]}
              rotation={[0.55, angle + 0.3, 0.6]}
              castShadow
            >
              <sphereGeometry args={[0.095, 12, 12, 0, Math.PI]} />
              <meshStandardMaterial color="#ff2d55" roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
          ))}

          {/* Outermost Petal */}
          <mesh position={[0.08, -0.03, -0.06]} rotation={[0.8, 1.2, 0.7]} castShadow>
            <sphereGeometry args={[0.1, 12, 12, 0, Math.PI]} />
            <meshStandardMaterial color="#ff4757" roughness={0.35} side={THREE.DoubleSide} />
          </mesh>
        </group>

        {/* Fallen Petal on the Tray */}
        <mesh
          position={[0.16, 0.01, 0.12]}
          rotation={[-Math.PI / 2 + 0.1, 0.2, 0.8]}
          scale={[1, 1.3, 0.2]}
        >
          <sphereGeometry args={[0.06, 12, 8]} />
          <meshStandardMaterial color="#d61b3c" roughness={0.5} />
        </mesh>
      </group>

      {/* --- The Windscreen / Paravan (Rüzgar Siperi) --- */}
      {/* Placed behind the rose to shield her from the chilly galactic winds */}
      <group position={[0, 0, -0.62]} rotation={[0, -0.15, 0]}>
        {/* Center Panel */}
        <group position={[0, 0.65, 0]}>
          {/* Frame */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.5, 1.3, 0.03]} />
            <meshStandardMaterial color="#d4a373" roughness={0.6} />
          </mesh>
          {/* Paper/Cloth Screen Inset */}
          <mesh position={[0, 0, 0.005]}>
            <planeGeometry args={[0.42, 1.18]} />
            <meshStandardMaterial color="#fefae0" roughness={0.8} />
          </mesh>
        </group>

        {/* Left Folding Panel */}
        <group position={[-0.24, 0, 0]} rotation={[0, 0.55, 0]}>
          <group position={[-0.23, 0.65, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.46, 1.3, 0.03]} />
              <meshStandardMaterial color="#d4a373" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <planeGeometry args={[0.38, 1.18]} />
              <meshStandardMaterial color="#fefae0" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Right Folding Panel */}
        <group position={[0.24, 0, 0]} rotation={[0, -0.55, 0]}>
          <group position={[0.23, 0.65, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.46, 1.3, 0.03]} />
              <meshStandardMaterial color="#d4a373" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <planeGeometry args={[0.38, 1.18]} />
              <meshStandardMaterial color="#fefae0" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
