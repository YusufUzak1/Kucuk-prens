import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface Asteroid325Props {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

// ─── Color Palette for the King ─────────────────────────────────────────────
const GOLD = '#f1c40f';
const GOLD_DARK = '#b78918';
const VELVET_RED = '#8b0000';
const VELVET_CRIMSON = '#a0121a';
const ERMINE_WHITE = '#f8f8f8';
const ERMINE_SPOT = '#1a1a1a';
const SKIN_COLOR = '#f6cca6';
const BEARD_COLOR = '#eaeaea';
const BEARD_SHADOW = '#d0d0d0';

export default function Asteroid325({ onCollidersReady }: Asteroid325Props) {
  const { config, setNpcConfig } = usePlanet();

  // Position the King at the "north pole"
  const kingLat = Math.PI / 2;
  const kingLon = 0;

  useEffect(() => {
    const r = config.radius;
    const kingPos = new THREE.Vector3(
      r * Math.cos(kingLat) * Math.sin(kingLon),
      r * Math.sin(kingLat),
      r * Math.cos(kingLat) * Math.cos(kingLon)
    );

    onCollidersReady([
      {
        position: kingPos,
        angularRadius: 1.6 / r,
        label: 'king-throne'
      }
    ]);

    setNpcConfig({
      position: kingPos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Kral', text: "Ah! İşte bir tebaa! Yaklaş da seni daha iyi göreyim.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Beni daha önce hiç görmediniz ki, kim olduğumu nereden biliyorsunuz?", speakerColor: '#4dabf7' },
        { speaker: 'Kral', text: "Krallar için dünya çok basittir. Bütün insanlar onların tebaasıdır.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Peki tam olarak neye hükmediyorsunuz?", speakerColor: '#4dabf7' },
        { speaker: 'Kral', text: "Her şeye! Bu gezegene, diğer gezegenlere, yıldızlara... Hepsi benim mutlak otoriteme boyun eğer.", speakerColor: '#ffd700' },
        { speaker: 'Küçük Prens', text: "Yıldızlar size hemen itaat eder mi?", speakerColor: '#4dabf7' },
        { speaker: 'Kral', text: "Elbette! Emirlere anında uyarlar. Ben itaatsizliğe asla katlanamam. Ama makul emirler veririm; örneğin bir generale martıya dönüşmesini emretmem!", speakerColor: '#ffd700' }
      ]
    });

  }, [config.radius, onCollidersReady, setNpcConfig]);

  // Orientation for the King's mesh
  const { position, orientation } = useMemo(() => {
    const r = config.radius;
    const pos = new THREE.Vector3(
      r * Math.cos(kingLat) * Math.sin(kingLon),
      r * Math.sin(kingLat),
      r * Math.cos(kingLat) * Math.cos(kingLon)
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

      {/* The Vast Ermine Robe Covering the Asteroid */}
      <mesh scale={1.008} receiveShadow>
        <sphereGeometry args={[config.radius, 64, 64]} />
        <meshStandardMaterial color={ERMINE_WHITE} roughness={0.85} />
      </mesh>
      
      {/* Black ermine tails scattered around the entire planet */}
      <InstancedErmineSpots radius={config.radius * 1.012} />

      {/* The King and His Majestic Throne */}
      <group position={position} quaternion={orientation}>
        <RoyalThrone />
        <KingCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Grand Ornate Throne
// ═══════════════════════════════════════════════════════════════════════════
function RoyalThrone() {
  return (
    <group position={[0, 0, 0]}>
      {/* Stone Dais / Pedestal */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.6, 1.8, 0.2, 24]} />
        <meshStandardMaterial color="#4a4039" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.35, 1.45, 0.1, 24]} />
        <meshStandardMaterial color={GOLD_DARK} metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Red Velvet Carpet on Dais */}
      <mesh position={[0, 0.28, 0.3]} receiveShadow>
        <boxGeometry args={[1.1, 0.02, 1.4]} />
        <meshStandardMaterial color={VELVET_RED} roughness={0.9} />
      </mesh>

      {/* Throne Base & Seat Frame */}
      <mesh position={[0, 0.6, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.6, 1.1]} />
        <meshStandardMaterial color="#3a1a08" roughness={0.5} />
      </mesh>
      {/* Gold Trim around Base */}
      <mesh position={[0, 0.88, -0.1]}>
        <boxGeometry args={[1.36, 0.06, 1.16]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Velvet Cushion */}
      <mesh position={[0, 0.94, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 0.12, 0.95]} />
        <meshStandardMaterial color={VELVET_CRIMSON} roughness={0.8} />
      </mesh>

      {/* Backrest - High Regal Back */}
      <group position={[0, 1.9, -0.58]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.3, 1.9, 0.22]} />
          <meshStandardMaterial color="#3a1a08" roughness={0.5} />
        </mesh>
        {/* Tufted Velvet Inset */}
        <mesh position={[0, -0.05, 0.1]} castShadow>
          <boxGeometry args={[1.05, 1.6, 0.08]} />
          <meshStandardMaterial color={VELVET_CRIMSON} roughness={0.8} />
        </mesh>
        {/* Gold Crown Crest on top of backrest */}
        <mesh position={[0, 1.05, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.1, 0.35, 12]} />
          <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Left & Right Gold Finials */}
        <mesh position={[-0.6, 0.98, 0]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.6, 0.98, 0]} castShadow>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Ornate Armrests */}
      {[-0.6, 0.6].map((x, i) => (
        <group key={`arm-${i}`} position={[x, 1.15, -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.45, 0.95]} />
            <meshStandardMaterial color="#3a1a08" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <boxGeometry args={[0.22, 0.06, 1.0]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
          </mesh>
          {/* Lion head / Spherical Armrest Knob */}
          <mesh position={[0, 0.28, 0.5]} castShadow>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* Royal Footstool */}
      <mesh position={[0, 0.38, 0.65]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.18, 0.45]} />
        <meshStandardMaterial color={VELVET_RED} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.48, 0.65]}>
        <boxGeometry args={[0.84, 0.04, 0.49]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
      </mesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Detailed The King Character
// ═══════════════════════════════════════════════════════════════════════════
function KingCharacter() {
  const kingGroupRef = useRef<THREE.Group>(null);
  const scepterArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (kingGroupRef.current) {
      // Gentle breathing motion
      kingGroupRef.current.position.y = Math.sin(t * 1.5) * 0.015;
    }
    if (scepterArmRef.current) {
      // Royal gesture with the scepter
      scepterArmRef.current.rotation.x = 0.35 + Math.sin(t * 1.2) * 0.05;
      scepterArmRef.current.rotation.z = -0.2 + Math.cos(t * 0.9) * 0.03;
    }
    if (headRef.current) {
      // Dignified slight head tilt
      headRef.current.rotation.y = Math.sin(t * 0.6) * 0.08;
      headRef.current.rotation.x = Math.sin(t * 1.0) * 0.03;
    }
  });

  return (
    <group ref={kingGroupRef} position={[0, 0.95, -0.1]}>
      {/* ─── Seated Robed Body & Lap ─── */}
      {/* Lap / Thighs draped in royal velvet */}
      <mesh position={[0, 0.22, 0.35]} scale={[1.2, 0.7, 1.1]} castShadow>
        <boxGeometry args={[0.7, 0.4, 0.75]} />
        <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
      </mesh>

      {/* Robe spreading down to footstool */}
      <mesh position={[0, 0.05, 0.6]} rotation={[0.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.38, 0.55, 0.5, 16]} />
        <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
      </mesh>

      {/* Ermine Trim along the robe hem */}
      <mesh position={[0, -0.15, 0.75]} rotation={[0.4, 0, 0]}>
        <torusGeometry args={[0.45, 0.08, 12, 24]} />
        <meshStandardMaterial color={ERMINE_WHITE} roughness={0.8} />
      </mesh>

      {/* Royal Boots peeking from beneath */}
      <mesh position={[-0.18, -0.22, 0.78]} scale={[1, 0.8, 1.4]} castShadow>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial color={GOLD_DARK} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.18, -0.22, 0.78]} scale={[1, 0.8, 1.4]} castShadow>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshStandardMaterial color={GOLD_DARK} metalness={0.6} roughness={0.4} />
      </mesh>

      {/* Torso & Velvet Kaftan */}
      <mesh position={[0, 0.65, 0.05]} castShadow>
        <capsuleGeometry args={[0.32, 0.45, 8, 16]} />
        <meshStandardMaterial color={VELVET_CRIMSON} roughness={0.7} />
      </mesh>

      {/* Gold Royal Sash / Stole */}
      <mesh position={[0, 0.68, 0.12]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.12, 0.65, 0.48]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Royal Medallion */}
      <mesh position={[0.08, 0.6, 0.38]} rotation={[0.2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 16]} />
        <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
      </mesh>

      {/* Ermine Shoulder Mantle / Fur Collar */}
      <mesh position={[0, 0.92, 0.02]} scale={[1.35, 0.6, 1.2]} castShadow>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color={ERMINE_WHITE} roughness={0.9} />
      </mesh>
      {/* Ermine Collar Spots */}
      {[-0.32, -0.15, 0, 0.15, 0.32].map((x, i) => (
        <mesh key={`colspot-${i}`} position={[x, 0.86, 0.38]} scale={[0.5, 1, 0.5]}>
          <coneGeometry args={[0.03, 0.09, 4]} />
          <meshBasicMaterial color={ERMINE_SPOT} />
        </mesh>
      ))}

      {/* ─── Left Arm (Resting on Armrest) ─── */}
      <group position={[-0.42, 0.72, 0.1]} rotation={[0.4, 0.1, -0.2]}>
        {/* Upper Sleeve (Puffy Velvet) */}
        <mesh castShadow>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.22, 0.12]} rotation={[-0.5, 0, 0]} castShadow>
          <capsuleGeometry args={[0.11, 0.22, 6, 12]} />
          <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
        </mesh>
        {/* Fur Cuff */}
        <mesh position={[0, -0.38, 0.24]} rotation={[-0.5, 0, 0]}>
          <torusGeometry args={[0.11, 0.04, 8, 16]} />
          <meshStandardMaterial color={ERMINE_WHITE} roughness={0.8} />
        </mesh>
        {/* Hand */}
        <mesh position={[-0.02, -0.45, 0.32]} scale={[1, 0.7, 1.2]} castShadow>
          <sphereGeometry args={[0.08, 14, 14]} />
          <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
        </mesh>
        {/* Signet Ring */}
        <mesh position={[-0.04, -0.45, 0.38]}>
          <boxGeometry args={[0.03, 0.03, 0.03]} />
          <meshStandardMaterial color={GOLD} metalness={0.9} />
        </mesh>
      </group>

      {/* ─── Right Arm (Holding Scepter) ─── */}
      <group ref={scepterArmRef} position={[0.42, 0.75, 0.1]} rotation={[0.35, -0.1, 0.2]}>
        {/* Upper Sleeve */}
        <mesh castShadow>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.2, 0.15]} rotation={[-0.6, 0, 0]} castShadow>
          <capsuleGeometry args={[0.11, 0.2, 6, 12]} />
          <meshStandardMaterial color={VELVET_RED} roughness={0.7} />
        </mesh>
        {/* Fur Cuff */}
        <mesh position={[0, -0.34, 0.28]} rotation={[-0.6, 0, 0]}>
          <torusGeometry args={[0.11, 0.04, 8, 16]} />
          <meshStandardMaterial color={ERMINE_WHITE} roughness={0.8} />
        </mesh>
        {/* Hand */}
        <mesh position={[0.02, -0.4, 0.36]} scale={[0.9, 0.9, 0.9]} castShadow>
          <sphereGeometry args={[0.08, 14, 14]} />
          <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
        </mesh>

        {/* ─── The Golden Royal Scepter ─── */}
        <group position={[0.02, -0.35, 0.4]} rotation={[-0.3, 0, -0.1]}>
          {/* Scepter Shaft */}
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.025, 1.1, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.2} />
          </mesh>
          {/* Scepter Crown / Orb Head */}
          <mesh position={[0, 0.78, 0]} castShadow>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Scepter Gem */}
          <mesh position={[0, 0.88, 0]}>
            <octahedronGeometry args={[0.05]} />
            <meshStandardMaterial color="#00ffff" emissive="#0088aa" emissiveIntensity={0.6} />
          </mesh>
          {/* Lower Finial */}
          <mesh position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <meshStandardMaterial color={GOLD} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* ─── Head & Majestic Features ─── */}
      <group ref={headRef} position={[0, 1.15, 0.05]}>
        {/* Face / Skull */}
        <mesh scale={[0.95, 1.05, 0.95]} castShadow>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
        </mesh>

        {/* Rosy Dignified Cheeks */}
        <mesh position={[-0.14, 0.0, 0.16]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#f0a090" transparent opacity={0.4} />
        </mesh>
        <mesh position={[0.14, 0.0, 0.16]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshStandardMaterial color="#f0a090" transparent opacity={0.4} />
        </mesh>

        {/* Noble Nose */}
        <mesh position={[0, 0.03, 0.24]} rotation={[-0.15, 0, 0]} castShadow>
          <coneGeometry args={[0.045, 0.11, 8]} />
          <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
        </mesh>

        {/* Authoritative Eyes */}
        {[-0.08, 0.08].map((x, i) => (
          <group key={`eye-${i}`} position={[x, 0.08, 0.21]}>
            <mesh scale={[1, 0.8, 0.5]}>
              <sphereGeometry args={[0.03, 14, 14]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0, 0, 0.02]} scale={[0.6, 0.6, 0.5]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshBasicMaterial color="#2c1a0e" />
            </mesh>
            {/* White Eye Reflection */}
            <mesh position={[-0.006, 0.008, 0.03]}>
              <sphereGeometry args={[0.007, 8, 8]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Eyebrows */}
            <mesh position={[0, 0.045, 0]} rotation={[0, 0, i === 0 ? -0.15 : 0.15]}>
              <boxGeometry args={[0.07, 0.02, 0.02]} />
              <meshStandardMaterial color={BEARD_COLOR} />
            </mesh>
          </group>
        ))}

        {/* ─── Majestic Flowing White Beard & Mustache ─── */}
        {/* Full Grand Beard */}
        <mesh position={[0, -0.22, 0.14]} scale={[1.1, 1.3, 1.0]} castShadow>
          <coneGeometry args={[0.22, 0.48, 16]} />
          <meshStandardMaterial color={BEARD_COLOR} roughness={0.6} />
        </mesh>
        {/* Layer 2 Beard Volume */}
        <mesh position={[0, -0.32, 0.18]} scale={[0.9, 1.1, 0.9]} castShadow>
          <coneGeometry args={[0.18, 0.42, 14]} />
          <meshStandardMaterial color={BEARD_SHADOW} roughness={0.6} />
        </mesh>
        {/* Layer 3 Beard Tip */}
        <mesh position={[0, -0.44, 0.22]} scale={[0.7, 0.8, 0.7]} castShadow>
          <coneGeometry args={[0.14, 0.32, 12]} />
          <meshStandardMaterial color={BEARD_COLOR} roughness={0.6} />
        </mesh>

        {/* Aristocratic Mustache */}
        <mesh position={[-0.08, -0.04, 0.23]} rotation={[0.2, -0.2, 0.35]} castShadow>
          <capsuleGeometry args={[0.032, 0.14, 6, 10]} />
          <meshStandardMaterial color={BEARD_COLOR} roughness={0.6} />
        </mesh>
        <mesh position={[0.08, -0.04, 0.23]} rotation={[0.2, 0.2, -0.35]} castShadow>
          <capsuleGeometry args={[0.032, 0.14, 6, 10]} />
          <meshStandardMaterial color={BEARD_COLOR} roughness={0.6} />
        </mesh>

        {/* Side Hair & Back Hair */}
        <mesh position={[0, 0.05, -0.1]} scale={[1.05, 0.9, 1.0]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color={BEARD_COLOR} roughness={0.6} />
        </mesh>

        {/* ─── The Grand Imperial Crown ─── */}
        <group position={[0, 0.26, -0.02]} rotation={[-0.1, 0, 0]}>
          {/* Crown Base Ring */}
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.25, 0.08, 20]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
          </mesh>
          {/* Inner Velvet Cap */}
          <mesh position={[0, 0.08, 0]}>
            <sphereGeometry args={[0.23, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={VELVET_RED} roughness={0.8} />
          </mesh>
          {/* Crown Spikes / Fleurons */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
            const angle = (idx / 8) * Math.PI * 2;
            const isTall = idx % 2 === 0;
            return (
              <group key={`spike-${idx}`} position={[Math.sin(angle) * 0.24, 0.08, Math.cos(angle) * 0.24]}>
                <mesh castShadow>
                  <coneGeometry args={[0.045, isTall ? 0.22 : 0.14, 6]} />
                  <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.15} />
                </mesh>
                {/* Jewel on Tall Spikes */}
                {isTall && (
                  <mesh position={[0, 0.12, 0]}>
                    <sphereGeometry args={[0.025, 8, 8]} />
                    <meshStandardMaterial color={idx % 4 === 0 ? '#ff0033' : '#00cc44'} metalness={0.4} roughness={0.1} />
                  </mesh>
                )}
              </group>
            );
          })}
          {/* Top Cross / Finial on Crown */}
          <mesh position={[0, 0.32, 0]} castShadow>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Helper to scatter black spots (ermine tails) across the planet
// ═══════════════════════════════════════════════════════════════════════════
function InstancedErmineSpots({ radius }: { radius: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 120;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!meshRef.current) return;
    let seed = 999;
    const rng = () => { const x = Math.sin(seed++) * 10000; return x - Math.floor(x); };

    for (let i = 0; i < count; i++) {
      const u = rng();
      const v = rng();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      
      const pos = new THREE.Vector3(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi)
      );

      const normal = getSurfaceNormal(pos);
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
      
      dummy.position.copy(pos);
      dummy.quaternion.copy(quat);
      const s = 0.8 + rng() * 0.4;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [radius, dummy, count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <coneGeometry args={[0.07, 0.22, 4]} />
      <meshBasicMaterial color={ERMINE_SPOT} />
    </instancedMesh>
  );
}
