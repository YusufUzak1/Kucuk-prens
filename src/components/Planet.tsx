import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OUTLINE_COLOR, PLANET_OUTLINE_SCALE } from '../constants';
import { usePlanet } from '../contexts/PlanetContext';

// Builds a small N-step gradient texture for MeshToonMaterial's `gradientMap`.
// NEAREST filtering is required or three.js will smooth the bands away.
function useToonGradient(steps = 4) {
  return useMemo(() => {
    const data = new Uint8Array(steps);
    for (let i = 0; i < steps; i++) {
      data[i] = Math.floor((i / (steps - 1)) * 255);
    }
    const texture = new THREE.DataTexture(data, steps, 1, THREE.RedFormat);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.needsUpdate = true;
    return texture;
  }, [steps]);
}

export default function Planet() {
  const { config } = usePlanet();
  const radius = config.radius;
  const meshRef = useRef<THREE.Mesh>(null);
  const gradientMap = useToonGradient(4);

  return (
    <group>
      {/* Inverted-hull outline: enlarged sphere, back faces only, unlit dark
          material. Reads as a comic-book rim line around the planet's edge
          from any viewing angle. Kept subtle (2% scale) since a huge sphere
          doesn't need a thick line the way a small character does. */}
      <mesh scale={PLANET_OUTLINE_SCALE}>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshBasicMaterial color={OUTLINE_COLOR} side={THREE.BackSide} />
      </mesh>

      <mesh ref={meshRef} position={[0, 0, 0]} receiveShadow castShadow>
        <sphereGeometry args={[radius, 32, 32]} />
        <meshToonMaterial color={config.surfaceColor || "#5fa66a"} gradientMap={gradientMap} />
      </mesh>
    </group>
  );
}
