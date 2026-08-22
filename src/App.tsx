import { Canvas } from '@react-three/fiber';
import { Suspense, useRef, useState, useEffect, useCallback } from 'react';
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
import PlanetEarth from './components/PlanetEarth';
import TravelUI from './components/TravelUI';
import LandingScreen from './components/LandingScreen';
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
          {planetIndex === 7 && <PlanetEarth onCollidersReady={setColliders} />}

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
          color: 'rgba(255, 250, 240, 0.7)',
          fontFamily: "'Cinzel', Georgia, serif",
          fontSize: 11,
          letterSpacing: '0.05em',
          background: 'rgba(30, 35, 45, 0.35)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '8px 20px',
          borderRadius: 20,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
          pointerEvents: 'none',
          userSelect: 'none',
          display: 'flex',
          gap: 14,
          alignItems: 'center',
        }}
      >
        <span><strong style={{ color: 'rgba(255, 250, 240, 0.9)' }}>WASD</strong> Hareket</span>
        <span style={{ opacity: 0.2 }}>·</span>
        <span><strong style={{ color: 'rgba(255, 250, 240, 0.9)' }}>Space</strong> Zıpla</span>
        <span style={{ opacity: 0.2 }}>·</span>
        <span><strong style={{ color: 'rgba(255, 250, 240, 0.9)' }}>Sürükle</strong> Kamera</span>
        <span style={{ opacity: 0.2 }}>·</span>
        <span><strong style={{ color: 'rgba(255, 250, 240, 0.9)' }}>Tekerlek</strong> Zoom</span>
      </div>

      <DialogueUI stateRef={characterState} />
      <TravelUI />
    </>
  );
}

export default function App() {
  const [showLanding, setShowLanding] = useState(true);

  const handleEnter = useCallback(() => {
    setShowLanding(false);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#4a90e2', position: 'relative' }}>
      <PlanetProvider>
        {!showLanding && <GameContent />}
      </PlanetProvider>
      {showLanding && <LandingScreen onEnter={handleEnter} />}
    </div>
  );
}
