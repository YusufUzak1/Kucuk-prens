import { useMemo } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

interface TreeProps {
  latitude: number;
  longitude: number;
  scale?: number;
}

function Tree({ latitude, longitude, scale = 1 }: TreeProps) {
  const { config } = usePlanet();

  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(latitude) * Math.sin(longitude),
      r * Math.sin(latitude),
      r * Math.cos(latitude) * Math.cos(longitude)
    );
    const normal = getSurfaceNormal(pos);
    let forward = new THREE.Vector3(0, 0, 1);
    if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
    forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [latitude, longitude, config.radius]);

  return (
    <group position={position} quaternion={orientation} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.25, 0.8, 12]} />
        <meshStandardMaterial color="#6a4e32" roughness={0.9} />
      </mesh>

      {/* Canopy Layers */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <dodecahedronGeometry args={[0.6, 1]} />
        <meshStandardMaterial color="#2e7d32" roughness={0.7} />
      </mesh>
      
      <mesh position={[-0.3, 1.2, 0.2]} castShadow>
        <dodecahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial color="#388e3c" roughness={0.7} />
      </mesh>

      <mesh position={[0.3, 1.1, -0.2]} castShadow>
        <dodecahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#4caf50" roughness={0.7} />
      </mesh>
    </group>
  );
}

export default function Trees() {
  const treeLocations = useMemo(
    () => [
      { lat: 0.5, lon: 1.2, scale: 1.2 },
      { lat: -0.8, lon: -1.5, scale: 0.9 },
      { lat: 0.2, lon: 2.8, scale: 1.5 },
    ],
    []
  );

  return (
    <group>
      {treeLocations.map((loc, idx) => (
        <Tree key={idx} latitude={loc.lat} longitude={loc.lon} scale={loc.scale} />
      ))}
    </group>
  );
}
