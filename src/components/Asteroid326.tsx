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

export default function Asteroid326({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.5;
  const lon = 1.0;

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
        label: 'conceited-man'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Kendini Beğenmiş Adam', text: "Ah! İşte bir hayranım ziyarete gelmiş!", speakerColor: '#ff9900' },
        { speaker: 'Küçük Prens', text: "Günaydın. Çok tuhaf bir şapkanız var.", speakerColor: '#4dabf7' },
        { speaker: 'Kendini Beğenmiş Adam', text: "Selam vermek için! Bana tezahürat yapıldığında selam vermek için. Ne yazık ki buralardan kimse geçmiyor.", speakerColor: '#ff9900' },
        { speaker: 'Küçük Prens', text: "Anlamadım?", speakerColor: '#4dabf7' },
        { speaker: 'Kendini Beğenmiş Adam', text: "Ellerini birbirine çarp, alkışla beni! Ve ben de şapkamla seni selamlayayım.", speakerColor: '#ff9900' }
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

      {/* Conceited Man */}
      <group position={position} quaternion={orientation}>
        {/* Body */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.4, 2, 16]} />
          <meshStandardMaterial color="#4a90e2" />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 2.3, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>

        {/* Huge Fancy Hat */}
        <mesh position={[0, 2.6, 0]} rotation={[0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.8, 0.8, 0.1, 16]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
        <mesh position={[0, 3.0, 0]} rotation={[0.2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.4, 0.8, 16]} />
          <meshStandardMaterial color="#333333" />
        </mesh>
      </group>
    </>
  );
}
