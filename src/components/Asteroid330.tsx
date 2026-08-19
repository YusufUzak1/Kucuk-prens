import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface AsteroidProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

export default function Asteroid330({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.5;
  const lon = 2.0;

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
        angularRadius: 1.5 / r,
        label: 'geographer'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 5,
      dialogue: [
        { speaker: 'Coğrafyacı', text: "Ah! İşte bir kaşif!", speakerColor: '#cccccc' },
        { speaker: 'Küçük Prens', text: "Siz ne yapıyorsunuz o koca kitapla?", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Ben bir coğrafyacıyım. Denizlerin, nehirlerin, şehirlerin, dağların ve çöllerin yerini bilen bilim insanıyım.", speakerColor: '#cccccc' },
        { speaker: 'Küçük Prens', text: "Peki gezegeninizde okyanuslar var mı?", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Bunu bilemem.", speakerColor: '#cccccc' },
        { speaker: 'Küçük Prens', text: "Ama siz coğrafyacısınız!", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Evet, ama ben kaşif değilim. Gidip gezegenleri sayacak olanlar kaşiflerdir. Benim masamdan ayrılacak vaktim yok.", speakerColor: '#cccccc' }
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

      {/* Geographer's Setup */}
      <group position={position} quaternion={orientation}>
        {/* Huge Desk */}
        <mesh position={[0, 0.6, 1.2]} castShadow>
          <boxGeometry args={[3, 1.2, 1.5]} />
          <meshStandardMaterial color="#5c4033" />
        </mesh>
        
        {/* Giant Books */}
        <mesh position={[-0.5, 1.25, 1.0]} rotation={[0, 0.2, 0]} castShadow>
          <boxGeometry args={[0.8, 0.1, 0.6]} />
          <meshStandardMaterial color="#8b0000" />
        </mesh>
        <mesh position={[-0.5, 1.35, 1.05]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.8, 0.1, 0.6]} />
          <meshStandardMaterial color="#00008b" />
        </mesh>
        
        {/* An open map/paper */}
        <mesh position={[0.6, 1.21, 1.3]} rotation={[0, -0.1, 0]}>
          <boxGeometry args={[1, 0.01, 0.8]} />
          <meshStandardMaterial color="#f4a460" />
        </mesh>

        {/* Geographer sitting */}
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.9, 1.6, 0.7]} />
          <meshStandardMaterial color="#a9a9a9" />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 1.8, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>

        {/* Glasses (just a simple box acting as thick glasses) */}
        <mesh position={[0, 1.85, 0.3]} castShadow>
          <boxGeometry args={[0.5, 0.15, 0.05]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
      </group>
    </>
  );
}
