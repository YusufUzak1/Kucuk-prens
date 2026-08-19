import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';

/**
 * Custom Fresnel & Sky Shader for an immersive atmospheric dome.
 * Gives a vibrant daytime/twilight sky gradient when looking up from inside.
 */
/**
 * Custom Fresnel & Sky Shader for a vibrant blue sky dome.
 */
const AtmosphereShader = {
  uniforms: {
    skyColor: { value: new THREE.Color('#2575fc') },
    horizonColor: { value: new THREE.Color('#6a11cb') },
    topColor: { value: new THREE.Color('#4facfe') },
    power: { value: 1.8 },
    intensity: { value: 1.1 },
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vNormal = normalize(normalMatrix * normal);
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 skyColor;
    uniform vec3 topColor;
    uniform float power;
    uniform float intensity;
    varying vec3 vNormal;
    varying vec3 vPosition;
    void main() {
      vec3 viewDir = normalize(-vPosition);
      float rim = 1.0 - max(0.0, dot(viewDir, vNormal));
      float fresnel = pow(rim, power) * intensity;
      
      vec3 col = mix(skyColor, topColor, clamp(rim * 1.5, 0.0, 1.0));
      gl_FragColor = vec4(col, clamp(fresnel * 0.65 + 0.1, 0.0, 0.75));
    }
  `,
};

/**
 * Creates individual stylized fluffy cloud puffs made of small overlapping spheres.
 */
function CloudPuff({ position, scale = 1, rotationSpeed = 0.05 }: { position: [number, number, number]; scale?: number; rotationSpeed?: number }) {
  const groupRef = useRef<THREE.Group>(null);

  // Clustered sphere offsets for fluffy cloud silhouette
  const puffSpheres = useMemo(() => [
    { pos: [0, 0, 0] as [number, number, number], r: 1.0 },
    { pos: [0.8, 0.15, 0.05] as [number, number, number], r: 0.75 },
    { pos: [-0.8, 0.1, -0.05] as [number, number, number], r: 0.75 },
    { pos: [0.4, 0.55, 0.2] as [number, number, number], r: 0.7 },
    { pos: [-0.4, 0.5, -0.2] as [number, number, number], r: 0.68 },
    { pos: [0.2, -0.2, 0.3] as [number, number, number], r: 0.55 },
    { pos: [-0.2, -0.18, -0.3] as [number, number, number], r: 0.52 },
  ], []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += rotationSpeed * delta * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {puffSpheres.map((puff, i) => (
        <mesh key={i} position={puff.pos} castShadow receiveShadow>
          <sphereGeometry args={[puff.r, 16, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            roughness={0.6}
            metalness={0.02}
            transparent
            opacity={0.95}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Multi-layer clouds orbiting high above the Little Prince's planet.
 */
function CloudLayer() {
  const { config } = usePlanet();
  const radius = config.radius;
  const groupRef = useRef<THREE.Group>(null);
  // High altitude clouds so they never collide with the character on the ground
  const cloudBaseDistance = radius + 4.2;

  // Generate 16 distributed clouds at high sky altitude
  const cloudData = useMemo(() => {
    const clouds = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const radius = cloudBaseDistance + (Math.sin(i * 2.1) * 0.9);

      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);

      clouds.push({
        position: [x, y, z] as [number, number, number],
        scale: 0.75 + (Math.sin(i * 3.7) * 0.25 + 0.25),
        rotSpeed: 0.2 + (i % 4) * 0.08,
      });
    }
    return clouds;
  }, [cloudBaseDistance]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.02;
      groupRef.current.rotation.x += delta * 0.006;
    }
  });

  return (
    <group ref={groupRef}>
      {cloudData.map((data, idx) => (
        <CloudPuff
          key={idx}
          position={data.position}
          scale={data.scale}
          rotationSpeed={data.rotSpeed}
        />
      ))}
    </group>
  );
}

/**
 * Atmospheric floating stardust, pollen, and spores floating in the sky.
 */
function DustLayer({ count = 250 }: { count?: number }) {
  const { config } = usePlanet();
  const radius = config.radius;
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = radius + 0.3 + Math.random() * 5.0;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const sinPhi = Math.sin(phi);

      pos[i * 3] = r * sinPhi * Math.cos(theta);
      pos[i * 3 + 1] = r * sinPhi * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.025;
      pointsRef.current.rotation.z += delta * 0.012;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        color="#ffffff"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Complete Sky & Atmosphere Layer Component
 */
export default function Atmosphere() {
  const { config } = usePlanet();
  const radius = config.radius;
  const atmosphereRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      skyColor: { value: new THREE.Color('#3a7bd5') },
      topColor: { value: new THREE.Color('#67b8ff') },
      power: { value: 1.6 },
      intensity: { value: 1.2 },
    }),
    []
  );

  return (
    <group>
      {/* 1. Large Blue Sky Dome enclosing the player and planet */}
      <mesh ref={atmosphereRef} scale={1.7}>
        <sphereGeometry args={[radius, 64, 64]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={AtmosphereShader.vertexShader}
          fragmentShader={AtmosphereShader.fragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.DoubleSide}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* 2. Layer of Floating Fluffy Clouds high up in the blue sky */}
      <CloudLayer />

      {/* 3. Immersive Swirling Atmospheric Stardust */}
      <DustLayer count={150} />
    </group>
  );
}
