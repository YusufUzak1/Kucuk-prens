import * as THREE from 'three';
import { useEffect, useMemo } from 'react';
import Planet from './Planet';
import Atmosphere from './Atmosphere';
import Rose from './Rose';
import Volcanoes from './Volcanoes';
import Baobabs from './Baobabs';
import Grass from './Grass';
import Trees from './Trees';
import Chair from './Chair';
import { usePlanet } from '../contexts/PlanetContext';
import { getColliders } from '../utils/colliders';
import type { SphereCollider } from '../utils/colliders';

interface AsteroidB612Props {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

export default function AsteroidB612({ onCollidersReady }: AsteroidB612Props) {
  const { config, setNpcConfig } = usePlanet();

  useEffect(() => {
    const colliders = getColliders(config.radius);
    onCollidersReady(colliders);

    // Setup NPC (Rose) dialogue
    const r = config.radius;
    const rosePos = new THREE.Vector3(
      r * Math.cos(1.32) * Math.sin(Math.PI),
      r * Math.sin(1.32),
      r * Math.cos(1.32) * Math.cos(Math.PI)
    );

    setNpcConfig({
      position: rosePos,
      interactionDistance: 3,
      dialogue: [
        { speaker: 'Gül', text: "Ben evrendeki tek gül olduğumu sanıyordum...", speakerColor: '#ff6b6b' },
        { speaker: 'Küçük Prens', text: "Sen benim gülümsün. Ve bu seni evrendeki tüm güllerden daha eşsiz yapıyor.", speakerColor: '#4dabf7' },
        { speaker: 'Gül', text: "Lütfen... Cam fanusumu kapatır mısın? Rüzgardan çok korkuyorum.", speakerColor: '#ff6b6b' },
        { speaker: 'Küçük Prens', text: "Elbette. Seni her zaman koruyacağım.", speakerColor: '#4dabf7' }
      ]
    });

  }, [config.radius, onCollidersReady, setNpcConfig]);

  return (
    <>
      <Planet />
      <Atmosphere />
      <Rose latitude={1.32} longitude={Math.PI} />
      <Volcanoes />
      <Baobabs />
      <Grass />
      <Trees />
      <Chair />
    </>
  );
}
