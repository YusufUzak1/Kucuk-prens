import { Canvas } from '@react-three/fiber';
import { Suspense, useRef, useState, useEffect } from 'react';
import * as THREE from 'three';
import Lights from './components/Lights';
import CameraRig from './components/CameraRig';
import SpaceBackground from './components/SpaceBackground';
import DialogueUI from './components/DialogueUI';
import Sun from './components/Sun';
import Character from './components/Character';
import AsteroidB612 from './components/AsteroidB612';
import Asteroid325 from './components/Asteroid325';
import Asteroid326 from './components/Asteroid326';
import Asteroid327 from './components/Asteroid327';
import Asteroid328 from './components/Asteroid328';
import Asteroid329 from './components/Asteroid329';
import Asteroid330 from './components/Asteroid330';
import TravelUI from './components/TravelUI';
import { CHARACTER_HEIGHT } from './constants';
import type { CharacterState } from './types';
import { PlanetProvider, usePlanet } from './contexts/PlanetContext';
import type { SphereCollider } from './utils/colliders';

function GameContent() {
  const { config, planetIndex } = usePlanet();
  const [colliders, setColliders] = useState<SphereCollider[]>([]);

  // Shared, mutable per-frame state
  const characterState = useRef<CharacterState>({
    position: new THREE.Vector3(0, config.radius + CHARACTER_HEIGHT, 0),
    forward: new THREE.Vector3(0, 0, -1),
    normal: new THREE.Vector3(0, 1, 0),
    planetRadius: config.radius,
  }).current;

  // Sync state ref when planet radius changes
  useEffect(() => {
    characterState.planetRadius = config.radius;
    // We don't snap position immediately here, Character.tsx will do it in useFrame
  }, [config.radius, characterState]);

  return (
    <>
      <Canvas shadows camera={{ fov: 50, near: 0.1, far: 100, position: [0, 4, 12] }}>
        <Suspense fallback={null}>
          <SpaceBackground />
          <Sun />
          <Lights />

          {planetIndex === 0 && <AsteroidB612 onCollidersReady={setColliders} />}
          {planetIndex === 1 && <Asteroid325 onCollidersReady={setColliders} />}
          {planetIndex === 2 && <Asteroid326 onCollidersReady={setColliders} />}
          {planetIndex === 3 && <Asteroid327 onCollidersReady={setColliders} />}
          {planetIndex === 4 && <Asteroid328 onCollidersReady={setColliders} />}
          {planetIndex === 5 && <Asteroid329 onCollidersReady={setColliders} />}
          {planetIndex === 6 && <Asteroid330 onCollidersReady={setColliders} />}

          <Character stateRef={characterState} colliders={colliders} />
          <CameraRig stateRef={characterState} />
        </Suspense>
      </Canvas>

      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          color: '#e2e8f0',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          fontSize: 13,
          letterSpacing: '0.02em',
          background: 'rgba(15, 17, 26, 0.65)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '8px 18px',
          borderRadius: 24,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.35)',
          pointerEvents: 'none',
          userSelect: 'none',
          display: 'flex',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <span><strong>WASD / Yön</strong> Hareket</span>
        <span style={{ opacity: 0.3 }}>|</span>
        <span><strong>Space</strong> Zıpla</span>
        <span style={{ opacity: 0.3 }}>|</span>
        <span><strong>Sol Tık + Sürükle</strong> Kamerayı Çevir</span>
        <span style={{ opacity: 0.3 }}>|</span>
        <span><strong>Tekerlek</strong> Zoom</span>
      </div>

      <DialogueUI stateRef={characterState} />
      <TravelUI />
    </>
  );
}

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#4a90e2', position: 'relative' }}>
      <PlanetProvider>
        <GameContent />
      </PlanetProvider>
    </div>
  );
}
