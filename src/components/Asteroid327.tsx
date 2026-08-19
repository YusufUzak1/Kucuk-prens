import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface AsteroidProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

export default function Asteroid327({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = -0.5;
  const lon = 0.5;

  useEffect(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );

    onCollidersReady([
      {
        position: pos,
        angularRadius: 1.2 / r,
        label: 'drunkard'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Küçük Prens', text: "Ne yapıyorsun orada?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "İçiyorum.", speakerColor: '#8a2be2' },
        { speaker: 'Küçük Prens', text: "Neden içiyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "Unutmak için.", speakerColor: '#8a2be2' },
        { speaker: 'Küçük Prens', text: "Neyi unutmak için?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "Utandığımı unutmak için...", speakerColor: '#8a2be2' },
        { speaker: 'Küçük Prens', text: "Neden utanıyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "İçmekten!", speakerColor: '#8a2be2' }
      ]
    });

  }, [config.radius, onCollidersReady, setNpcConfig]);

  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );
    const normal = getSurfaceNormal(pos);
    const forward = new THREE.Vector3(0, 0, 1);
    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [config.radius]);

  return (
    <>
      <Planet />
      <Atmosphere />

      {/* Scattered Bottles */}
      <InstancedBottles radius={config.radius} centerLat={lat} centerLon={lon} />

      {/* Drunkard */}
      <group position={position} quaternion={orientation}>
        {/* Sitting body */}
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[0.6, 1.2, 0.6]} />
          <meshStandardMaterial color="#555555" />
        </mesh>
        
        {/* Head hanging down */}
        <mesh position={[0, 1.4, 0.2]} rotation={[0.4, 0, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>
      </group>
    </>
  );
}

function InstancedBottles({ radius, centerLat, centerLon }: { radius: number, centerLat: number, centerLon: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 60;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < count; i++) {
      // Scatter mostly around the drunkard
      const lat = centerLat + (Math.random() - 0.5) * 1.5;
      const lon = centerLon + (Math.random() - 0.5) * 1.5;
      
      const pos = new THREE.Vector3(
        radius * Math.cos(lat) * Math.sin(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.cos(lon)
      );

      const normal = getSurfaceNormal(pos);
      // Some bottles are standing, some are lying down
      let quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      
      if (Math.random() > 0.5) {
        // Lying down
        const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
        const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI);
        quat.multiply(spin).multiply(tilt);
      }
      
      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      dummy.scale.set(0.5, 0.5, 0.5);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [radius, centerLat, centerLon, dummy, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <cylinderGeometry args={[0.08, 0.12, 0.6, 8]} />
      <meshStandardMaterial color="#2e8b57" opacity={0.8} transparent roughness={0.1} />
    </instancedMesh>
  );
}
