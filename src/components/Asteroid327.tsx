import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface AsteroidProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

// ─── Colors ─────────────────────────────────────────────────────────────────
const SHIRT_LINEN = '#e8dcc4';
const VEST_RUSTIC = '#5d4037';
const TROUSER_BROWN = '#3e2723';
const SKIN_COLOR = '#f6cca6';
const NOSE_FLUSH = '#e57373';
const HAIR_MESSY = '#4e342e';
const WOOD_DARK = '#3e2723';
const WOOD_MEDIUM = '#5d4037';
const GLASS_GREEN = '#2e7d32';
const GLASS_AMBER = '#d84315';

export default function Asteroid327({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = -0.5;
  const lon = 0.5;

  useEffect(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );

    onCollidersReady([
      {
        position: pos,
        angularRadius: 1.4 / r,
        label: 'drunkard'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Küçük Prens', text: "Ne yapıyorsun orada?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "İçiyorum...", speakerColor: '#a569bd' },
        { speaker: 'Küçük Prens', text: "Neden içiyorsun?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "Unutmak için.", speakerColor: '#a569bd' },
        { speaker: 'Küçük Prens', text: "Neyi unutmak için?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "Utandığımı unutmak için... (başını ellerinin arasına alır)", speakerColor: '#a569bd' },
        { speaker: 'Küçük Prens', text: "Neden utanıyorsun peki?", speakerColor: '#4dabf7' },
        { speaker: 'Sarhoş', text: "İçmekten! Sürekli içmekten utanıyorum...", speakerColor: '#a569bd' },
        { speaker: 'Küçük Prens', text: "(Kendi kendine) Büyükler gerçekten çok ama çok tuhaf...", speakerColor: '#4dabf7' }
      ]
    });

  }, [config.radius, onCollidersReady, setNpcConfig]);

  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(lat) * Math.sin(lon),
      r * Math.sin(lat),
      r * Math.cos(lat) * Math.cos(lon)
    );
    const normal = getSurfaceNormal(pos);
    const forward = new THREE.Vector3(0, 0, 1);
    const quat = buildSurfaceOrientation(normal, forward);
    return { position: pos, orientation: quat };
  }, [config.radius]);

  return (
    <>
      <Planet />
      <Atmosphere />

      {/* Scattered Bottles around Asteroid */}
      <InstancedBottles radius={config.radius} centerLat={lat} centerLon={lon} />

      {/* Tavern Table & Slumped Drunkard */}
      <group position={position} quaternion={orientation}>
        <TavernTable />
        <DrunkardCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Rustic Tavern Table with Bottles & Mugs
// ═══════════════════════════════════════════════════════════════════════════
function TavernTable() {
  return (
    <group position={[0, 0, 0.55]}>
      {/* Round Wooden Table Top */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.7, 0.08, 24]} />
        <meshStandardMaterial color={WOOD_MEDIUM} roughness={0.8} />
      </mesh>
      {/* Central Table Pillar & 4 Feet */}
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.14, 0.72, 12]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.5, 0.1, 16]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
      </mesh>

      {/* ─── Bottles & Glasses on the Table ─── */}
      {/* Tall Green Wine Bottle */}
      <group position={[-0.25, 0.8, -0.15]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.06, 0.065, 0.28, 12]} />
          <meshPhysicalMaterial color={GLASS_GREEN} roughness={0.15} transmission={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.022, 0.05, 0.12, 10]} />
          <meshPhysicalMaterial color={GLASS_GREEN} roughness={0.15} transmission={0.7} />
        </mesh>
        {/* Cork */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.04, 8]} />
          <meshStandardMaterial color="#c29b68" roughness={0.8} />
        </mesh>
      </group>

      {/* Amber Flask Bottle */}
      <group position={[0.28, 0.8, -0.1]}>
        <mesh castShadow>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshPhysicalMaterial color={GLASS_AMBER} roughness={0.15} transmission={0.7} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.025, 0.04, 0.08, 10]} />
          <meshPhysicalMaterial color={GLASS_AMBER} roughness={0.15} transmission={0.7} />
        </mesh>
      </group>

      {/* Tipped Over Empty Bottle with Red Wine Spill */}
      <group position={[0.1, 0.82, 0.22]} rotation={[0, 0.8, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.055, 0.06, 0.26, 12]} />
          <meshPhysicalMaterial color={GLASS_GREEN} roughness={0.15} transmission={0.7} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.02, 0.045, 0.09, 10]} />
          <meshPhysicalMaterial color={GLASS_GREEN} roughness={0.15} transmission={0.7} />
        </mesh>
      </group>
      {/* Wine Puddle on Table */}
      <mesh position={[0.18, 0.795, 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.12, 16]} />
        <meshStandardMaterial color="#58111a" roughness={0.1} />
      </mesh>

      {/* Ceramic / Wooden Drinking Mug */}
      <group position={[-0.35, 0.8, 0.15]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.12, 12]} />
          <meshStandardMaterial color="#8d6e63" roughness={0.7} />
        </mesh>
        {/* Mug Handle */}
        <mesh position={[0.05, 0, 0]}>
          <torusGeometry args={[0.035, 0.012, 8, 12]} />
          <meshStandardMaterial color="#8d6e63" roughness={0.7} />
        </mesh>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// The Drunkard Character (Seated, Slumped over Table)
// ═══════════════════════════════════════════════════════════════════════════
function DrunkardCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const sighRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    
    if (sighRef.current) {
      // Heavy sorrowful sighing / breathing cycle
      const sigh = Math.sin(t * 1.2);
      sighRef.current.position.y = 0.45 + sigh * 0.018;
      sighRef.current.rotation.x = 0.35 + sigh * 0.04;
    }

    if (headRef.current) {
      // Slumped head drooping and heavy nodding
      headRef.current.rotation.z = -0.15 + Math.sin(t * 0.8) * 0.03;
      headRef.current.rotation.x = 0.2 + Math.sin(t * 1.2) * 0.03;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* ─── Wooden Stool ─── */}
      <group position={[0, 0, 0]}>
        {/* Stool Seat */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.26, 0.06, 16]} />
          <meshStandardMaterial color={WOOD_MEDIUM} roughness={0.8} />
        </mesh>
        {/* Stool 3 Legs */}
        {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
          <mesh
            key={`leg-${i}`}
            position={[Math.sin(angle) * 0.16, 0.2, Math.cos(angle) * 0.16]}
            rotation={[Math.cos(angle) * 0.15, 0, -Math.sin(angle) * 0.15]}
            castShadow
          >
            <cylinderGeometry args={[0.025, 0.03, 0.42, 8]} />
            <meshStandardMaterial color={WOOD_DARK} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* ─── Seated Legs & Worn Trousers ─── */}
      {/* Lap / Thighs */}
      <mesh position={[0, 0.48, 0.14]} scale={[1.1, 0.7, 1.2]} castShadow>
        <boxGeometry args={[0.42, 0.22, 0.45]} />
        <meshStandardMaterial color={TROUSER_BROWN} roughness={0.8} />
      </mesh>
      {/* Lower Legs & Worn Boots */}
      {[-0.14, 0.14].map((x, i) => (
        <group key={`d-leg-${i}`} position={[x, 0.22, 0.35]} rotation={[0.2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.07, 0.065, 0.4, 10]} />
            <meshStandardMaterial color={TROUSER_BROWN} roughness={0.8} />
          </mesh>
          {/* Old Leather Boot */}
          <mesh position={[0, -0.22, 0.04]} scale={[1, 0.7, 1.3]} castShadow>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color="#2d1d16" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* ─── Slumped Torso & Rumpled Clothes ─── */}
      <group ref={sighRef} position={[0, 0.45, 0]}>
        {/* Torso leaning forward toward table */}
        <mesh position={[0, 0.35, 0.12]} scale={[1.1, 1.1, 1.0]} castShadow>
          <capsuleGeometry args={[0.2, 0.35, 8, 14]} />
          <meshStandardMaterial color={SHIRT_LINEN} roughness={0.8} />
        </mesh>
        {/* Unbuttoned Rustic Vest */}
        <mesh position={[0, 0.35, 0.11]} scale={[1.15, 1.05, 1.05]} castShadow>
          <capsuleGeometry args={[0.205, 0.34, 8, 14]} />
          <meshStandardMaterial color={VEST_RUSTIC} roughness={0.85} />
        </mesh>

        {/* ─── Left Arm (Propped on Table, Hand Supporting Head) ─── */}
        <group position={[-0.24, 0.48, 0.16]} rotation={[0.6, 0.3, -0.4]}>
          {/* Upper Arm */}
          <mesh castShadow>
            <capsuleGeometry args={[0.065, 0.22, 6, 10]} />
            <meshStandardMaterial color={SHIRT_LINEN} roughness={0.8} />
          </mesh>
          {/* Forearm angled up to cheek */}
          <group position={[0, -0.24, 0.05]} rotation={[-1.6, 0.5, 0.2]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.5} />
            </mesh>
            {/* Hand cupping side of face */}
            <mesh position={[0, -0.26, 0]} scale={[1, 0.7, 1.2]} castShadow>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ─── Right Arm (Resting on Table next to Bottle) ─── */}
        <group position={[0.22, 0.45, 0.15]} rotation={[0.9, -0.3, 0.2]}>
          {/* Upper Arm */}
          <mesh castShadow>
            <capsuleGeometry args={[0.06, 0.22, 6, 10]} />
            <meshStandardMaterial color={SHIRT_LINEN} roughness={0.8} />
          </mesh>
          {/* Forearm resting flat on the table */}
          <group position={[0, -0.22, 0]} rotation={[-1.1, -0.3, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.24, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.5} />
            </mesh>
            {/* Limp Hand on Table */}
            <mesh position={[0, -0.24, 0]} scale={[1.2, 0.6, 1.0]} castShadow>
              <sphereGeometry args={[0.058, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* ─── Melancholic Drooping Head ─── */}
        <group ref={headRef} position={[-0.05, 0.72, 0.28]} rotation={[0.25, -0.1, -0.15]}>
          {/* Face */}
          <mesh scale={[0.9, 1.0, 0.95]} castShadow>
            <sphereGeometry args={[0.19, 18, 18]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
          </mesh>

          {/* ─── Red Ruddy Wine-Flushed Cheeks & Nose ─── */}
          <mesh position={[0, 0.01, 0.19]} rotation={[-0.1, 0, 0]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color={NOSE_FLUSH} roughness={0.6} />
          </mesh>
          <mesh position={[-0.1, -0.02, 0.14]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color={NOSE_FLUSH} transparent opacity={0.6} />
          </mesh>
          <mesh position={[0.1, -0.02, 0.14]}>
            <sphereGeometry args={[0.045, 10, 10]} />
            <meshStandardMaterial color={NOSE_FLUSH} transparent opacity={0.6} />
          </mesh>

          {/* Sleepy / Droopy Mournful Eyes */}
          {[-0.065, 0.065].map((x, i) => (
            <group key={`d-eye-${i}`} position={[x, 0.05, 0.16]}>
              {/* Half-closed eyelid */}
              <mesh scale={[1, 0.5, 0.3]} rotation={[0.2, 0, 0]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshStandardMaterial color="#8a5a44" />
              </mesh>
              {/* Slanted Sad Eyebrow */}
              <mesh position={[0, 0.032, 0]} rotation={[0, 0, i === 0 ? 0.3 : -0.3]}>
                <boxGeometry args={[0.055, 0.014, 0.015]} />
                <meshStandardMaterial color={HAIR_MESSY} />
              </mesh>
            </group>
          ))}

          {/* Sad, Down-turned Mouth */}
          <mesh position={[0, -0.08, 0.17]} rotation={[-0.2, 0, Math.PI]}>
            <torusGeometry args={[0.025, 0.005, 6, 10, Math.PI * 0.7]} />
            <meshStandardMaterial color="#79453b" />
          </mesh>

          {/* ─── Messy Ruffled Hair ─── */}
          <group position={[0, 0.06, 0]}>
            <mesh position={[0, 0.04, -0.04]} scale={[1.02, 0.9, 1.0]}>
              <sphereGeometry args={[0.19, 14, 14]} />
              <meshStandardMaterial color={HAIR_MESSY} roughness={0.8} />
            </mesh>
            {/* Messy Tufts falling over forehead */}
            {[
              { pos: [-0.06, 0.14, 0.12], rot: [0.4, -0.2, 0.3], s: 0.05 },
              { pos: [0.04, 0.15, 0.11], rot: [0.3, 0.2, -0.2], s: 0.055 },
              { pos: [-0.12, 0.06, 0.08], rot: [0.1, -0.4, 0.5], s: 0.045 },
              { pos: [0.12, 0.08, 0.08], rot: [0.1, 0.4, -0.5], s: 0.045 },
            ].map((t, idx) => (
              <mesh key={`tuft-${idx}`} position={t.pos as [number, number, number]} rotation={t.rot as [number, number, number]}>
                <coneGeometry args={[t.s, t.s * 2, 6]} />
                <meshStandardMaterial color={HAIR_MESSY} roughness={0.8} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Helper to scatter empty bottles across the planet
// ═══════════════════════════════════════════════════════════════════════════
function InstancedBottles({ radius, centerLat, centerLon }: { radius: number, centerLat: number, centerLon: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 75;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    let seed = 777;
    const rng = () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); };

    for (let i = 0; i < count; i++) {
      const lat = centerLat + (rng() - 0.5) * 1.8;
      const lon = centerLon + (rng() - 0.5) * 1.8;
      
      const pos = new THREE.Vector3(
        radius * Math.cos(lat) * Math.sin(lon),
        radius * Math.sin(lat),
        radius * Math.cos(lat) * Math.cos(lon)
      );

      const normal = getSurfaceNormal(pos);
      let quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      
      if (rng() > 0.4) {
        // Tumbled / lying on side
        const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
        const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rng() * Math.PI * 2);
        quat.multiply(spin).multiply(tilt);
      }
      
      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      const s = 0.4 + rng() * 0.3;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [radius, centerLat, centerLon, dummy, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <cylinderGeometry args={[0.07, 0.09, 0.5, 8]} />
      <meshPhysicalMaterial color={GLASS_GREEN} roughness={0.2} transmission={0.7} />
    </instancedMesh>
  );
}
