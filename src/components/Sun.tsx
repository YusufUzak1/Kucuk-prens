import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';

export default function Sun() {
  const { config } = usePlanet();
  const orbitGroupRef = useRef<THREE.Group>(null);
  
  // Distance of the sun from the planet center
  const sunDistance = config.radius + 25; 

  useFrame(({ clock }) => {
    if (orbitGroupRef.current) {
      // Base speed is 0.2. Add config.rotationSpeed to simulate fast days on Asteroid 329
      const speed = 0.2 + (config.rotationSpeed || 0);
      orbitGroupRef.current.rotation.z = clock.getElapsedTime() * speed;
      // Adding a slight tilt to the orbit so it's not perfectly vertical
      orbitGroupRef.current.rotation.x = 0.2; 
    }
  });

  return (
    <group ref={orbitGroupRef}>
      {/* The sun is placed at a distance on the Z axis, so rotating the group moves it in an orbit */}
      <group position={[0, 0, sunDistance]}>
        {/* Bright glowing sun sphere */}
        <mesh>
          <sphereGeometry args={[2, 32, 32]} />
          <meshBasicMaterial color="#fff4b3" />
        </mesh>
        
        {/* The main directional light casting shadows */}
        <directionalLight
          intensity={2.5}
          color="#fffbf0"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={100}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
        
        {/* A point light to add some glow around the sun itself */}
        <pointLight intensity={1.5} distance={50} color="#ffeb3b" />
      </group>
    </group>
  );
}
