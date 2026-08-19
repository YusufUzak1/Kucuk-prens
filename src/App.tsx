import { Canvas } from '@react-three/fiber';
import { Suspense, useRef } from 'react';
import * as THREE from 'three';
import Planet from './components/Planet';
import Atmosphere from './components/Atmosphere';
import Rose from './components/Rose';
import Volcanoes from './components/Volcanoes';
import Baobabs from './components/Baobabs';
import Character from './components/Character';
import Lights from './components/Lights';
import CameraRig from './components/CameraRig';
import SpaceBackground from './components/SpaceBackground';
import { PLANET_RADIUS, CHARACTER_HEIGHT } from './constants';
import type { CharacterState } from './types';

export default function App() {
  // Shared, mutable per-frame state — created once, mutated by Character,
  // read by CameraRig. Kept out of React state on purpose (see types.ts).
  const characterState = useRef<CharacterState>({
    position: new THREE.Vector3(0, PLANET_RADIUS + CHARACTER_HEIGHT, 0),
    forward: new THREE.Vector3(0, 0, -1),
    normal: new THREE.Vector3(0, 1, 0),
  }).current;

  return (
    <div style={{ width: '100vw', height: '100vh', background: '#4a90e2', position: 'relative' }}>
      <Canvas shadows camera={{ fov: 50, near: 0.1, far: 100, position: [0, 4, 12] }}>
        <Suspense fallback={null}>
          <SpaceBackground />
          <Lights />
          <Planet />
          <Atmosphere />
          <Rose latitude={1.32} longitude={Math.PI} />
          <Volcanoes />
          <Baobabs />
          <Character stateRef={characterState} />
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
    </div>
  );
}
