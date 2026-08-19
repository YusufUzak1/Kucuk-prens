import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { usePlanet } from '../contexts/PlanetContext';
import { buildSurfaceOrientation, getSurfaceNormal } from '../utils/sphericalMath';

/* ------------------------------------------------------------------ */
/*  Volcano geometry constants — tuned to be "knee-height" to the Fox */
/* ------------------------------------------------------------------ */
const CONE_SEGMENTS = 20;

interface VolcanoProps {
  latitude: number;
  longitude: number;
  isActive: boolean;
  hasCookingPot?: boolean;
  height?: number; // total volcano height (radial from surface)
  baseRadius?: number;
}

function SingleVolcano({
  latitude,
  longitude,
  isActive,
  hasCookingPot = false,
  height = 0.38,
  baseRadius = 0.5,
}: VolcanoProps) {
  const { config } = usePlanet();
  const lightRef = useRef<THREE.PointLight>(null);
  const smokeRef = useRef<THREE.Group>(null);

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
  }, [latitude, longitude]);

  // Magma flicker + gentle smoke drift
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lightRef.current && isActive) {
      lightRef.current.intensity = 1.5 + Math.sin(t * 5) * 0.5 + Math.sin(t * 8.3) * 0.25;
    }
    if (smokeRef.current) {
      smokeRef.current.rotation.y = t * 0.15;
    }
  });

  const craterRadius = baseRadius * 0.32;
  const rimRadius = baseRadius * 0.38;

  return (
    <group position={position} quaternion={orientation}>
      {/* ============================================================
          REALISTIC STRATOVOLCANO CONE
          Multi-layered cone built from stacked cylinders to create
          a natural concave profile, like a real volcanic slope.
       ============================================================ */}

      {/* Layer 1: Wide base skirt — weathered basalt rubble */}
      <mesh position={[0, height * 0.05, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseRadius * 0.92, baseRadius * 1.1, height * 0.12, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#3b3632" roughness={0.95} />
      </mesh>

      {/* Layer 2: Lower slope — darker volcanic rock */}
      <mesh position={[0, height * 0.18, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseRadius * 0.78, baseRadius * 0.95, height * 0.2, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#44403c" roughness={0.92} />
      </mesh>

      {/* Layer 3: Mid slope — with slight colour banding (strata) */}
      <mesh position={[0, height * 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseRadius * 0.58, baseRadius * 0.8, height * 0.22, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#504840" roughness={0.88} />
      </mesh>

      {/* Layer 4: Upper slope — steeper, darker */}
      <mesh position={[0, height * 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseRadius * 0.42, baseRadius * 0.6, height * 0.18, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#3d3530" roughness={0.9} />
      </mesh>

      {/* Layer 5: Summit — narrow neck leading to crater */}
      <mesh position={[0, height * 0.67, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[rimRadius, baseRadius * 0.44, height * 0.16, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#352e28" roughness={0.92} />
      </mesh>

      {/* ============================================================
          CRATER RIM — realistic uneven rim with rocky texture
       ============================================================ */}
      <mesh position={[0, height * 0.76, 0]} castShadow>
        <torusGeometry args={[rimRadius, rimRadius * 0.22, 12, CONE_SEGMENTS]} />
        <meshStandardMaterial color="#2e2824" roughness={0.94} />
      </mesh>

      {/* Small irregular rim rocks for uneven silhouette */}
      {Array.from({ length: 8 }).map((_, i) => {
        const ang = (i / 8) * Math.PI * 2 + i * 0.4;
        const r = rimRadius * (1.0 + Math.sin(i * 3.7) * 0.15);
        const rockSize = rimRadius * (0.08 + Math.sin(i * 5.1) * 0.04);
        return (
          <mesh
            key={`rimrock-${i}`}
            position={[Math.cos(ang) * r, height * 0.78 + Math.sin(i * 2.3) * 0.012, Math.sin(ang) * r]}
            castShadow
          >
            <dodecahedronGeometry args={[rockSize, 0]} />
            <meshStandardMaterial color="#2a2420" roughness={0.96} />
          </mesh>
        );
      })}

      {/* ============================================================
          CRATER INTERIOR — magma pool or cooled lava
       ============================================================ */}
      {/* Crater wall (hollow inside of summit) */}
      <mesh position={[0, height * 0.68, 0]}>
        <cylinderGeometry args={[craterRadius, rimRadius * 0.95, height * 0.18, CONE_SEGMENTS, 1, true]} />
        <meshStandardMaterial color="#1e1815" roughness={0.92} side={THREE.BackSide} />
      </mesh>

      {/* Magma / cooled floor */}
      <mesh position={[0, height * 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[craterRadius * 0.9, 20]} />
        <meshStandardMaterial
          color={isActive ? '#e63b2e' : '#1a1a1a'}
          emissive={isActive ? '#ff4500' : '#000000'}
          emissiveIntensity={isActive ? 1.6 : 0}
          roughness={isActive ? 0.15 : 0.95}
          metalness={isActive ? 0.1 : 0}
        />
      </mesh>

      {/* ============================================================
          LAVA FLOWS — thin glowing rivulets down the active slope
       ============================================================ */}
      {isActive &&
        [0.4, 2.2, 4.5].map((ang, i) => (
          <mesh
            key={`lava-${i}`}
            position={[
              Math.cos(ang) * baseRadius * 0.45,
              height * 0.35,
              Math.sin(ang) * baseRadius * 0.45,
            ]}
            rotation={[0.1, ang, 0.6 + i * 0.15]}
            castShadow
          >
            <boxGeometry args={[0.025, height * 0.55, 0.01]} />
            <meshStandardMaterial
              color="#ff5722"
              emissive="#ff3300"
              emissiveIntensity={1.2}
              roughness={0.2}
              transparent
              opacity={0.85}
            />
          </mesh>
        ))}

      {/* ============================================================
          SCATTERED SURFACE ROCKS around the base
       ============================================================ */}
      {Array.from({ length: 6 }).map((_, i) => {
        const ang = (i / 6) * Math.PI * 2 + i * 0.9;
        const dist = baseRadius * (1.15 + Math.sin(i * 4) * 0.2);
        const sz = 0.04 + Math.sin(i * 2.7) * 0.02;
        return (
          <mesh key={`rock-${i}`} position={[Math.cos(ang) * dist, 0.02, Math.sin(ang) * dist]} castShadow>
            <dodecahedronGeometry args={[sz, 0]} />
            <meshStandardMaterial color="#3a3530" roughness={0.95} />
          </mesh>
        );
      })}

      {/* ============================================================
          ACTIVE VOLCANO EFFECTS — fire, embers, glow, smoke
       ============================================================ */}
      {isActive && (
        <>
          {/* Core magma point light */}
          <pointLight
            ref={lightRef}
            position={[0, height * 0.85, 0]}
            color="#ff5a20"
            intensity={2.0}
            distance={4.5}
            decay={2}
          />

          {/* Hot embers rising from crater */}
          <Sparkles
            position={[0, height * 0.9, 0]}
            count={22}
            scale={[craterRadius * 3, height * 1.5, craterRadius * 3]}
            size={2.5}
            speed={0.7}
            color="#ff4500"
            opacity={0.9}
          />

          {/* Warm glow around crater */}
          <Sparkles
            position={[0, height * 0.78, 0]}
            count={12}
            scale={[rimRadius * 3.5, height * 0.4, rimRadius * 3.5]}
            size={1.8}
            speed={0.35}
            color="#ff8c00"
            opacity={0.7}
          />

          {/* Rising smoke/steam column */}
          <group ref={smokeRef}>
            <Sparkles
              position={[0, height * 1.6, 0]}
              count={16}
              scale={[rimRadius * 5, height * 2.5, rimRadius * 5]}
              size={4.5}
              speed={0.18}
              color="#9e9e9e"
              opacity={0.35}
            />
          </group>
        </>
      )}

      {/* ============================================================
          EXTINCT VOLCANO — ash deposits + cleaning broom
       ============================================================ */}
      {!isActive && (
        <>
          {/* Ash ring around summit */}
          <mesh position={[0, height * 0.74, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[rimRadius * 0.6, rimRadius * 1.4, 20]} />
            <meshStandardMaterial color="#585858" roughness={0.95} transparent opacity={0.6} />
          </mesh>

          {/* Little Prince's cleaning broom leaning on the rim */}
          <group position={[rimRadius * 1.1, height * 0.45, 0]} rotation={[0.25, 0.4, -0.55]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.012, 0.01, 0.45, 8]} />
              <meshStandardMaterial color="#c4a56a" roughness={0.8} />
            </mesh>
            <mesh position={[0, -0.24, 0]}>
              <coneGeometry args={[0.045, 0.1, 8]} />
              <meshStandardMaterial color="#8a7045" roughness={0.9} />
            </mesh>
          </group>
        </>
      )}

      {/* ============================================================
          COOKING POT — sits on the crater rim of active volcano #1
       ============================================================ */}
      {hasCookingPot && isActive && (
        <group position={[rimRadius * 0.6, height * 0.78, 0]} scale={0.55}>
          {/* Iron pot body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.1, 0.14, 14]} />
            <meshStandardMaterial color="#2c2c2c" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Dome lid */}
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.4]} />
            <meshStandardMaterial color="#333333" metalness={0.75} roughness={0.3} />
          </mesh>
          {/* Brass lid knob */}
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.025, 10, 10]} />
            <meshStandardMaterial color="#d4a017" metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Steam from cooking */}
          <Sparkles
            position={[0, 0.3, 0]}
            count={8}
            scale={[0.25, 0.5, 0.25]}
            size={2.0}
            speed={0.5}
            color="#ffffff"
            opacity={0.5}
          />
        </group>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Exported component — 3 Volcanoes of Asteroid B-612                */
/*  Placed close together in the character's daily living area        */
/*  (near the north pole where the character spawns).                 */
/* ------------------------------------------------------------------ */
export default function Volcanoes() {
  const { config } = usePlanet();

  return (
    <group>
      {/* Active Volcano #1 — breakfast cooking volcano (slightly tallest) */}
      <SingleVolcano
        latitude={1.15}
        longitude={0.25}
        isActive={true}
        hasCookingPot={true}
        height={0.40}
        baseRadius={0.52}
      />

      {/* Active Volcano #2 — second active, close neighbor */}
      <SingleVolcano
        latitude={1.05}
        longitude={0.65}
        isActive={true}
        hasCookingPot={false}
        height={0.35}
        baseRadius={0.46}
      />

      {/* Extinct Volcano — cleaned regularly "just in case" */}
      <SingleVolcano
        latitude={1.2}
        longitude={-0.15}
        isActive={false}
        hasCookingPot={false}
        height={0.32}
        baseRadius={0.42}
      />
    </group>
  );
}
