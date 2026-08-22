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
const TAILCOAT_BLUE = '#1c499c';
const TAILCOAT_LAPEL = '#0d2858';
const WAISTCOAT_CREAM = '#fdfbf7';
const GOLD_TRIM = '#f39c12';
const HAT_COLOR = '#2b2b2b';
const HAT_BAND = '#e74c3c';
const FEATHER_COLOR = '#ecf0f1';
const SKIN_COLOR = '#f6cca6';
const MUSTACHE_BROWN = '#4a2c11';
const TROUSER_GREY = '#34495e';

export default function Asteroid326({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.5;
  const lon = 1.0;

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
        label: 'conceited-man'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 4,
      dialogue: [
        { speaker: 'Kendini Beğenmiş Adam', text: "Ah! İşte bir hayranım ziyarete gelmiş! Ne harika bir gün!", speakerColor: '#ff9900' },
        { speaker: 'Küçük Prens', text: "Günaydın. Çok tuhaf ve görkemli bir şapkanız var.", speakerColor: '#4dabf7' },
        { speaker: 'Kendini Beğenmiş Adam', text: "Selam vermek için elbette! Bana tezahürat yapıldığında şapkamı kaldırıp halkımı selamlarım. Ne yazık ki buralardan pek kimse geçmez.", speakerColor: '#ff9900' },
        { speaker: 'Küçük Prens', text: "Gerçekten mi?", speakerColor: '#4dabf7' },
        { speaker: 'Kendini Beğenmiş Adam', text: "Ellerini birbirine vur, alkışla beni! Hadi, hayranlığımı göster bana!", speakerColor: '#ff9900' },
        { speaker: 'Küçük Prens', text: "Sizi takdir etmek ne anlama geliyor ki?", speakerColor: '#4dabf7' },
        { speaker: 'Kendini Beğenmiş Adam', text: "Bu gezegendeki en yakışıklı, en iyi giyinen, en zengin ve en zeki adam olduğumu kabul etmek demektir!", speakerColor: '#ff9900' }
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

      <group position={position} quaternion={orientation}>
        <VanityPedestal />
        <ConceitedManCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Vanity Pedestal & Gold Mirror
// ═══════════════════════════════════════════════════════════════════════════
function VanityPedestal() {
  return (
    <group position={[1.4, 0, 0.4]} rotation={[0, -0.6, 0]}>
      {/* Marble Pedestal */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.38, 0.7, 16]} />
        <meshStandardMaterial color="#ecf0f1" roughness={0.4} />
      </mesh>
      {/* Gold Ring on Pedestal */}
      <mesh position={[0, 0.71, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.04, 16]} />
        <meshStandardMaterial color={GOLD_TRIM} metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Ornate Standing Vanity Mirror */}
      <group position={[0, 1.25, 0]} rotation={[0.1, 0, 0]}>
        {/* Mirror Frame */}
        <mesh castShadow>
          <torusGeometry args={[0.36, 0.05, 12, 24]} />
          <meshStandardMaterial color={GOLD_TRIM} metalness={0.85} roughness={0.2} />
        </mesh>
        {/* Mirror Reflective Glass */}
        <mesh>
          <circleGeometry args={[0.35, 24]} />
          <meshStandardMaterial color="#a0c4ff" metalness={0.95} roughness={0.05} />
        </mesh>
        {/* Mirror Stand Arms */}
        <mesh position={[0, -0.42, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 0.25, 12]} />
          <meshStandardMaterial color={GOLD_TRIM} metalness={0.85} />
        </mesh>
        {/* Crown ornament on top of mirror */}
        <mesh position={[0, 0.44, 0]}>
          <coneGeometry args={[0.08, 0.12, 6]} />
          <meshStandardMaterial color={GOLD_TRIM} metalness={0.85} />
        </mesh>
      </group>

      {/* Perfume / Cologne Bottle on pedestal */}
      <group position={[0.16, 0.76, 0.1]}>
        <mesh castShadow>
          <boxGeometry args={[0.08, 0.12, 0.08]} />
          <meshPhysicalMaterial color="#ff7675" transmission={0.7} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.04, 8]} />
          <meshStandardMaterial color={GOLD_TRIM} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// The Conceited Man (Kendini Beğenmiş Adam)
// ═══════════════════════════════════════════════════════════════════════════
function ConceitedManCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const hatArmRef = useRef<THREE.Group>(null);
  const hatRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    
    if (rootRef.current) {
      // Pompous chest puff / swaying
      rootRef.current.rotation.y = Math.sin(t * 0.8) * 0.05;
      rootRef.current.position.y = Math.sin(t * 1.6) * 0.01;
    }

    // Theatrical Hat Tipping Greeting Motion!
    if (hatArmRef.current && hatRef.current) {
      // Cycle between resting hat and lifting it high to salute
      const saluteCycle = (Math.sin(t * 1.4) + 1) * 0.5; // 0 to 1
      
      // Arm lifts
      hatArmRef.current.rotation.x = -0.6 - saluteCycle * 0.9;
      hatArmRef.current.rotation.z = -0.35 + saluteCycle * 0.4;

      // Hat lifts and tips forward
      hatRef.current.position.y = 0.58 + saluteCycle * 0.35;
      hatRef.current.position.z = 0.05 + saluteCycle * 0.22;
      hatRef.current.rotation.x = 0.15 - saluteCycle * 0.45;
      hatRef.current.rotation.z = saluteCycle * 0.2;
    }

    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 1.4) * 0.06;
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* ─── Dapper Shoes & Spats ─── */}
      {[-0.14, 0.14].map((x, i) => (
        <group key={`foot-${i}`} position={[x, 0.08, 0]}>
          {/* Polished Black Shoe */}
          <mesh position={[0, 0, 0.06]} scale={[1, 0.7, 1.4]} castShadow>
            <sphereGeometry args={[0.08, 14, 14]} />
            <meshStandardMaterial color="#111111" roughness={0.2} metalness={0.4} />
          </mesh>
          {/* White Spat / Gaiter over ankle */}
          <mesh position={[0, 0.06, 0.02]} castShadow>
            <cylinderGeometry args={[0.075, 0.085, 0.1, 12]} />
            <meshStandardMaterial color="#f0f3f4" roughness={0.6} />
          </mesh>
          {/* Gold Spat Buttons */}
          <mesh position={[i === 0 ? -0.075 : 0.075, 0.06, 0.02]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* ─── Slender Legs & Striped Trousers ─── */}
      {[-0.14, 0.14].map((x, i) => (
        <group key={`leg-${i}`} position={[x, 0.45, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.07, 0.7, 12]} />
            <meshStandardMaterial color={TROUSER_GREY} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* ─── Torso & Tailcoat Ensemble ─── */}
      <group position={[0, 1.1, 0]}>
        {/* Crisp White Waistcoat */}
        <mesh position={[0, 0, 0.02]} scale={[1.1, 1.1, 0.9]} castShadow>
          <capsuleGeometry args={[0.2, 0.32, 8, 16]} />
          <meshStandardMaterial color={WAISTCOAT_CREAM} roughness={0.6} />
        </mesh>
        {/* Waistcoat Gold Buttons */}
        {[0.08, 0.01, -0.06].map((y, i) => (
          <mesh key={`btn-${i}`} position={[0, y, 0.22]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.9} />
          </mesh>
        ))}

        {/* Royal Blue Tailcoat Jacket */}
        <mesh position={[0, 0.04, -0.03]} scale={[1.16, 1.08, 1.05]} castShadow>
          <capsuleGeometry args={[0.21, 0.34, 8, 16]} />
          <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
        </mesh>

        {/* Tailcoat Lapels */}
        <mesh position={[-0.1, 0.1, 0.17]} rotation={[0.2, 0.3, -0.2]}>
          <boxGeometry args={[0.08, 0.25, 0.02]} />
          <meshStandardMaterial color={TAILCOAT_LAPEL} roughness={0.4} />
        </mesh>
        <mesh position={[0.1, 0.1, 0.17]} rotation={[0.2, -0.3, 0.2]}>
          <boxGeometry args={[0.08, 0.25, 0.02]} />
          <meshStandardMaterial color={TAILCOAT_LAPEL} roughness={0.4} />
        </mesh>

        {/* Long Coat Tails hanging behind */}
        <mesh position={[-0.1, -0.38, -0.16]} rotation={[-0.2, 0.05, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.03]} />
          <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
        </mesh>
        <mesh position={[0.1, -0.38, -0.16]} rotation={[-0.2, -0.05, 0]} castShadow>
          <boxGeometry args={[0.14, 0.5, 0.03]} />
          <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
        </mesh>

        {/* High Wing Collar & Red Dapper Bowtie */}
        <mesh position={[0, 0.28, 0.15]}>
          <torusGeometry args={[0.08, 0.025, 8, 16]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {/* Red Bowtie */}
        <group position={[0, 0.24, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#e74c3c" roughness={0.4} />
          </mesh>
          <mesh position={[-0.04, 0, 0]} rotation={[0, 0, 0.3]}>
            <coneGeometry args={[0.035, 0.06, 6]} />
            <meshStandardMaterial color="#e74c3c" roughness={0.4} />
          </mesh>
          <mesh position={[0.04, 0, 0]} rotation={[0, 0, -0.3]}>
            <coneGeometry args={[0.035, 0.06, 6]} />
            <meshStandardMaterial color="#e74c3c" roughness={0.4} />
          </mesh>
        </group>

        {/* ─── Left Arm (Akımbo on Hip - Pompous Posture) ─── */}
        <group position={[-0.28, 0.18, 0]} rotation={[0.4, 0.2, -0.9]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 12]} />
            <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
          </mesh>
          {/* Forearm angled back to hip */}
          <group position={[0, -0.22, 0]} rotation={[1.6, 0, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.2, 6, 12]} />
              <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
            </mesh>
            {/* White Cuff */}
            <mesh position={[0, -0.16, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Hand on Hip */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* ─── Right Arm (Reaching up to Tip Hat) ─── */}
        <group ref={hatArmRef} position={[0.28, 0.2, 0]} rotation={[-0.8, -0.3, 0.2]}>
          <mesh castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 12]} />
            <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
          </mesh>
          {/* Forearm bent upward to hat */}
          <group position={[0, -0.22, 0]} rotation={[-1.2, 0.4, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.055, 0.22, 6, 12]} />
              <meshStandardMaterial color={TAILCOAT_BLUE} roughness={0.6} />
            </mesh>
            {/* White Cuff */}
            <mesh position={[0, -0.16, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 12]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
            {/* Hand gripping hat brim */}
            <mesh position={[0, -0.22, 0]} castShadow>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* ─── Head & Smug Handsome Expression ─── */}
        <group ref={headRef} position={[0, 0.48, 0.04]}>
          {/* Face */}
          <mesh scale={[0.9, 1.05, 0.95]} castShadow>
            <sphereGeometry args={[0.2, 20, 20]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* Rosy Cheeks */}
          <mesh position={[-0.11, -0.01, 0.14]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#f0a090" transparent opacity={0.45} />
          </mesh>
          <mesh position={[0.11, -0.01, 0.14]}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color="#f0a090" transparent opacity={0.45} />
          </mesh>

          {/* Pointy Refined Nose */}
          <mesh position={[0, 0.02, 0.2]} rotation={[-0.1, 0, 0]} castShadow>
            <coneGeometry args={[0.035, 0.09, 8]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* Dashing Handlebar Mustache (Waxed Tips Curling Up!) */}
          <mesh position={[-0.07, -0.04, 0.19]} rotation={[0.2, -0.2, 0.6]} castShadow>
            <capsuleGeometry args={[0.024, 0.12, 6, 10]} />
            <meshStandardMaterial color={MUSTACHE_BROWN} roughness={0.5} />
          </mesh>
          <mesh position={[0.07, -0.04, 0.19]} rotation={[0.2, 0.2, -0.6]} castShadow>
            <capsuleGeometry args={[0.024, 0.12, 6, 10]} />
            <meshStandardMaterial color={MUSTACHE_BROWN} roughness={0.5} />
          </mesh>
          {/* Mustache Tip Curls */}
          <mesh position={[-0.14, -0.01, 0.18]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color={MUSTACHE_BROWN} />
          </mesh>
          <mesh position={[0.14, -0.01, 0.18]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color={MUSTACHE_BROWN} />
          </mesh>

          {/* Smug, Charming Smile */}
          <mesh position={[0, -0.08, 0.18]} rotation={[0.2, 0, 0]}>
            <torusGeometry args={[0.03, 0.006, 8, 12, Math.PI * 0.8]} />
            <meshStandardMaterial color="#8b3a2b" />
          </mesh>

          {/* Confident Eyes */}
          {[-0.07, 0.07].map((x, i) => (
            <group key={`c-eye-${i}`} position={[x, 0.06, 0.17]}>
              <mesh scale={[1, 0.8, 0.4]}>
                <sphereGeometry args={[0.026, 12, 12]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0, 0.015]} scale={[0.6, 0.6, 0.5]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshBasicMaterial color="#2b5278" />
              </mesh>
              {/* Highlight */}
              <mesh position={[-0.005, 0.006, 0.025]}>
                <sphereGeometry args={[0.006, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              {/* Arched Dashing Eyebrow */}
              <mesh position={[0, 0.038, 0]} rotation={[0, 0, i === 0 ? -0.25 : 0.25]}>
                <boxGeometry args={[0.06, 0.016, 0.016]} />
                <meshStandardMaterial color={MUSTACHE_BROWN} />
              </mesh>
            </group>
          ))}

          {/* Slick Sideburns & Hair */}
          <mesh position={[0, 0.04, -0.05]} scale={[1.02, 0.95, 1.0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color={MUSTACHE_BROWN} roughness={0.5} />
          </mesh>
        </group>

        {/* ─── The Iconic Huge Flamboyant Hat & Plume ─── */}
        <group ref={hatRef} position={[0, 0.68, 0.04]} rotation={[0.15, 0, 0]}>
          {/* Wide Dramatic Brim */}
          <mesh castShadow>
            <cylinderGeometry args={[0.65, 0.65, 0.04, 32]} />
            <meshStandardMaterial color={HAT_COLOR} roughness={0.7} />
          </mesh>
          {/* Curved Cocked Brim Edge */}
          <mesh position={[0, 0.03, 0]}>
            <torusGeometry args={[0.64, 0.035, 10, 32]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.8} roughness={0.25} />
          </mesh>

          {/* Tall Flaring Crown / Cylinder Body */}
          <mesh position={[0, 0.38, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.32, 0.72, 24]} />
            <meshStandardMaterial color={HAT_COLOR} roughness={0.7} />
          </mesh>
          {/* Hat Top Cap */}
          <mesh position={[0, 0.74, 0]} castShadow>
            <cylinderGeometry args={[0.43, 0.43, 0.03, 24]} />
            <meshStandardMaterial color={HAT_COLOR} roughness={0.7} />
          </mesh>

          {/* Red Ribbon / Hatband */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.33, 0.34, 0.1, 24]} />
            <meshStandardMaterial color={HAT_BAND} roughness={0.4} />
          </mesh>
          {/* Gold Buckle on Hatband */}
          <mesh position={[0, 0.08, 0.35]}>
            <boxGeometry args={[0.09, 0.08, 0.02]} />
            <meshStandardMaterial color={GOLD_TRIM} metalness={0.9} />
          </mesh>

          {/* ─── Long Elegant Feather Plume ─── */}
          <group position={[0.26, 0.45, 0.15]} rotation={[0.4, 0.3, -0.5]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <coneGeometry args={[0.07, 0.6, 8]} />
              <meshStandardMaterial color={FEATHER_COLOR} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.5, 0.05]} rotation={[0.3, 0, 0]} castShadow>
              <coneGeometry args={[0.05, 0.4, 8]} />
              <meshStandardMaterial color="#dcdde1" roughness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
