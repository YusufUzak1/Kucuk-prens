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

export default function Asteroid329({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 1.0;
  const lon = 0;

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
        angularRadius: 1.0 / r,
        label: 'lamplighter'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 3.5,
      dialogue: [
        { speaker: 'Fenerci', text: "Günaydın.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Günaydın. Fenerini neden söndürdün?", speakerColor: '#4dabf7' },
        { speaker: 'Fenerci', text: "Talimat böyle. İyi akşamlar.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Peki şimdi neden tekrar yaktın?", speakerColor: '#4dabf7' },
        { speaker: 'Fenerci', text: "Talimat böyle. Günaydın. Gezegenim yıldan yıla daha hızlı dönmeye başladı, ama talimat hiç değişmedi! Artık saniyede bir gün batımı oluyor!", speakerColor: '#ffd700' }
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
      {/* We need the planet to spin! The user said rotationSpeed: 10 */}
      <Planet />
      <Atmosphere />

      {/* Lamplighter and Lamp */}
      <group position={position} quaternion={orientation}>
        {/* Lamp Post */}
        <mesh position={[0, 1.5, -0.8]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 3, 8]} />
          <meshStandardMaterial color="#222222" metalness={0.8} />
        </mesh>
        {/* Lamp Glass */}
        <mesh position={[0, 3.2, -0.8]}>
          <boxGeometry args={[0.4, 0.5, 0.4]} />
          <meshStandardMaterial color="#ffffaa" emissive="#ffff88" emissiveIntensity={1} transparent opacity={0.8} />
        </mesh>
        {/* Point light for the lamp */}
        <pointLight position={[0, 3.2, -0.8]} color="#ffff88" intensity={5} distance={10} />

        {/* Lamplighter */}
        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 1.6, 16]} />
          <meshStandardMaterial color="#888888" />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 1.8, 0]} castShadow>
          <sphereGeometry args={[0.25, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>
      </group>
    </>
  );
}
