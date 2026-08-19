import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';

interface Asteroid325Props {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

export default function Asteroid325({ onCollidersReady }: Asteroid325Props) {
  const { config, setNpcConfig } = usePlanet();

  // Position the King at the "north pole"
  const kingLat = Math.PI / 2;
  const kingLon = 0;

  useEffect(() => {
    // 1 collider for the King's throne
    const r = config.radius;
    const kingPos = new THREE.Vector3(
      r * Math.cos(kingLat) * Math.sin(kingLon),
      r * Math.sin(kingLat),
      r * Math.cos(kingLat) * Math.cos(kingLon)
    );

    onCollidersReady([
      {
        position: kingPos,
        angularRadius: 1.5 / r,
        label: 'king-throne'
      }
    ]);

    setNpcConfig({
      position: kingPos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Kral', text: "Ah! İşte bir tebaa!", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Beni daha önce hiç görmedin ki, kim olduğumu nereden biliyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'Kral', text: "Krallar için dünya çok basittir. Bütün insanlar onların tebaasıdır.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Peki neye hükmediyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'Kral', text: "Her şeye! Yıldızlara, gezegenlere, her şeye...", speakerColor: '#ffd700' }
      ]
    });

  }, [config.radius, onCollidersReady, setNpcConfig]);

  // Orientation for the King's mesh
  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(kingLat) * Math.sin(kingLon),
      r * Math.sin(kingLat),
      r * Math.cos(kingLat) * Math.cos(kingLon)
    );
    const normal = getSurfaceNormal(pos);
    const forward = new THREE.Vector3(0, 0, 1);
    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [config.radius]);

  return (
    <>
      <Planet />

      {/* The Ermine Robe Covering the planet (just a slightly larger sphere with white/black spots) */}
      <mesh scale={1.01}>
        <sphereGeometry args={[config.radius, 64, 64]} />
        {/* Simple material for ermine (white with slight roughness) */}
        <meshStandardMaterial color="#ffffff" roughness={0.9} />
      </mesh>
      
      {/* Black ermine spots scattered */}
      <InstancedSpots radius={config.radius * 1.015} />

      {/* The King and Throne */}
      <group position={position} quaternion={orientation}>
        {/* Throne */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1.5, 1, 1.5]} />
          <meshStandardMaterial color="#8b0000" />
        </mesh>
        <mesh position={[0, 1.5, -0.6]} castShadow>
          <boxGeometry args={[1.5, 2, 0.3]} />
          <meshStandardMaterial color="#8b0000" />
        </mesh>

        {/* King */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.3, 1, 16]} />
          <meshStandardMaterial color="#ff0000" />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 2.2, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>

        {/* Crown */}
        <mesh position={[0, 2.6, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.25, 0.3, 8]} />
          <meshStandardMaterial color="#ffd700" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </>
  );
}

// Helper to scatter black spots (ermine tails) on the robe
function InstancedSpots({ radius }: { radius: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 100;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      
      const pos = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );

      const normal = getSurfaceNormal(pos);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      
      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [radius, dummy, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <coneGeometry args={[0.08, 0.2, 4]} />
      <meshBasicMaterial color="#111111" />
    </instancedMesh>
  );
}
