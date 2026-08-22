import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

export default function Grass() {
  const { config } = usePlanet();
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const grassCount = 1500;

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate grass instances
  useMemo(() => {
    if (!meshRef.current) return;
    
    // Seed for random scattering
    let seed = 12345;
    const random = () => {
      const x = Math.sin(seed++) * 10000;
      return x - Math.floor(x);
    };

    for (let i = 0; i < grassCount; i++) {
      // Random position on sphere
      const u = random();
      const v = random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1); // uniform distribution
      
      const r = config.radius;
      const pos = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );

      const normal = getSurfaceNormal(pos);
      let forward = new THREE.Vector3(0, 0, 1);
      if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
      forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
      
      const quat = buildSurfaceOrientation(normal, forward);
      
      // Random rotation around normal
      const twist = new THREE.Quaternion().setFromAxisAngle(normal, random() * Math.PI * 2);
      quat.multiply(twist);
      
      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      
      // Random scale for variation
      const scale = 0.5 + random() * 0.8;
      dummy.scale.set(scale, scale, scale);
      
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, grassCount, config.radius]);

  useFrame(() => {
    if (meshRef.current?.material) {
      // Simple wind effect passed to shader if we were using a custom shader, 
      // but for standard material we'll just leave it static or slowly pulse color.
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, grassCount]} receiveShadow castShadow>
      {/* A simple curved blade of grass shape */}
      <coneGeometry args={[0.04, 0.25, 4]} />
      <meshStandardMaterial color="#4caf50" roughness={0.8} />
    </instancedMesh>
  );
}
