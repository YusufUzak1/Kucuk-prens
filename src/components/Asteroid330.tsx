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
const SCHOLAR_ROBE = '#2c3a47';
const FUR_TRIM = '#f1f2f6';
const DESK_WOOD = '#4b382a';
const BOOK_RED = '#8b1e24';
const BOOK_BLUE = '#1b3a6b';
const BOOK_LEATHER = '#5d4037';
const GOLD_ACCENT = '#f1c40f';
const BRASS = '#d4ac0d';
const SKIN_COLOR = '#f6cca6';
const BEARD_WHITE = '#f5f6fa';
const PARCHMENT = '#f8ecd4';

export default function Asteroid330({ onCollidersReady }: AsteroidProps) {
  const { config, setNpcConfig } = usePlanet();

  const lat = 0.5;
  const lon = 2.0;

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
        angularRadius: 1.8 / r,
        label: 'geographer'
      }
    ]);

    setNpcConfig({
      position: pos,
      interactionDistance: 5.5,
      dialogue: [
        { speaker: 'Coğrafyacı', text: "Aha! İşte bir kâşif geldi! Nereden geliyorsun bakalım genç adam?", speakerColor: '#dcdde1' },
        { speaker: 'Küçük Prens', text: "Siz ne yapıyorsunuz o koca kitapla?", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Ben bir coğrafyacıyım! Denizlerin, nehirlerin, şehirlerin, yüce dağların ve çöllerin nerede olduğunu bilen bilim insanıyım.", speakerColor: '#dcdde1' },
        { speaker: 'Küçük Prens', text: "Çok ilginç! Gezegeninizde okyanuslar, dağlar var mı peki?", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Bunu bilemem!", speakerColor: '#dcdde1' },
        { speaker: 'Küçük Prens', text: "Ama siz coğrafyacısınız!", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Doğru, ama ben kâşif değilim! Coğrafyacı masasını terk edip sokak sokak dolaşmaz. Kâşifler gelir, gördüklerini anlatır; ben de onları bu ebedi kitaplara kaydederim.", speakerColor: '#dcdde1' },
        { speaker: 'Küçük Prens', text: "Peki benim gezegenimdeki gülü de kaydeder misiniz?", speakerColor: '#4dabf7' },
        { speaker: 'Coğrafyacı', text: "Hayır, gülleri kaydetmeyiz. Çünkü çiçekler 'geçicidir' (éphémère). Biz sadece dağlar gibi hiç değişmeyen şeyleri yazarız.", speakerColor: '#dcdde1' }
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

      {/* Geographer's Massive Study Desk & Scholar */}
      <group position={position} quaternion={orientation}>
        <ScholarStudyDesk />
        <GeographerCharacter />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// Scholar Study Desk with Tomes, Globe, Map & Quill
// ═══════════════════════════════════════════════════════════════════════════
function ScholarStudyDesk() {
  const globeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) {
      // Slow rotation of the antique brass globe
      globeRef.current.rotation.y = t * 0.25;
    }
  });

  return (
    <group position={[0, 0, 0.9]}>
      {/* Massive Carved Scholar Desk Top */}
      <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.12, 1.6]} />
        <meshStandardMaterial color={DESK_WOOD} roughness={0.6} />
      </mesh>
      {/* Heavy Carved Legs */}
      {[-1.4, 1.4].map((x, i) => (
        <group key={`leg-${i}`} position={[x, 0.45, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.12, 0.16, 0.9, 12]} />
            <meshStandardMaterial color={DESK_WOOD} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.4, 0]}>
            <boxGeometry args={[0.35, 0.1, 1.4]} />
            <meshStandardMaterial color={DESK_WOOD} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* ─── Giant Leather-Bound Tomes (Stacked on Left) ─── */}
      <group position={[-1.0, 1.02, 0.15]} rotation={[0, 0.15, 0]}>
        {/* Bottom Giant Red Tome */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.85, 0.15, 0.65]} />
          <meshStandardMaterial color={BOOK_RED} roughness={0.7} />
        </mesh>
        {/* Gold Corner Caps */}
        <mesh position={[0.42, 0.08, 0.32]}>
          <boxGeometry args={[0.08, 0.16, 0.08]} />
          <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
        </mesh>

        {/* Middle Blue Tome */}
        <mesh position={[0.02, 0.22, 0.02]} rotation={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[0.78, 0.13, 0.6]} />
          <meshStandardMaterial color={BOOK_BLUE} roughness={0.7} />
        </mesh>

        {/* Top Open Brown Leather Tome */}
        <group position={[-0.05, 0.35, -0.05]} rotation={[0, 0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.12, 0.55]} />
            <meshStandardMaterial color={BOOK_LEATHER} roughness={0.8} />
          </mesh>
          {/* Red Ribbon Bookmark trailing out */}
          <mesh position={[0.36, 0, 0.1]} rotation={[0, 0, -0.4]}>
            <boxGeometry args={[0.15, 0.02, 0.04]} />
            <meshStandardMaterial color="#c0392b" />
          </mesh>
        </group>
      </group>

      {/* ─── Unrolled Parchment Map with Compass Rose ─── */}
      <group position={[0, 1.02, 0.1]} rotation={[0, -0.05, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[1.2, 0.01, 0.85]} />
          <meshStandardMaterial color={PARCHMENT} roughness={0.9} />
        </mesh>
        {/* Curled Map Edge (Top & Bottom Rollers) */}
        <mesh position={[0, 0.02, -0.42]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 1.25, 12]} />
          <meshStandardMaterial color="#c8a876" />
        </mesh>
        <mesh position={[0, 0.02, 0.42]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 1.25, 12]} />
          <meshStandardMaterial color="#c8a876" />
        </mesh>
        {/* Compass Rose on Map */}
        <mesh position={[0.35, 0.015, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.04, 0.1, 8]} />
          <meshBasicMaterial color="#7f5539" />
        </mesh>
      </group>

      {/* ─── Antique Brass Armillary Sphere / Desktop Globe ─── */}
      <group position={[1.05, 1.02, -0.15]}>
        {/* Stand Base */}
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.22, 0.16, 16]} />
          <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.04, 0.06, 0.14, 12]} />
          <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.3} />
        </mesh>

        {/* Rotating Globe & Rings */}
        <group ref={globeRef} position={[0, 0.46, 0]} rotation={[0.4, 0, 0]}>
          {/* Globe Sphere */}
          <mesh castShadow>
            <sphereGeometry args={[0.2, 20, 20]} />
            <meshStandardMaterial color="#2980b9" roughness={0.6} />
          </mesh>
          {/* Outer Meridian Ring */}
          <mesh>
            <torusGeometry args={[0.24, 0.02, 8, 24]} />
            <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
          </mesh>
          {/* Equator Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.23, 0.015, 8, 24]} />
            <meshStandardMaterial color={GOLD_ACCENT} metalness={0.9} />
          </mesh>
        </group>
      </group>

      {/* ─── Goose Feather Quill & Brass Magnifying Glass ─── */}
      {/* Inkpot with Long Feather */}
      <group position={[0.45, 1.02, 0.4]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.1, 12]} />
          <meshStandardMaterial color="#1e272e" roughness={0.4} />
        </mesh>
        {/* White Feather Quill */}
        <mesh position={[0.05, 0.2, 0]} rotation={[0.2, 0, -0.4]} castShadow>
          <coneGeometry args={[0.035, 0.45, 6]} />
          <meshStandardMaterial color="#ffffff" roughness={0.8} />
        </mesh>
      </group>

      {/* Handheld Brass Magnifying Glass */}
      <group position={[-0.45, 1.03, 0.35]} rotation={[0, 0.6, 0]}>
        <mesh castShadow>
          <torusGeometry args={[0.08, 0.012, 8, 16]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.078, 16]} />
          <meshPhysicalMaterial color="#ffffff" transmission={0.95} roughness={0.05} />
        </mesh>
        {/* Handle */}
        <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.015, 0.14, 8]} />
          <meshStandardMaterial color="#3e2723" />
        </mesh>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// The Geographer Character (Distinguished Scholar)
// ═══════════════════════════════════════════════════════════════════════════
function GeographerCharacter() {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (rootRef.current) {
      // Slow scholar breathing
      rootRef.current.position.y = Math.sin(t * 1.2) * 0.01;
    }

    if (armRef.current) {
      // Scholarly gesturing over the map with quill / hand
      armRef.current.rotation.x = 0.75 + Math.sin(t * 1.5) * 0.05;
      armRef.current.rotation.z = -0.2 + Math.cos(t * 1.0) * 0.03;
    }

    if (headRef.current) {
      // Contemplative head movement studying the map
      headRef.current.rotation.x = 0.3 + Math.sin(t * 1.2) * 0.03;
      headRef.current.rotation.y = Math.sin(t * 0.6) * 0.08;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {/* ─── Scholar Wooden Armchair ─── */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[0.8, 0.14, 0.75]} />
          <meshStandardMaterial color={DESK_WOOD} roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.15, -0.4]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.76, 1.1, 0.14]} />
          <meshStandardMaterial color={DESK_WOOD} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.08, 0.12, 0.55, 8]} />
          <meshStandardMaterial color={DESK_WOOD} roughness={0.7} />
        </mesh>
      </group>

      {/* ─── Seated Scholar in Long Academic Robe ─── */}
      <group position={[0, 0.62, 0]}>
        {/* Robed Lap & Thighs */}
        <mesh position={[0, 0.12, 0.28]} scale={[1.15, 0.75, 1.15]} castShadow>
          <boxGeometry args={[0.62, 0.3, 0.62]} />
          <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
        </mesh>

        {/* Robe spreading down to floor */}
        <mesh position={[0, -0.15, 0.5]} rotation={[0.4, 0, 0]} castShadow>
          <cylinderGeometry args={[0.35, 0.52, 0.55, 16]} />
          <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
        </mesh>

        {/* Scholar Robe Torso */}
        <mesh position={[0, 0.56, 0.05]} scale={[1.15, 1.1, 0.95]} castShadow>
          <capsuleGeometry args={[0.26, 0.42, 8, 16]} />
          <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
        </mesh>

        {/* White Fur Trim along Robe Opening */}
        <mesh position={[0, 0.58, 0.22]}>
          <boxGeometry args={[0.12, 0.68, 0.06]} />
          <meshStandardMaterial color={FUR_TRIM} roughness={0.8} />
        </mesh>

        {/* ─── Left Arm (Resting on Huge Tomes) ─── */}
        <group position={[-0.34, 0.7, 0.1]} rotation={[0.6, 0.4, -0.3]}>
          {/* Deep Wide Sleeve */}
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.18, 0.38, 12]} />
            <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
          </mesh>
          {/* Fur Sleeve Trim */}
          <mesh position={[0, -0.2, 0]}>
            <torusGeometry args={[0.16, 0.035, 8, 16]} />
            <meshStandardMaterial color={FUR_TRIM} roughness={0.8} />
          </mesh>
          {/* Hand resting on books */}
          <mesh position={[-0.02, -0.28, 0.08]} scale={[1.1, 0.6, 1.2]} castShadow>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
          </mesh>
        </group>

        {/* ─── Right Arm (Scholarly Pointing / Writing on Map) ─── */}
        <group ref={armRef} position={[0.34, 0.7, 0.1]} rotation={[0.75, -0.3, 0.2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.18, 0.38, 12]} />
            <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.2, 0]}>
            <torusGeometry args={[0.16, 0.035, 8, 16]} />
            <meshStandardMaterial color={FUR_TRIM} roughness={0.8} />
          </mesh>
          {/* Hand holding quill over map */}
          <mesh position={[0.02, -0.28, 0.1]} scale={[0.9, 0.9, 0.9]} castShadow>
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.45} />
          </mesh>
        </group>

        {/* ─── Head & Distinguished Scholar Features ─── */}
        <group ref={headRef} position={[0, 1.1, 0.1]} rotation={[0.3, 0, 0]}>
          {/* Face */}
          <mesh scale={[0.92, 1.05, 0.95]} castShadow>
            <sphereGeometry args={[0.22, 20, 20]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* Wise Venerable Nose */}
          <mesh position={[0, 0.03, 0.23]} rotation={[-0.1, 0, 0]} castShadow>
            <coneGeometry args={[0.045, 0.12, 8]} />
            <meshPhysicalMaterial color={SKIN_COLOR} roughness={0.4} />
          </mesh>

          {/* ─── Thick Scholar Round Spectacles ─── */}
          <group position={[0, 0.08, 0.23]}>
            {[-0.07, 0.07].map((x, i) => (
              <group key={`g-glass-${i}`} position={[x, 0, 0]}>
                <mesh>
                  <torusGeometry args={[0.042, 0.008, 8, 16]} />
                  <meshStandardMaterial color="#222222" metalness={0.8} />
                </mesh>
                <mesh>
                  <circleGeometry args={[0.04, 16]} />
                  <meshPhysicalMaterial color="#ffffff" transmission={0.9} roughness={0.05} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.01, 0]}>
              <boxGeometry args={[0.05, 0.01, 0.01]} />
              <meshStandardMaterial color="#222222" />
            </mesh>
          </group>

          {/* Intellectual Inquiring Eyes */}
          {[-0.07, 0.07].map((x, i) => (
            <group key={`g-eye-${i}`} position={[x, 0.08, 0.2]}>
              <mesh scale={[1, 0.85, 0.4]}>
                <sphereGeometry args={[0.026, 12, 12]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0, 0, 0.015]} scale={[0.6, 0.6, 0.5]}>
                <sphereGeometry args={[0.02, 10, 10]} />
                <meshBasicMaterial color="#2c3e50" />
              </mesh>
              {/* White Eyebrows */}
              <mesh position={[0, 0.045, 0]} rotation={[0, 0, i === 0 ? -0.1 : 0.1]}>
                <boxGeometry args={[0.075, 0.022, 0.02]} />
                <meshStandardMaterial color={BEARD_WHITE} />
              </mesh>
            </group>
          ))}

          {/* ─── Voluminous Flowing White Beard ─── */}
          <mesh position={[0, -0.22, 0.16]} scale={[1.15, 1.35, 1.05]} castShadow>
            <coneGeometry args={[0.24, 0.55, 16]} />
            <meshStandardMaterial color={BEARD_WHITE} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.38, 0.22]} scale={[0.9, 1.1, 0.9]} castShadow>
            <coneGeometry args={[0.18, 0.45, 14]} />
            <meshStandardMaterial color="#dcdde1" roughness={0.7} />
          </mesh>

          {/* White Mustache */}
          <mesh position={[-0.08, -0.03, 0.22]} rotation={[0.2, -0.2, 0.4]} castShadow>
            <capsuleGeometry args={[0.034, 0.14, 6, 10]} />
            <meshStandardMaterial color={BEARD_WHITE} roughness={0.7} />
          </mesh>
          <mesh position={[0.08, -0.03, 0.22]} rotation={[0.2, 0.2, -0.4]} castShadow>
            <capsuleGeometry args={[0.034, 0.14, 6, 10]} />
            <meshStandardMaterial color={BEARD_WHITE} roughness={0.7} />
          </mesh>

          {/* ─── Academic Scholar Skullcap / Beret ─── */}
          <group position={[0, 0.18, -0.02]} rotation={[-0.1, 0, 0]}>
            <mesh position={[0, 0.06, 0]} scale={[1.1, 0.55, 1.15]} castShadow>
              <sphereGeometry args={[0.23, 18, 18]} />
              <meshStandardMaterial color={SCHOLAR_ROBE} roughness={0.7} />
            </mesh>
            {/* Tassel on Top */}
            <mesh position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.8} />
            </mesh>
            <mesh position={[0.04, 0.14, 0.04]} rotation={[0.4, 0, -0.4]}>
              <cylinderGeometry args={[0.008, 0.015, 0.12, 6]} />
              <meshStandardMaterial color={GOLD_ACCENT} metalness={0.8} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
