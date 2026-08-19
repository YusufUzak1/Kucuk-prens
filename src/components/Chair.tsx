import { useMemo } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

export default function Chair() {
  const { config } = usePlanet();

  const { position, orientation } = useMemo(() => {
    // Placing it near the rose
    const latitude = 1.25;
    const longitude = Math.PI - 0.3;
    
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(latitude) * Math.sin(longitude),
      r * Math.sin(latitude),
      r * Math.cos(latitude) * Math.cos(longitude)
    );
    const normal = getSurfaceNormal(pos);
    
    // Point the chair so it faces the "sunset" or outward
    const forward = new THREE.Vector3(Math.cos(longitude), 0, Math.sin(longitude)).normalize();
    const quat = buildSurfaceOrientation(normal, forward);
    
    return { position: pos, orientation: quat };
  }, []);

  const woodMaterial = <meshStandardMaterial color="#d4a373" roughness={0.8} />;

  return (
    <group position={position} quaternion={orientation} scale={0.7}>
      {/* Seat */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.04, 0.4]} />
        {woodMaterial}
      </mesh>

      {/* Legs */}
      <mesh position={[-0.17, 0.125, -0.17]} castShadow>
        <boxGeometry args={[0.04, 0.25, 0.04]} />
        {woodMaterial}
      </mesh>
      <mesh position={[0.17, 0.125, -0.17]} castShadow>
        <boxGeometry args={[0.04, 0.25, 0.04]} />
        {woodMaterial}
      </mesh>
      <mesh position={[-0.17, 0.125, 0.17]} castShadow>
        <boxGeometry args={[0.04, 0.25, 0.04]} />
        {woodMaterial}
      </mesh>
      <mesh position={[0.17, 0.125, 0.17]} castShadow>
        <boxGeometry args={[0.04, 0.25, 0.04]} />
        {woodMaterial}
      </mesh>

      {/* Backrest rails (extending the back legs) */}
      <mesh position={[-0.17, 0.45, -0.17]} castShadow>
        <boxGeometry args={[0.04, 0.4, 0.04]} />
        {woodMaterial}
      </mesh>
      <mesh position={[0.17, 0.45, -0.17]} castShadow>
        <boxGeometry args={[0.04, 0.4, 0.04]} />
        {woodMaterial}
      </mesh>

      {/* Backrest planks */}
      <mesh position={[0, 0.6, -0.17]} castShadow>
        <boxGeometry args={[0.38, 0.08, 0.02]} />
        {woodMaterial}
      </mesh>
      <mesh position={[0, 0.45, -0.17]} castShadow>
        <boxGeometry args={[0.38, 0.08, 0.02]} />
        {woodMaterial}
      </mesh>
    </group>
  );
}
