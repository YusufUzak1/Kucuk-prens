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
const LAMP_IRON = '#1e272e';
const LAMP_GOLD = '#f39c12';
const CAP_BROWN = '#4b382a';
const SHIRT_WORK = '#dcdde1';
const SUSPENDERS_LEATHER = '#2f1e14';
const TROUSERS_RUSTIC = '#57606f';
const BOOTS_LEATHER = '#2f3542';
const BANDANA_RED = '#e74c3c';
const SKIN_COLOR = '#f6cca6';

export default function Asteroid329({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 1.0;
  const lon = 0;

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
        angularRadius: 1.2 / r,
        label: 'lamplighter'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Fenerci', text: "Günaydın. (Feneri söndürür)", speakerColor: '#f1c40f' },
        { speaker: 'Küçük Prens', text: "Günaydın. Fenerini neden söndürdün?", speakerColor: '#4dabf7' },
        { speaker: 'Fenerci', text: "Talimat böyle. İyi akşamlar. (Feneri tekrar yakar)", speakerColor: '#f1c40f' },
        { speaker: 'Küçük Prens', text: "Peki şimdi neden yaktın?", speakerColor: '#4dabf7' },
        { speaker: 'Fenerci', text: "Talimat böyle işte! Korkunç bir meslek bu. Eskiden gezegen yavaş dönerdi; sabah söndürür, akşam yakardım. Günün geri kalanında dinlenirdim.", speakerColor: '#f1c40f' },
        { speaker: 'Küçük Prens', text: "Peki talimat mı değişti?", speakerColor: '#4dabf7' },
        { speaker: 'Fenerci', text: "Hayır, trajedi de burada ya! Talimat değişmedi ama gezegen yıldan yıla daha hızlı dönmeye başladı! Şimdi dakikada bir tur atıyor, bir saniye bile uyuyamıyorum!", speakerColor: '#f1c40f' },
        { speaker: 'Küçük Prens', text: "(İçinden) İşte bu adam diğerleri gibi gülünç değil. Çünkü kendinden başka bir şeyle meşgul...", speakerColor: '#4dabf7' }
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

      {/* Street Lamp & Diligent Lamplighter */}
      <group position={position} quaternion={orientation}>
        <VictorianStreetLamp />
        <LamplighterCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Ornate Victorian Street Gas Lamp
// ═══════════════════════════════════════════════════════════════════════════
function VictorianStreetLamp() {
  const flameLightRef = useRef<THREE.PointLight>(null);
  const flameMeshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Warm flickering flame simulation
    const flicker = 1.0 + Math.sin(t * 12.0) * 0.15 + Math.cos(t * 23.0) * 0.1;
    if (flameLightRef.current) {
      flameLightRef.current.intensity = 4.5 * flicker;
    }
    if (flameMeshRef.current) {
      flameMeshRef.current.scale.setScalar(0.9 + flicker * 0.15);
    }
  });

  return (
    <group position={[0, 0, -0.9]}>
      {/* Heavy Ornate Cast-Iron Base */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.35, 0.4, 16]} />
        <meshStandardMaterial color={LAMP_IRON} roughness={0.6} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color={LAMP_IRON} roughness={0.6} metalness={0.8} />
      </mesh>

      {/* Fluted Lamp Post */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 2.5, 12]} />
        <meshStandardMaterial color={LAMP_IRON} roughness={0.6} metalness={0.8} />
      </mesh>

      {/* Ladder-rest Crossbar */}
      <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
        <meshStandardMaterial color={LAMP_IRON} roughness={0.6} metalness={0.8} />
      </mesh>
      {/* Brass Knobs on Crossbar Ends */}
      {[-0.4, 0.4].map((x, i) => (
        <mesh key={`bar-end-${i}`} position={[x, 2.8, 0]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color={LAMP_GOLD} metalness={0.9} />
        </mesh>
      ))}

      {/* Decorative Bracket under Lantern */}
      <mesh position={[0, 3.1, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.08, 0.2, 12]} />
        <meshStandardMaterial color={LAMP_IRON} roughness={0.6} metalness={0.8} />
      </mesh>

      {/* ─── Six-Sided Gas Lantern Housing ─── */}
      <group position={[0, 3.5, 0]}>
        {/* Lantern Base Plate */}
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.26, 0.2, 0.06, 6]} />
          <meshStandardMaterial color={LAMP_IRON} roughness={0.5} metalness={0.8} />
        </mesh>

        {/* Lantern Glass Body */}
        <mesh>
          <cylinderGeometry args={[0.32, 0.24, 0.44, 6, 1, true]} />
          <meshPhysicalMaterial
            color="#fff8e7"
            transparent
            opacity={0.35}
            roughness={0.1}
            transmission={0.85}
            ior={1.5}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Lantern Iron Struts */}
        <mesh>
          <cylinderGeometry args={[0.325, 0.245, 0.45, 6, 1, true]} />
          <meshStandardMaterial color={LAMP_IRON} wireframe />
        </mesh>

        {/* Lantern Hood / Roof Cap */}
        <mesh position={[0, 0.3, 0]} castShadow>
          <coneGeometry args={[0.38, 0.25, 6]} />
          <meshStandardMaterial color={LAMP_IRON} roughness={0.5} metalness={0.8} />
        </mesh>
        {/* Top Brass Finial */}
        <mesh position={[0, 0.48, 0]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color={LAMP_GOLD} metalness={0.9} />
        </mesh>

        {/* ─── The Living Gas Flame ─── */}
        <mesh ref={flameMeshRef} position={[0, 0, 0]}>
          <coneGeometry args={[0.06, 0.16, 10]} />
          <meshBasicMaterial color="#ffeaa7" />
        </mesh>
        <mesh position={[0, -0.02, 0]} scale={[1, 0.8, 1]}>
          <sphereGeometry args={[0.05, 10, 10]} />
          <meshBasicMaterial color="#ff9f43" />
        </mesh>

        {/* Dynamic Warm Light from Lantern */}
        <pointLight
          ref={flameLightRef}
          position={[0, 0, 0]}
          color="#ffc048"
          intensity={4.5}
          distance={12}
          decay={2}
          castShadow
        />

        {/* Golden Light Sparkles around Lantern */}
        <Sparkles position={[0, 0, 0]} count={16} scale={[1.2, 1.2, 1.2]} size={2.5} speed={0.4} color="#ffdd59" />
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// The Lamplighter Character (Holding Long Wick Pole)
// ═══════════════════════════════════════════════════════════════════════════
function LamplighterCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const poleArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      // Gentle breathing
      rootRef.current.position.y = Math.sin(t * 1.5) * 0.01;
    }

    if (poleArmRef.current) {
      // Reaching up and adjusting pole tip at the lamp
      poleArmRef.current.rotation.x = -0.7 + Math.sin(t * 1.8) * 0.04;
      poleArmRef.current.rotation.z = -0.15 + Math.cos(t * 1.2) * 0.02;
    }

    if (headRef.current) {
      // Looking up dutifully at the street lamp
      headRef.current.rotation.x = -0.45 + Math.sin(t * 1.5) * 0.03;
      headRef.current.rotation.y = 0.1 + Math.sin(t * 0.8) * 0.05;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* ─── Heavy Work Boots ─── */}
      {[-0.14, 0.14].map((x, i) => (
        <group key={`l-boot-${i}`} position={[x, 0.08, 0]}>
          <mesh position={[0, 0, 0.06]} scale={[1, 0.75, 1.4]} castShadow>
            <sphereGeometry args={[0.08, 12, 12]} />
            <meshStandardMaterial color={BOOTS_LEATHER} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.075, 0.08, 0.1, 10]} />
            <meshStandardMaterial color={BOOTS_LEATHER} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* ─── Trousers with Suspenders ─── */}
      {[-0.14, 0.14].map((x, i) => (
        <mesh key={`l-leg-${i}`} position={[x, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.075, 0.7, 12]} />
          <meshStandardMaterial color={TROUSERS_RUSTIC} roughness={0.8} />
        </mesh>
      ))}

      {/* ─── Torso & Worker Shirt ─── */}
      <group position={[0, 1.05, 0]}>
        {/* Torso */}
        <mesh scale={[1.05, 1.1, 0.95]} castShadow>
          <capsuleGeometry args={[0.2, 0.35, 8, 16]} />
          <meshStandardMaterial color={SHIRT_WORK} roughness={0.8} />
        </mesh>

        {/* Leather Suspenders over Shoulders */}
        {[-0.1, 0.1].map((x, i) => (
          <mesh key={`susp-${i}`} position={[x, 0.04, 0]} scale={[1, 1, 1.05]}>
            <boxGeometry args={[0.035, 0.48, 0.42]} />
            <meshStandardMaterial color={SUSPENDERS_LEATHER} roughness={0.7} />
          </mesh>
        ))}

        {/* Red Polka-Dot Neck Neckerchief */}
        <mesh position={[0, 0.26, 0.12]}>
          <torusGeometry args={[0.08, 0.03, 8, 14]} />
          <meshStandardMaterial color={BANDANA_RED} roughness={0.6} />
        </mesh>
        <mesh position={[0.02, 0.18, 0.17]} rotation={[0.2, 0, 0.3]}>
          <coneGeometry args={[0.04, 0.1, 6]} />
          <meshStandardMaterial color={BANDANA_RED} roughness={0.6} />
        </mesh>

        {/* ─── Left Arm (Guiding the Lamp Pole) ─── */}
        <group position={[-0.26, 0.18, 0]} rotation={[-0.5, 0.2, 0.3]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
            <meshStandardMaterial color={SHIRT_WORK} roughness={0.8} />
          </mesh>
          <group position={[0, -0.22, 0]} rotation={[-1.1, 0.4, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.22, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
            {/* Hand gripping pole */}
            <mesh position={[0, -0.22, 0]} scale={[0.9, 0.9, 0.9]} castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* ─── Right Arm (Holding Lamplighter Pole Upwards) ─── */}
        <group ref={poleArmRef} position={[0.26, 0.2, 0]} rotation={[-0.7, -0.15, -0.15]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.06, 0.24, 6, 10]} />
            <meshStandardMaterial color={SHIRT_WORK} roughness={0.8} />
          </mesh>
          <group position={[0, -0.22, 0]} rotation={[-0.9, -0.3, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.22, 6, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
            {/* Hand gripping pole */}
            <mesh position={[0, -0.22, 0]} scale={[0.9, 0.9, 0.9]} castShadow>
              <sphereGeometry args={[0.055, 10, 10]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>

            {/* ─── The Long Brass Lamplighter Pole ─── */}
            <group position={[0, -0.2, 0]} rotation={[0.6, 0, 0]}>
              {/* Brass Pole Shaft */}
              <mesh position={[0, 0.9, 0]} castShadow>
                <cylinderGeometry args={[0.016, 0.02, 2.6, 10]} />
                <meshStandardMaterial color={LAMP_GOLD} metalness={0.85} roughness={0.3} />
              </mesh>
              {/* Wick Extinguisher Cup / Hook at the top */}
              <mesh position={[0, 2.22, 0]} castShadow>
                <coneGeometry args={[0.04, 0.1, 8]} />
                <meshStandardMaterial color={LAMP_GOLD} metalness={0.9} />
              </mesh>
              <mesh position={[0.03, 2.2, 0]} rotation={[0, 0, 0.6]}>
                <cylinderGeometry args={[0.008, 0.008, 0.08, 6]} />
                <meshStandardMaterial color={LAMP_GOLD} metalness={0.9} />
              </mesh>
            </group>
          </group>
        </group>

        {/* ─── Head & Dutiful Expression Looking Up ─── */}
        <group ref={headRef} position={[0, 0.46, 0.04]} rotation={[-0.45, 0.1, 0]}>
          {/* Face */}
          <mesh scale={[0.9, 1.05, 0.95]} castShadow>
            <sphereGeometry args={[0.19, 18, 18]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* Honest Warm Cheeks & Nose */}
          <mesh position={[0, 0.01, 0.19]} rotation={[-0.1, 0, 0]} castShadow>
            <coneGeometry args={[0.038, 0.1, 8]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>
          <mesh position={[-0.1, -0.01, 0.14]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#f0a090" transparent opacity={0.4} />
          </mesh>
          <mesh position={[0.1, -0.01, 0.14]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#f0a090" transparent opacity={0.4} />
          </mesh>

          {/* Tired yet Dedicated Eyes Looking Up */}
          {[-0.065, 0.065].map((x, i) => (
            <group key={`l-eye-${i}`} position={[x, 0.06, 0.16]}>
              <mesh scale={[1, 0.8, 0.4]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Pupil shifted upwards */}
              <mesh position={[0, 0.006, 0.015]} scale={[0.6, 0.6, 0.5]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshBasicMaterial color="#3b2b1e" />
              </mesh>
              {/* Eyebrow */}
              <mesh position={[0, 0.035, 0]} rotation={[0, 0, i === 0 ? -0.1 : 0.1]}>
                <boxGeometry args={[0.055, 0.015, 0.015]} />
                <meshStandardMaterial color="#3b2b1e" />
              </mesh>
            </group>
          ))}

          {/* Weary, Faithful Smile */}
          <mesh position={[0, -0.07, 0.17]} rotation={[0.2, 0, 0]}>
            <torusGeometry args={[0.025, 0.005, 6, 10, Math.PI * 0.8]} />
            <meshStandardMaterial color="#8a4436" />
          </mesh>

          {/* ─── 19th Century Newsboy / Flat Cap ─── */}
          <group position={[0, 0.12, -0.02]} rotation={[0.1, 0, -0.1]}>
            {/* Cap Dome / Puffy Top */}
            <mesh position={[0, 0.06, 0]} scale={[1.15, 0.6, 1.2]} castShadow>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshStandardMaterial color={CAP_BROWN} roughness={0.8} />
            </mesh>
            {/* Cap Button on top */}
            <mesh position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.025, 8, 8]} />
              <meshStandardMaterial color={CAP_BROWN} roughness={0.8} />
            </mesh>
            {/* Curved Visor / Brim */}
            <mesh position={[0, 0.02, 0.16]} rotation={[0.3, 0, 0]} castShadow>
              <boxGeometry args={[0.22, 0.02, 0.12]} />
              <meshStandardMaterial color={CAP_BROWN} roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
