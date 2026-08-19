import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface AsteroidProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

export default function Asteroid328({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.2;
  const lon = -0.5;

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
        label: 'businessman'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'İş Adamı', text: "Beş yüz bir milyon, altı yüz yirmi iki bin, yedi yüz otuz bir...", speakerColor: '#a0522d' },
        { speaker: 'Küçük Prens', text: "Beş yüz milyon ne?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Eh? Hala burada mısın sen? Beş yüz bir milyon... ne olduğunu unuttum. Çok işim var! Ben ciddi bir adamım!", speakerColor: '#a0522d' },
        { speaker: 'Küçük Prens', text: "Beş yüz milyon ne?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Şu gökyüzünde gördüğün küçük şeyler. Yıldızlar! Evet, yıldızlar.", speakerColor: '#a0522d' },
        { speaker: 'Küçük Prens', text: "Peki beş yüz milyon yıldızla ne yapıyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Hiçbir şey. Onlara sahibim.", speakerColor: '#a0522d' }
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
  }, [config.radius, lat, lon]);

  return (
    <>
      <Planet />
      <Atmosphere />

      {/* Desk and Businessman */}
      <group position={position} quaternion={orientation}>
        {/* Desk */}
        <mesh position={[0, 0.5, 0.6]} castShadow>
          <boxGeometry args={[2, 1, 1]} />
          <meshStandardMaterial color="#8b4513" />
        </mesh>
        
        {/* Papers on desk */}
        <mesh position={[-0.4, 1.01, 0.6]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.4, 0.01, 0.5]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.2, 1.02, 0.7]} rotation={[0, -0.1, 0]}>
          <boxGeometry args={[0.4, 0.01, 0.5]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>

        {/* Businessman sitting */}
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[0.8, 1.2, 0.6]} />
          <meshStandardMaterial color="#2f4f4f" />
        </mesh>
        
        {/* Head */}
        <mesh position={[0, 1.5, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#ffcca8" />
        </mesh>
      </group>
    </>
  );
}
