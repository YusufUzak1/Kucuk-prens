import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface AsteroidProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

// ─── Colors ─────────────────────────────────────────────────────────────────
const VEST_CHARCOAL = '#2c3e50';
const SHIRT_WHITE = '#ecf0f1';
const TIE_BURGUNDY = '#7b1113';
const SKIN_COLOR = '#f6cca6';
const HAIR_GREY = '#7f8c8d';
const DESK_MAHOGANY = '#3d2314';
const GOLD_ACCENT = '#f1c40f';
const BRASS = '#d4ac0d';

export default function Asteroid328({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.2;
  const lon = -0.5;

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
        angularRadius: 1.5 / r,
        label: 'businessman'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4.5,
      dialogue: [
        { speaker: 'İş Adamı', text: "Üç ve iki beş eder. Beş ve yedi on iki. On iki ve üç on beş. Günaydın. On beş ve yedi yirmi iki... Zamanım yok! Beş yüz bir milyon altı yüz yirmi iki bin yedi yüz otuz bir...", speakerColor: '#e67e22' },
        { speaker: 'Küçük Prens', text: "Beş yüz milyon ne?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Eh? Hâlâ burada mısın sen? Elli dört yıldır bu gezegendeyim, sadece üç kez rahatsız edildim! Ben ciddi bir adamım, saçmalıklarla uğraşacak vaktim yok!", speakerColor: '#e67e22' },
        { speaker: 'Küçük Prens', text: "Peki beş yüz milyon ne?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Şu gökyüzünde parıldayan küçük şeyler! Yıldızlar! Onları sayıyorum, tekrar sayıyorum. Zor bir iş ama ben ciddi bir adamım!", speakerColor: '#e67e22' },
        { speaker: 'Küçük Prens', text: "Peki yıldızlara sahip olmak ne işine yarıyor?", speakerColor: '#4dabf7' },
        { speaker: 'İş Adamı', text: "Beni zengin yapıyor! Zengin olunca da başkası keşfederse yeni yıldızlar satın alabiliyorum!", speakerColor: '#e67e22' }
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
  }, [config.radius, lat, lon]);

  return (
    <>
      <Planet />
      <Atmosphere />

      {/* Desk, Safe & Businessman */}
      <group position={position} quaternion={orientation}>
        <ExecutiveDesk />
        <StarSafe />
        <BusinessmanCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Massive Executive Mahogany Desk with Ledgers & Abacus
// ═══════════════════════════════════════════════════════════════════════════
function ExecutiveDesk() {
  return (
    <group position={[0, 0, 0.7]}>
      {/* Heavy Wooden Desk Top */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.1, 1.2]} />
        <meshStandardMaterial color={DESK_MAHOGANY} roughness={0.6} />
      </mesh>
      {/* Green Felt Desk Blotter */}
      <mesh position={[0, 0.805, 0]} receiveShadow>
        <boxGeometry args={[1.4, 0.01, 0.8]} />
        <meshStandardMaterial color="#1b4d3e" roughness={0.9} />
      </mesh>

      {/* Left Drawer Pedestal */}
      <mesh position={[-0.85, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.68, 1.1]} />
        <meshStandardMaterial color={DESK_MAHOGANY} roughness={0.6} />
      </mesh>
      {/* Right Drawer Pedestal */}
      <mesh position={[0.85, 0.38, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.6, 0.68, 1.1]} />
        <meshStandardMaterial color={DESK_MAHOGANY} roughness={0.6} />
      </mesh>
      {/* Brass Handles on Drawers */}
      {[-0.85, 0.85].map((x, i) => (
        <group key={`handles-${i}`} position={[x, 0, 0.56]}>
          {[0.2, 0.4, 0.6].map((y, j) => (
            <mesh key={`handle-${j}`} position={[0, y, 0]}>
              <boxGeometry args={[0.16, 0.03, 0.02]} />
              <meshStandardMaterial color={BRASS} metalness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ─── Office Props on the Desk ─── */}
      {/* Antique Abacus (Sayma Tahtası) */}
      <group position={[0.7, 0.86, -0.15]} rotation={[0, -0.3, 0]}>
        {/* Abacus Frame */}
        <mesh castShadow>
          <boxGeometry args={[0.45, 0.04, 0.3]} />
          <meshStandardMaterial color="#5c3826" />
        </mesh>
        {/* Inner cutout */}
        <mesh position={[0, 0.03, 0]}>
          <boxGeometry args={[0.39, 0.02, 0.24]} />
          <meshStandardMaterial color="#301f16" />
        </mesh>
        {/* Colorful Counting Beads */}
        {[-0.14, -0.07, 0, 0.07, 0.14].map((x, col) => (
          <group key={`beadcol-${col}`} position={[x, 0.05, 0]}>
            {[-0.08, -0.04, 0.04, 0.08].map((z, row) => (
              <mesh key={`bead-${row}`} position={[0, 0, z]}>
                <sphereGeometry args={[0.016, 8, 8]} />
                <meshStandardMaterial color={col % 2 === 0 ? '#e74c3c' : '#f39c12'} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Open Accounting Ledger Book */}
      <group position={[-0.1, 0.82, 0]} rotation={[0, 0.05, 0]}>
        {/* Left Page */}
        <mesh position={[-0.2, 0, 0]} rotation={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[0.38, 0.02, 0.52]} />
          <meshStandardMaterial color="#fdfbf7" roughness={0.8} />
        </mesh>
        {/* Right Page */}
        <mesh position={[0.2, 0, 0]} rotation={[0, 0, 0.05]} castShadow>
          <boxGeometry args={[0.38, 0.02, 0.52]} />
          <meshStandardMaterial color="#fdfbf7" roughness={0.8} />
        </mesh>
        {/* Ledger Spine */}
        <mesh position={[0, -0.01, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.54, 8]} />
          <meshStandardMaterial color="#8b0000" />
        </mesh>
      </group>

      {/* Stacks of Paper Calculations */}
      <mesh position={[-0.75, 0.84, 0.1]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.42, 0.08, 0.55]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.7} />
      </mesh>

      {/* Glass Inkwell & Brass Dip-Pen */}
      <group position={[0.45, 0.84, 0.25]}>
        <mesh castShadow>
          <boxGeometry args={[0.09, 0.08, 0.09]} />
          <meshPhysicalMaterial color="#1a1a2e" roughness={0.1} transmission={0.6} />
        </mesh>
        {/* Pen sticking out */}
        <mesh position={[0.02, 0.12, 0]} rotation={[0.2, 0, -0.4]} castShadow>
          <cylinderGeometry args={[0.008, 0.012, 0.28, 8]} />
          <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
        </mesh>
      </group>

      {/* Cigar in Brass Ashtray */}
      <group position={[-0.45, 0.83, 0.35]}>
        <mesh>
          <cylinderGeometry args={[0.07, 0.06, 0.03, 12]} />
          <meshStandardMaterial color={BRASS} metalness={0.8} />
        </mesh>
        {/* Smoldering Cigar */}
        <mesh position={[0.02, 0.03, 0]} rotation={[0, 0.4, 0.1]}>
          <cylinderGeometry args={[0.015, 0.015, 0.1, 8]} />
          <meshStandardMaterial color="#5c3826" />
        </mesh>
        {/* Glowing Ash Tip */}
        <mesh position={[0.06, 0.035, 0.02]}>
          <sphereGeometry args={[0.016, 6, 6]} />
          <meshBasicMaterial color="#ff4500" />
        </mesh>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Safe Chest Overflowing with Stars
// ═══════════════════════════════════════════════════════════════════════════
function StarSafe() {
  return (
    <group position={[-1.6, 0, 0.2]} rotation={[0, 0.4, 0]}>
      {/* Heavy Iron Safe Body */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 0.9, 0.8]} />
        <meshStandardMaterial color="#2d3436" metalness={0.8} roughness={0.4} />
      </mesh>
      {/* Safe Dial & Handle */}
      <mesh position={[0, 0.5, 0.42]}>
        <cylinderGeometry args={[0.1, 0.1, 0.04, 16]} />
        <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
      </mesh>
      <mesh position={[0.2, 0.5, 0.43]} rotation={[0, 0, 0.4]}>
        <boxGeometry args={[0.15, 0.04, 0.03]} />
        <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
      </mesh>

      {/* Glowing Star Sparkles from the safe */}
      <Sparkles position={[0, 1.0, 0]} count={15} scale={[0.8, 0.8, 0.8]} size={2.5} speed={0.4} color="#ffd700" />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// The Businessman Character (Deep in Calculations)
// ═══════════════════════════════════════════════════════════════════════════
function BusinessmanCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const writeArmRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      // Focused breathing
      rootRef.current.position.y = Math.sin(t * 2.0) * 0.01;
    }

    if (writeArmRef.current) {
      // Rapid pen writing / finger tapping calculation motion!
      writeArmRef.current.rotation.z = -0.2 + Math.sin(t * 7.0) * 0.06;
      writeArmRef.current.rotation.x = 0.8 + Math.cos(t * 5.0) * 0.04;
    }

    if (headRef.current) {
      // Counting nods ("501 million, 622 thousand...")
      headRef.current.rotation.x = 0.35 + Math.sin(t * 3.5) * 0.04;
      headRef.current.rotation.y = Math.sin(t * 1.2) * 0.06;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* ─── Office Chair ─── */}
      <group position={[0, 0, 0]}>
        {/* Seat Cushion */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[0.65, 0.12, 0.6]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        {/* Leather Backrest */}
        <mesh position={[0, 1.0, -0.32]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.62, 0.9, 0.1]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        {/* Chair Base */}
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.45, 8]} />
          <meshStandardMaterial color="#333333" metalness={0.7} />
        </mesh>
      </group>

      {/* ─── Seated Businessman Torso & Waistcoat ─── */}
      <group position={[0, 0.55, 0]}>
        {/* Thighs / Trousers */}
        <mesh position={[0, 0.1, 0.22]} scale={[1.1, 0.7, 1.1]} castShadow>
          <boxGeometry args={[0.5, 0.24, 0.5]} />
          <meshStandardMaterial color={VEST_CHARCOAL} roughness={0.7} />
        </mesh>

        {/* Torso & Formal Charcoal Waistcoat */}
        <mesh position={[0, 0.48, 0.04]} scale={[1.1, 1.1, 0.95]} castShadow>
          <capsuleGeometry args={[0.23, 0.38, 8, 16]} />
          <meshStandardMaterial color={VEST_CHARCOAL} roughness={0.7} />
        </mesh>

        {/* White Shirt Collar & Burgundy Tie */}
        <mesh position={[0, 0.76, 0.16]}>
          <torusGeometry args={[0.09, 0.03, 8, 16]} />
          <meshStandardMaterial color={SHIRT_WHITE} />
        </mesh>
        {/* Burgundy Necktie */}
        <mesh position={[0, 0.58, 0.21]} rotation={[0.1, 0, 0]}>
          <boxGeometry args={[0.08, 0.32, 0.03]} />
          <meshStandardMaterial color={TIE_BURGUNDY} />
        </mesh>

        {/* Gold Pocket Watch Chain Loop across vest */}
        <mesh position={[0.08, 0.44, 0.22]} rotation={[0, 0, 0.4]}>
          <torusGeometry args={[0.07, 0.012, 6, 12, Math.PI]} />
          <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
        </mesh>

        {/* ─── Left Arm (Resting on Desk with Ledger) ─── */}
        <group position={[-0.3, 0.62, 0.1]} rotation={[0.7, 0.3, -0.3]}>
          {/* White Shirt Sleeve */}
          <mesh castShadow>
            <capsuleGeometry args={[0.07, 0.22, 6, 10]} />
            <meshStandardMaterial color={SHIRT_WHITE} roughness={0.8} />
          </mesh>
          {/* Black Sleeve Garter / Armband */}
          <mesh position={[0, -0.06, 0]}>
            <torusGeometry args={[0.072, 0.014, 6, 12]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
          {/* Forearm on Desk */}
          <group position={[0, -0.22, 0]} rotation={[-1.3, -0.2, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
            {/* Hand flat on page */}
            <mesh position={[0, -0.24, 0]} scale={[1.1, 0.6, 1.2]} castShadow>
              <sphereGeometry args={[0.065, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* ─── Right Arm (Writing / Calculating with Pen) ─── */}
        <group ref={writeArmRef} position={[0.3, 0.62, 0.1]} rotation={[0.8, -0.2, -0.2]}>
          {/* White Shirt Sleeve */}
          <mesh castShadow>
            <capsuleGeometry args={[0.07, 0.22, 6, 10]} />
            <meshStandardMaterial color={SHIRT_WHITE} roughness={0.8} />
          </mesh>
          {/* Sleeve Garter */}
          <mesh position={[0, -0.06, 0]}>
            <torusGeometry args={[0.072, 0.014, 6, 12]} />
            <meshStandardMaterial color="#111111" />
          </mesh>
          {/* Forearm writing */}
          <group position={[0, -0.22, 0]} rotation={[-1.2, 0.1, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
            {/* Hand holding gold pen */}
            <mesh position={[0, -0.22, 0]} scale={[0.9, 0.9, 0.9]} castShadow>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
            {/* Fountain Pen in hand */}
            <mesh position={[0, -0.26, 0.04]} rotation={[0.4, 0, 0]}>
              <cylinderGeometry args={[0.01, 0.014, 0.2, 8]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.85} />
            </mesh>
          </group>
        </group>

        {/* ─── Head & Intense Calculating Expression ─── */}
        <group ref={headRef} position={[0, 0.96, 0.08]} rotation={[0.35, 0, 0]}>
          {/* Skull (Balding on top) */}
          <mesh scale={[0.92, 1.05, 0.95]} castShadow>
            <sphereGeometry args={[0.21, 20, 20]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* Side Tufts of Grey Hair */}
          <mesh position={[-0.17, 0.04, -0.06]} scale={[0.6, 1.1, 1.0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color={HAIR_GREY} roughness={0.8} />
          </mesh>
          <mesh position={[0.17, 0.04, -0.06]} scale={[0.6, 1.1, 1.0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color={HAIR_GREY} roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.02, -0.16]} scale={[1.2, 0.8, 0.7]}>
            <sphereGeometry args={[0.12, 10, 10]} />
            <meshStandardMaterial color={HAIR_GREY} roughness={0.8} />
          </mesh>

          {/* Prominent Serious Nose */}
          <mesh position={[0, 0.02, 0.22]} rotation={[-0.1, 0, 0]} castShadow>
            <coneGeometry args={[0.042, 0.12, 8]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* ─── Wireframe Round Spectacles (Glasses) ─── */}
          <group position={[0, 0.07, 0.22]}>
            {/* Left Lens Frame */}
            <mesh position={[-0.07, 0, 0]}>
              <torusGeometry args={[0.04, 0.007, 8, 16]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
            </mesh>
            {/* Left Glass Lens */}
            <mesh position={[-0.07, 0, 0]}>
              <circleGeometry args={[0.038, 16]} />
              <meshPhysicalMaterial color="#ffffff" transmission={0.9} roughness={0.05} />
            </mesh>

            {/* Right Lens Frame */}
            <mesh position={[0.07, 0, 0]}>
              <torusGeometry args={[0.04, 0.007, 8, 16]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
            </mesh>
            {/* Right Glass Lens */}
            <mesh position={[0.07, 0, 0]}>
              <circleGeometry args={[0.038, 16]} />
              <meshPhysicalMaterial color="#ffffff" transmission={0.9} roughness={0.05} />
            </mesh>

            {/* Bridge between lenses */}
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.05, 0.01, 0.01]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
            </mesh>
          </group>

          {/* Furrowed Concentrating Eyebrows */}
          {[-0.07, 0.07].map((x, i) => (
            <mesh key={`b-brow-${i}`} position={[x, 0.12, 0.2]} rotation={[0, 0, i === 0 ? 0.3 : -0.3]}>
              <boxGeometry args={[0.07, 0.02, 0.02]} />
              <meshStandardMaterial color={HAIR_GREY} />
            </mesh>
          ))}

          {/* Concentrating Eyes behind glasses */}
          {[-0.07, 0.07].map((x, i) => (
            <mesh key={`b-eye-${i}`} position={[x, 0.07, 0.19]} scale={[1, 0.8, 0.3]}>
              <sphereGeometry args={[0.025, 10, 10]} />
              <meshBasicMaterial color="#111111" />
            </mesh>
          ))}

          {/* Stern Clamped Mouth with Cigar */}
          <mesh position={[0, -0.07, 0.19]}>
            <boxGeometry args={[0.08, 0.015, 0.02]} />
            <meshStandardMaterial color="#79453b" />
          </mesh>
          {/* Cigar clamped in teeth */}
          <mesh position={[0.06, -0.07, 0.24]} rotation={[0.2, 0.6, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.14, 8]} />
            <meshStandardMaterial color="#4e342e" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
