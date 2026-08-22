import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Sparkles } from '@react-three/drei';
import { usePlanet } from '../contexts/PlanetContext';
import { getSurfaceNormal, buildSurfaceOrientation } from '../utils/sphericalMath';
import type { SphereCollider } from '../utils/colliders';
import Planet from './Planet';
import Atmosphere from './Atmosphere';

interface PlanetEarthProps {
  onCollidersReady: (colliders: SphereCollider[]) => void;
}

// ─── Color Palettes ─────────────────────────────────────────────────────────
// Desert & Oasis
const SAND_DUNE = '#c68d4e';
const DESERT_ROCK = '#9c6644';
const OASIS_WATER = '#1dd1a1';
const OASIS_GRASS = '#2ed573';
const PALM_WOOD = '#5c3d2e';
const PALM_LEAF = '#1e824c';

// The Fox
const FOX_ORANGE = '#e67e22';
const FOX_WHITE = '#ffffff';
const FOX_EAR_TIP = '#2c3e50';
const FOX_NOSE = '#1e272e';
const FOX_EYE = '#2f3542';

// The Aviator & Plane
const PLANE_RED = '#d63031';
const PLANE_IVORY = '#fdfefe';
const PLANE_GOLD = '#f39c12';
const PLANE_METAL = '#95a5a6';
const PLANE_WOOD = '#795548';
const TENT_CANVAS = '#e0d5c1';
const PILOT_SKIN = '#f6cca6';
const PILOT_JACKET = '#6d4c41';
const PILOT_PANTS = '#37474f';
const PILOT_SCARF = '#ffffff';

// The Rose Garden
const STONE_WALL = '#dcdde1';

// The Snake & Well
const GOLD_SNAKE = '#f1c40f';
const WELL_STONE = '#84817a';

// ─── Helper for Surface Transform ───────────────────────────────────────────
function getSurfaceTransform(lat: number, lon: number, r: number) {
  const pos = new THREE.Vector3(
    r * Math.cos(lat) * Math.sin(lon),
    r * Math.sin(lat),
    r * Math.cos(lat) * Math.cos(lon)
  );
  const normal = getSurfaceNormal(pos);
  let forward = new THREE.Vector3(0, 0, 1);
  if (Math.abs(normal.dot(forward)) > 0.9) forward = new THREE.Vector3(1, 0, 0);
  forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
  const quat = buildSurfaceOrientation(normal, forward);
  return { position: pos, orientation: quat };
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN PLANET EARTH COMPONENT
// ═══════════════════════════════════════════════════════════════════════════
export default function PlanetEarth({ onCollidersReady }: PlanetEarthProps) {
  const { config, setNpcList, setNpcConfig } = usePlanet();
  const r = config.radius;

  // 5 Story Zone coordinates on Earth's vast sphere
  const foxCoords = useMemo(() => ({ lat: 0.45, lon: 1.1 }), []);
  const planeCoords = useMemo(() => ({ lat: 0.85, lon: -0.6 }), []);
  const gardenCoords = useMemo(() => ({ lat: -0.35, lon: 0.85 }), []);
  const snakeCoords = useMemo(() => ({ lat: -0.65, lon: -1.75 }), []);
  const wellCoords = useMemo(() => ({ lat: 0.15, lon: -2.35 }), []);

  const foxTransform = useMemo(() => getSurfaceTransform(foxCoords.lat, foxCoords.lon, r), [foxCoords, r]);
  const planeTransform = useMemo(() => getSurfaceTransform(planeCoords.lat, planeCoords.lon, r), [planeCoords, r]);
  const gardenTransform = useMemo(() => getSurfaceTransform(gardenCoords.lat, gardenCoords.lon, r), [gardenCoords, r]);
  const snakeTransform = useMemo(() => getSurfaceTransform(snakeCoords.lat, snakeCoords.lon, r), [snakeCoords, r]);
  const wellTransform = useMemo(() => getSurfaceTransform(wellCoords.lat, wellCoords.lon, r), [wellCoords, r]);

  const gardenHedgeColliders = useMemo(() => {
    const colliders: SphereCollider[] = [];

    // Central fountain collider
    colliders.push({
      position: gardenTransform.position.clone(),
      angularRadius: 0.95 / r,
      label: 'earth-garden-fountain'
    });

    // 24 perimeter segments around the garden
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      // Skip the 4 entrance gates so the player can walk through them
      if (Math.abs(Math.sin(ang)) < 0.18 || Math.abs(Math.cos(ang)) < 0.18) continue;

      const hx = Math.cos(ang) * 5.3;
      const hz = Math.sin(ang) * 5.3;
      const d2 = hx * hx + hz * hz;
      const y = Math.sqrt(Math.max(0, r * r - d2)) - r;

      const localPos = new THREE.Vector3(hx, y, hz);
      const worldPos = gardenTransform.position.clone().add(
        localPos.applyQuaternion(gardenTransform.orientation)
      ).normalize().multiplyScalar(r);

      colliders.push({
        position: worldPos,
        angularRadius: 0.72 / r,
        label: `earth-garden-hedge-${i}`
      });
    }
    return colliders;
  }, [gardenTransform, r]);

  useEffect(() => {
    // 1. Setup Colliders (including living hedge walls and fountain)
    onCollidersReady([
      { position: foxTransform.position, angularRadius: 2.2 / r, label: 'earth-fox-tree' },
      { position: planeTransform.position, angularRadius: 3.2 / r, label: 'earth-plane-camp' },
      ...gardenHedgeColliders,
      { position: snakeTransform.position, angularRadius: 2.2 / r, label: 'earth-golden-snake' },
      { position: wellTransform.position, angularRadius: 2.5 / r, label: 'earth-desert-well' },
    ]);

    // 2. Setup Multi-NPC Dialogues for all 5 iconic encounters
    const npcs = [
      {
        id: 'aviator',
        name: 'Pilot (Antoine) & Çöl Uçağı',
        position: planeTransform.position,
        interactionDistance: 6.0,
        dialogue: [
          { speaker: 'Pilot (Antoine)', text: "Büyük Sahra Çölü'nün ortasında uçağımın motoru bozulmuştu. Bir haftalık içme suyum kalmıştı ve ölüm kalım savaşı veriyordum...", speakerColor: '#f39c12' },
          { speaker: 'Küçük Prens', text: "Lütfen... Bana bir koyun çizer misiniz?", speakerColor: '#4dabf7' },
          { speaker: 'Pilot (Antoine)', text: "Gözlerimi ovuşturup baktım. Çölün ıssızlığında, altın saçlı bu ufaklık hiç de kaybolmuş gibi görünmüyordu!", speakerColor: '#f39c12' },
          { speaker: 'Pilot (Antoine)', text: "Bana çizdiğim hastalıklı ve boynuzlu koyunları beğenmeyince, sabrım tükenip bir tahta sandık çizdim: 'İşte bu sandık. İstediğin koyun içinde!' dedim.", speakerColor: '#f39c12' },
          { speaker: 'Küçük Prens', text: "(Işıldayan gözlerle) Tam da istediğim gibi! Sence çok ot yer mi bu koyun? Çünkü benim gezegenim çok küçük...", speakerColor: '#4dabf7' },
          { speaker: 'Pilot (Antoine)', text: "Büyükler hep sayılardan ve hesaplardan konuşur durur... Oysa bu çocuk, bana çölde yıldızların sesini dinlemeyi ve kalbin bilgeliğini hatırlattı.", speakerColor: '#f39c12' }
        ]
      },
      {
        id: 'fox',
        name: 'Tilki (The Fox)',
        position: foxTransform.position,
        interactionDistance: 4.8,
        dialogue: [
          { speaker: 'Tilki', text: "Merhaba küçük prens...", speakerColor: '#e67e22' },
          { speaker: 'Küçük Prens', text: "Merhaba! Sen kimsin? Öyle tatlı ve güzelsin ki...", speakerColor: '#4dabf7' },
          { speaker: 'Tilki', text: "Ben bir tilkiyim. Burası Dünya gezegeninin Büyük Sahra Çölü.", speakerColor: '#e67e22' },
          { speaker: 'Küçük Prens', text: "Gel benimle oyna! Öyle yalnız ve mutsuzum ki...", speakerColor: '#4dabf7' },
          { speaker: 'Tilki', text: "Seninle oynayamam... Çünkü ben henüz 'evcilleştirilmedim'.", speakerColor: '#e67e22' },
          { speaker: 'Küçük Prens', text: "'Evcilleştirmek' ne demek?", speakerColor: '#4dabf7' },
          { speaker: 'Tilki', text: "Çok unutulmuş bir şeydir bu. 'Bağ kurmak' anlamına gelir. Şu anda benim için yüz binlerce küçük çocuktan birisin sadece. Ama beni evcilleştirirsen, birbirimize ihtiyacımız olacak. Benim için dünyada tek olacaksın, ben de senin için...", speakerColor: '#e67e22' },
          { speaker: 'Küçük Prens', text: "Anlamaya başlıyorum... Bir çiçek vardı küçük gezegenimde. Galiba o beni evcilleştirdi.", speakerColor: '#4dabf7' },
          { speaker: 'Tilki', text: "İşte sana en değerli sırrım, aslında çok yalın: İnsan ancak yüreğiyle baktığı zaman gerçeği görebilir. Asıl olan, göze görünmez.", speakerColor: '#e67e22' },
          { speaker: 'Tilki', text: "Gülünü bu denli değerli kılan şey, ona ayırdığın zamandır. Ve insan evcilleştirdiği şeyden sonsuza dek sorumludur.", speakerColor: '#e67e22' },
          { speaker: 'Küçük Prens', text: "Gülüme ayırdığım zaman... Evcilleştirdiğim şeyden sorumluyum. Bunu hiç unutmayacağım.", speakerColor: '#4dabf7' }
        ]
      },
      {
        id: 'roses',
        name: '5.000 Güllü Bahçe',
        position: gardenTransform.position,
        interactionDistance: 5.5,
        dialogue: [
          { speaker: 'Bahçe Gülleri', text: "Günaydın! Biz gülleriz, hepsi birbirinin tıpatıp aynısı olan binlerce gül...", speakerColor: '#ff7675' },
          { speaker: 'Küçük Prens', text: "Siz benim gülüme öyle çok benziyorsunuz ki! Benim minik gezegenimdeki gül bana tüm evrende biricik ve tek olduğunu söylemişti... Oysa burada sizden binlercesi var.", speakerColor: '#4dabf7' },
          { speaker: 'Küçük Prens', text: "(Derin bir sessizlikten sonra güllere bakar) Ama hayır... Siz güzel olsanız da boşsunuz. Sizin için kimse canını vermez.", speakerColor: '#4dabf7' },
          { speaker: 'Küçük Prens', text: "Benim gülüm ise tek başına hepinizden daha önemlidir. Çünkü onu ben suladım, onu ben rüzgardan korudum, tırtıllarını ben ayıkladım. Çünkü o BENİM gülümdür!", speakerColor: '#4dabf7' }
        ]
      },
      {
        id: 'snake',
        name: 'Altın Çöl Yılanı',
        position: snakeTransform.position,
        interactionDistance: 4.8,
        dialogue: [
          { speaker: 'Altın Yılan', text: "Tısss... İyi akşamlar küçük yolcu. Neden bu ıssız kayalıklardasın?", speakerColor: '#f1c40f' },
          { speaker: 'Küçük Prens', text: "İnsanların olmadığı yerde insan yalnızlık hissediyor...", speakerColor: '#4dabf7' },
          { speaker: 'Altın Yılan', text: "İnsanların arasında da yalnızlık çekilir küçük dostum. Ben bir parmak kadar inceyim ama bir kralın ordusundan daha güçlüyüm.", speakerColor: '#f1c40f' },
          { speaker: 'Küçük Prens', text: "Bir parmak kadarsın, bacakların bile yok. Nasıl güçlü olabilirsin ki?", speakerColor: '#4dabf7' },
          { speaker: 'Altın Yılan', text: "Seni bir geminin götürebileceğinden çok daha uzaklara taşıyabilirim... Dokunduğum herkesi geldiği toprağa geri gönderirim.", speakerColor: '#f1c40f' },
          { speaker: 'Altın Yılan', text: "Ama sen safsın ve yıldızlardan geldin. Eğer günün birinde minik asteroidini ve gülünü çok özlersen, sana evine dönmen için yardım edebilirim...", speakerColor: '#f1c40f' }
        ]
      },
      {
        id: 'well',
        name: 'Çöl Su Kuyusu & Vaha',
        position: wellTransform.position,
        interactionDistance: 4.8,
        dialogue: [
          { speaker: 'Çöl Su Kuyusu', text: "Çölün derinliklerinden gelen bu berrak su; gecenin karanlığındaki yürüyüşten, yıldızların altındaki makara sesinden ve insanın emeğinden doğdu...", speakerColor: '#70a1ff' },
          { speaker: 'Küçük Prens', text: "Çölü böylesine büyüleyici ve güzel kılan şey, bir yerlerinde bir su kuyusunu saklıyor olmasıdır.", speakerColor: '#4dabf7' },
          { speaker: 'Küçük Prens', text: "Gözler kördür, insan aramayı yüreğiyle bilmeli. Bir yudum su bile bir kalbi yeniden hayata bağlayabilir.", speakerColor: '#4dabf7' }
        ]
      }
    ];

    setNpcList(npcs);
    // Also set fallback single npcConfig
    setNpcConfig(npcs[0]);

  }, [
    r,
    foxTransform.position,
    planeTransform.position,
    gardenTransform.position,
    snakeTransform.position,
    wellTransform.position,
    onCollidersReady,
    setNpcList,
    setNpcConfig
  ]);

  return (
    <>
      <Planet />
      <Atmosphere />

      {/* Global Desert Sand Dunes Scatter */}
      <DesertTerrainDetails radius={r} />

      {/* 1. Zone 1: The Fox under the Apple / Acacia Tree */}
      <group position={foxTransform.position} quaternion={foxTransform.orientation}>
        <FoxAndTreeZone />
      </group>

      {/* 2. Zone 2: The Aviator's Crashed Biplane & Camp */}
      <group position={planeTransform.position} quaternion={planeTransform.orientation}>
        <AviatorPlaneZone />
      </group>

      {/* 3. Zone 3: The 5,000 Roses Garden */}
      <group position={gardenTransform.position} quaternion={gardenTransform.orientation}>
        <RosesGardenZone radius={r} />
      </group>

      {/* 4. Zone 4: The Golden Desert Snake on Rocky Crags */}
      <group position={snakeTransform.position} quaternion={snakeTransform.orientation}>
        <GoldenSnakeZone />
      </group>

      {/* 5. Zone 5: The Sahara Water Well & Oasis */}
      <group position={wellTransform.position} quaternion={wellTransform.orientation}>
        <DesertWellZone />
      </group>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ZONE 1: THE FOX & THE BLOSSOMING TREE — Expanded Meadow & Wheat Fields
// ═══════════════════════════════════════════════════════════════════════════
function FoxAndTreeZone() {
  const { config } = usePlanet();
  const r = config?.radius || 24;
  const tailRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const butterfliesRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 2.2) * 0.25;
      tailRef.current.rotation.z = Math.cos(t * 1.8) * 0.15;
    }
    if (headRef.current) {
      headRef.current.rotation.x = -0.15 + Math.sin(t * 1.2) * 0.06;
      headRef.current.rotation.y = Math.sin(t * 0.8) * 0.15;
    }
    if (butterfliesRef.current) {
      butterfliesRef.current.rotation.y = t * 0.15;
      butterfliesRef.current.children.forEach((child, i) => {
        child.position.y = 0.6 + Math.sin(t * 1.5 + i * 1.8) * 0.25;
        child.rotation.z = Math.sin(t * 4 + i) * 0.4;
      });
    }
    if (streamRef.current) {
      const mat = streamRef.current.material as THREE.MeshPhysicalMaterial;
      if (mat.emissiveIntensity !== undefined) {
        mat.emissiveIntensity = 0.15 + Math.sin(t * 2.0) * 0.08;
      }
    }
  });

  // Generate golden wheat stalks (tilki: "Buğdaylar bana altın saçlarını hatırlatacak")
  const wheatStalks = useMemo(() => {
    const stalks: Array<{ x: number; z: number; height: number; phase: number }> = [];
    for (let i = 0; i < 120; i++) {
      const angle = (i / 120) * Math.PI * 2;
      const dist = 2.8 + Math.random() * 2.2;
      const x = Math.cos(angle + Math.random() * 0.5) * dist;
      const z = Math.sin(angle + Math.random() * 0.5) * dist;
      // Avoid the center area where the tree and fox sit
      if (Math.sqrt(x * x + z * z) < 2.5) continue;
      // Focus wheat on one side (the golden wheat field)
      if (x < -1.0 && z > -2.0) {
        stalks.push({ x, z, height: 0.4 + Math.random() * 0.25, phase: Math.random() * Math.PI * 2 });
      }
    }
    // Also add a dense wheat field patch
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 10; col++) {
        const x = -2.0 - row * 0.35 + (Math.random() - 0.5) * 0.15;
        const z = -1.8 + col * 0.38 + (Math.random() - 0.5) * 0.15;
        stalks.push({ x, z, height: 0.35 + Math.random() * 0.3, phase: Math.random() * Math.PI * 2 });
      }
    }
    return stalks;
  }, []);

  // Wildflowers scattered across the meadow
  const wildflowers = useMemo(() => {
    const flowers: Array<{ x: number; z: number; color: string; scale: number }> = [];
    const colors = ['#e74c3c', '#9b59b6', '#f39c12', '#3498db', '#e91e63', '#ff6348', '#a29bfe', '#fd79a8'];
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 1.5 + Math.random() * 3.5;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.sqrt(x * x + z * z) < 1.3) continue;
      flowers.push({ x, z, color: colors[i % colors.length], scale: 0.6 + Math.random() * 0.5 });
    }
    return flowers;
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {/* ─── Atmospheric Lighting ─── */}
      <pointLight position={[0, 3.5, 2.0]} color="#fff3e0" intensity={1.8} distance={12} />
      <pointLight position={[-3, 2.0, 0]} color="#ffeaa7" intensity={0.7} distance={8} />
      <pointLight position={[2, 1.5, -2]} color="#dfe6e9" intensity={0.5} distance={7} />
      <pointLight position={[0, 0.5, 3]} color="#fdcb6e" intensity={0.4} distance={6} />

      {/* ─── Expanded Layered Grass Meadow (Hugging Planet Curvature) ─── */}
      {/* Outer subtle green ring (largest) */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.015, 32, 12, 0, Math.PI * 2, 0, 4.5 / r]} />
        <meshStandardMaterial color="#388e3c" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Mid green layer */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.03, 32, 12, 0, Math.PI * 2, 0, 3.8 / r]} />
        <meshStandardMaterial color="#43a047" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner bright spring green */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.045, 24, 10, 0, Math.PI * 2, 0, 2.8 / r]} />
        <meshStandardMaterial color={OASIS_GRASS} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      {/* Center lush emerald patch under the tree */}
      <mesh position={[0, -0.18, -0.4]} scale={[1.8, 0.3, 1.8]} receiveShadow>
        <sphereGeometry args={[1.0, 14, 14]} />
        <meshStandardMaterial color="#2ecc71" roughness={0.75} />
      </mesh>

      {/* ─── Stone Path leading to the Fox ─── */}
      {Array.from({ length: 10 }, (_, i) => {
        const t = i / 9;
        const px = 2.5 - t * 3.0;
        const pz = 2.8 - t * 2.5;
        const surface = getLocalSurfaceData(px, pz, r);
        // Combine surface orientation with local stone rotation
        const localQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
        localQuat.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (i % 3) * 0.2 - 0.1));
        const finalQuat = surface.quat.clone().multiply(localQuat);

        return (
          <mesh key={`stone-path-${i}`} position={[px, surface.y + 0.01, pz]} quaternion={finalQuat}>
            <circleGeometry args={[0.18 + (i % 2) * 0.05, 7]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#bdc3c7' : '#95a5a6'} roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        );
      })}

      {/* ─── Small Babbling Stream ─── */}
      {(() => {
        const sx = 1.8, sz = -1.0;
        const surface = getLocalSurfaceData(sx, sz, r);
        const streamQuat = surface.quat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.6));
        return (
          <group position={[sx, surface.y, sz]} quaternion={streamQuat}>
            {/* Stream bed */}
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={`stream-${i}`} ref={i === 0 ? streamRef : undefined}
                position={[0, 0.02, -2.0 + i * 0.6]}
                rotation={[-Math.PI / 2, 0, Math.sin(i * 0.5) * 0.15]}
              >
            <planeGeometry args={[0.45 + Math.sin(i) * 0.08, 0.65]} />
            <meshPhysicalMaterial
              color="#4fc3f7"
              transparent
              opacity={0.75}
              roughness={0.05}
              metalness={0.15}
              emissive="#29b6f6"
              emissiveIntensity={0.15}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
        {/* Stream stones */}
        {[
          [-0.25, 0.04, -1.5], [0.2, 0.03, -0.8], [-0.18, 0.04, 0.0],
          [0.22, 0.03, 0.7], [-0.2, 0.03, 1.3], [0.15, 0.04, 2.0]
        ].map(([x, y, z], i) => (
          <mesh key={`stream-stone-${i}`} position={[x, y, z]}>
            <dodecahedronGeometry args={[0.06 + (i % 3) * 0.02, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#7f8c8d' : '#95a5a6'} roughness={0.9} />
          </mesh>
        ))}
        {/* Stream sparkles */}
        <Sparkles position={[0, 0.15, 0]} count={15} scale={[0.8, 0.4, 4.0]} size={1.0} speed={0.8} color="#81ecec" opacity={0.6} />
      </group>
        );
      })()}

      {/* ─── Golden Wheat Field ("Buğdaylar bana altın saçlarını hatırlatacak!") ─── */}
      <WheatField stalks={wheatStalks} r={r} />

      {/* ─── The Main Apple / Acacia Tree ─── */}
      <group position={[0, 0, -0.6]}>
        {/* Gnarled Trunk */}
        <mesh position={[0, 1.1, 0]} rotation={[0.05, 0, 0.08]} castShadow>
          <cylinderGeometry args={[0.22, 0.38, 2.2, 10]} />
          <meshStandardMaterial color="#5d4037" roughness={0.85} />
        </mesh>
        {/* Root bulges visible at the base */}
        {[0, 1.2, 2.4, 3.6, 4.8].map((ang, i) => (
          <mesh key={`root-${i}`} position={[Math.cos(ang) * 0.3, 0.08, Math.sin(ang) * 0.3]} rotation={[0.2, ang, 0.1]} castShadow>
            <capsuleGeometry args={[0.06, 0.35, 4, 6]} />
            <meshStandardMaterial color="#4e342e" roughness={0.9} />
          </mesh>
        ))}
        {/* Branches */}
        <mesh position={[0.4, 2.0, 0.2]} rotation={[0.4, 0.3, -0.6]} castShadow>
          <cylinderGeometry args={[0.12, 0.18, 1.2, 8]} />
          <meshStandardMaterial color="#5d4037" roughness={0.85} />
        </mesh>
        <mesh position={[-0.4, 1.9, -0.2]} rotation={[-0.3, -0.4, 0.7]} castShadow>
          <cylinderGeometry args={[0.11, 0.16, 1.1, 8]} />
          <meshStandardMaterial color="#5d4037" roughness={0.85} />
        </mesh>
        <mesh position={[0.1, 2.1, -0.5]} rotation={[-0.5, 0.2, 0.3]} castShadow>
          <cylinderGeometry args={[0.08, 0.13, 0.9, 7]} />
          <meshStandardMaterial color="#5d4037" roughness={0.85} />
        </mesh>

        {/* Tree Foliage Clusters (richer & denser) */}
        <mesh position={[0, 2.6, 0]} castShadow>
          <dodecahedronGeometry args={[1.3, 1]} />
          <meshStandardMaterial color="#27ae60" roughness={0.7} />
        </mesh>
        <mesh position={[0.7, 2.4, 0.4]} scale={[0.85, 0.85, 0.85]} castShadow>
          <dodecahedronGeometry args={[1.0, 1]} />
          <meshStandardMaterial color="#2ecc71" roughness={0.7} />
        </mesh>
        <mesh position={[-0.7, 2.3, -0.3]} scale={[0.8, 0.8, 0.8]} castShadow>
          <dodecahedronGeometry args={[1.1, 1]} />
          <meshStandardMaterial color="#1e8449" roughness={0.7} />
        </mesh>
        <mesh position={[0.3, 2.8, -0.4]} scale={[0.7, 0.7, 0.7]} castShadow>
          <dodecahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial color="#27ae60" roughness={0.7} />
        </mesh>
        <mesh position={[-0.4, 2.7, 0.5]} scale={[0.65, 0.65, 0.65]} castShadow>
          <dodecahedronGeometry args={[0.85, 1]} />
          <meshStandardMaterial color="#2ecc71" roughness={0.7} />
        </mesh>

        {/* Red Apples Hanging in Tree */}
        {[
          [0.3, 2.1, 0.5], [-0.4, 2.0, 0.4], [0.6, 1.8, -0.2],
          [-0.5, 2.2, -0.4], [0.1, 2.4, 0.8], [-0.2, 2.5, 0.6],
          [0.5, 2.6, -0.1], [-0.6, 2.3, 0.2],
        ].map(([x, y, z], i) => (
          <mesh key={`apple-${i}`} position={[x, y, z]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshStandardMaterial color={i % 3 === 0 ? '#e74c3c' : '#c0392b'} roughness={0.3} />
          </mesh>
        ))}

        {/* Drifting Golden Petals / Stardust */}
        <Sparkles position={[0, 1.8, 0]} count={25} scale={[4.0, 3.0, 4.0]} size={2.5} speed={0.35} color="#f1c40f" opacity={0.8} />
      </group>

      {/* ─── Secondary Small Birch Tree ─── */}
      <group position={[2.5, 0, -2.0]}>
        <mesh position={[0, 0.7, 0]} rotation={[0, 0, 0.1]} castShadow>
          <cylinderGeometry args={[0.1, 0.16, 1.4, 8]} />
          <meshStandardMaterial color="#ecf0f1" roughness={0.6} />
        </mesh>
        {/* Birch bark stripes */}
        {[0.3, 0.6, 0.9].map((y, i) => (
          <mesh key={`birch-stripe-${i}`} position={[0.001, y, 0.12]} rotation={[0, 0, 0.1]}>
            <boxGeometry args={[0.08, 0.03, 0.01]} />
            <meshStandardMaterial color="#2d3436" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 1.5, 0]} castShadow>
          <dodecahedronGeometry args={[0.65, 1]} />
          <meshStandardMaterial color="#55efc4" roughness={0.7} />
        </mesh>
        <mesh position={[0.3, 1.35, 0.2]} scale={[0.7, 0.7, 0.7]} castShadow>
          <dodecahedronGeometry args={[0.5, 1]} />
          <meshStandardMaterial color="#00b894" roughness={0.7} />
        </mesh>
      </group>

      {/* ─── Small Cherry Blossom Tree ─── */}
      <group position={[-3.0, 0, 1.5]}>
        <mesh position={[0, 0.6, 0]} rotation={[0, 0, -0.08]} castShadow>
          <cylinderGeometry args={[0.08, 0.14, 1.2, 8]} />
          <meshStandardMaterial color="#795548" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.3, 0]} castShadow>
          <dodecahedronGeometry args={[0.7, 1]} />
          <meshStandardMaterial color="#f8bbd0" roughness={0.6} />
        </mesh>
        <mesh position={[-0.3, 1.2, 0.2]} scale={[0.6, 0.6, 0.6]} castShadow>
          <dodecahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial color="#f48fb1" roughness={0.6} />
        </mesh>
        {/* Cherry blossom petals floating */}
        <Sparkles position={[0, 1.0, 0]} count={20} scale={[1.8, 1.5, 1.8]} size={1.8} speed={0.3} color="#f8bbd0" opacity={0.7} />
      </group>

      {/* ─── Decorative Bushes & Shrubs ─── */}
      {[
        { pos: [1.8, 0, 1.2] as [number, number, number], scale: 0.55, color: '#27ae60' },
        { pos: [-1.5, 0, 2.0] as [number, number, number], scale: 0.5, color: '#2ecc71' },
        { pos: [3.0, 0, 0.3] as [number, number, number], scale: 0.4, color: '#1e8449' },
        { pos: [-2.5, 0, -1.0] as [number, number, number], scale: 0.45, color: '#27ae60' },
        { pos: [0.5, 0, -2.5] as [number, number, number], scale: 0.5, color: '#2ecc71' },
        { pos: [-0.8, 0, 2.8] as [number, number, number], scale: 0.35, color: '#388e3c' },
        { pos: [2.2, 0, -0.8] as [number, number, number], scale: 0.4, color: '#43a047' },
      ].map((bush, i) => {
        const surface = getLocalSurfaceData(bush.pos[0], bush.pos[2], r);
        return (
        <group key={`bush-${i}`} position={[bush.pos[0], surface.y, bush.pos[2]]} quaternion={surface.quat}>
          <mesh position={[0, bush.scale * 0.5, 0]} castShadow>
            <sphereGeometry args={[bush.scale, 8, 8]} />
            <meshStandardMaterial color={bush.color} roughness={0.8} />
          </mesh>
          {/* Small berry clusters on some bushes */}
          {i % 2 === 0 && [0.3, -0.2, 0.5].map((bAngle, bi) => (
            <mesh key={`berry-${i}-${bi}`} position={[Math.cos(bAngle * 5) * bush.scale * 0.6, bush.scale * 0.4 + bi * 0.08, Math.sin(bAngle * 5) * bush.scale * 0.6]}>
              <sphereGeometry args={[0.03, 6, 6]} />
              <meshStandardMaterial color="#e74c3c" roughness={0.4} />
            </mesh>
          ))}
        </group>
        );
      })}

      {/* ─── Wildflowers scattered across the meadow (Optimized) ─── */}
      <WildflowersInstanced flowers={wildflowers} r={r} />

      {/* ─── Low Stone Wall / Fence bordering part of the meadow ─── */}
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (-0.3 + i * 0.15);
        const dist = 4.5;
        const wx = Math.cos(angle) * dist;
        const wz = Math.sin(angle) * dist;
        const surface = getLocalSurfaceData(wx, wz, r);
        const wallQuat = surface.quat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -angle + Math.PI / 2));
        return (
          <group key={`wall-${i}`} position={[wx, surface.y, wz]} quaternion={wallQuat}>
            <mesh position={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.6, 0.3, 0.2]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#95a5a6' : '#7f8c8d'} roughness={0.9} />
            </mesh>
            {/* Moss patches */}
            {i % 3 === 0 && (
              <mesh position={[0.1, 0.28, 0.08]}>
                <sphereGeometry args={[0.06, 5, 5]} />
                <meshStandardMaterial color="#27ae60" roughness={0.9} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* ─── Rustic Wooden Bench (upgraded) ─── */}
      {(() => {
        const bx = -0.9, bz = 0.4;
        const surface = getLocalSurfaceData(bx, bz, r);
        const benchQuat = surface.quat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.6));
        return (
          <group position={[bx, surface.y, bz]} quaternion={benchQuat}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[0.9, 0.08, 0.35]} />
              <meshStandardMaterial color="#795548" roughness={0.8} />
            </mesh>
            {[-0.35, 0.35].map((x, i) => (
              <mesh key={`bench-leg-${i}`} position={[x, 0.14, 0]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.28]} />
                <meshStandardMaterial color="#5d4037" roughness={0.85} />
              </mesh>
            ))}
            {/* Back rest */}
            <mesh position={[0, 0.48, -0.14]} castShadow>
              <boxGeometry args={[0.85, 0.32, 0.04]} />
              <meshStandardMaterial color="#6d4c41" roughness={0.8} />
            </mesh>
          </group>
        );
      })()}

      {/* ─── Small Wooden Sign "Tilkinin Bahçesi" ─── */}
      {(() => {
        const sx = 2.5, sz = 2.2;
        const surface = getLocalSurfaceData(sx, sz, r);
        const signQuat = surface.quat.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.8));
        return (
          <group position={[sx, surface.y, sz]} quaternion={signQuat}>
            {/* Post */}
            <mesh position={[0, 0.3, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.05, 0.6, 6]} />
              <meshStandardMaterial color="#5d4037" roughness={0.85} />
            </mesh>
            {/* Sign board */}
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[0.55, 0.25, 0.03]} />
              <meshStandardMaterial color="#8d6e63" roughness={0.7} />
            </mesh>
          </group>
        );
      })()}

      {/* ─── Butterflies floating around ─── */}
      <group ref={butterfliesRef}>
        {[
          { x: 1.0, z: 0.8, color: '#e91e63' },
          { x: -0.5, z: 1.5, color: '#9b59b6' },
          { x: 1.5, z: -0.5, color: '#f39c12' },
          { x: -1.2, z: -0.8, color: '#3498db' },
          { x: 0.3, z: 2.0, color: '#e74c3c' },
        ].map((b, i) => {
          const surface = getLocalSurfaceData(b.x, b.z, r);
          return (
          <group key={`butterfly-${i}`} position={[b.x, surface.y + 0.6, b.z]} quaternion={surface.quat}>
            {/* Wings */}
            <mesh position={[0.03, 0, 0]} rotation={[0, 0, 0.3]}>
              <planeGeometry args={[0.08, 0.06]} />
              <meshStandardMaterial color={b.color} side={THREE.DoubleSide} transparent opacity={0.85} />
            </mesh>
            <mesh position={[-0.03, 0, 0]} rotation={[0, 0, -0.3]}>
              <planeGeometry args={[0.08, 0.06]} />
              <meshStandardMaterial color={b.color} side={THREE.DoubleSide} transparent opacity={0.85} />
            </mesh>
            {/* Body */}
            <mesh>
              <capsuleGeometry args={[0.008, 0.04, 4, 6]} />
              <meshStandardMaterial color="#2c3e50" />
            </mesh>
          </group>
          );
        })}
      </group>

      {/* ─── Mushroom Cluster ─── */}
      {[
        { pos: [1.3, 0, -1.5] as [number, number, number], scale: 1.0, color: '#e74c3c' },
        { pos: [1.5, 0, -1.3] as [number, number, number], scale: 0.7, color: '#c0392b' },
        { pos: [1.15, 0, -1.2] as [number, number, number], scale: 0.5, color: '#e67e22' },
      ].map((m, i) => {
        const surface = getLocalSurfaceData(m.pos[0], m.pos[2], r);
        return (
        <group key={`mushroom-${i}`} position={[m.pos[0], surface.y, m.pos[2]]} scale={m.scale} quaternion={surface.quat}>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.16, 6]} />
            <meshStandardMaterial color="#fdf2e9" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.08, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={m.color} roughness={0.6} />
          </mesh>
          {/* White spots */}
          {[0.2, 1.5, 3.0].map((a, si) => (
            <mesh key={`spot-${si}`} position={[Math.cos(a) * 0.055, 0.2, Math.sin(a) * 0.055]}>
              <sphereGeometry args={[0.015, 5, 5]} />
              <meshStandardMaterial color="#ffffff" roughness={0.5} />
            </mesh>
          ))}
        </group>
        );
      })}

      {/* ─── Small Rocks scattered naturally ─── */}
      {[
        [0.8, 0.04, 1.8], [-1.0, 0.03, -1.5], [2.0, 0.05, 0.5],
        [-0.3, 0.03, -2.2], [1.5, 0.04, 1.0], [-2.0, 0.04, 0.8],
      ].map(([x, y, z], i) => {
        const surface = getLocalSurfaceData(x, z, r);
        const rockQuat = surface.quat.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random(), Math.random(), 0)));
        return (
        <mesh key={`rock-${i}`} position={[x, surface.y + y - 0.04, z]} quaternion={rockQuat}>
          <dodecahedronGeometry args={[0.08 + (i % 3) * 0.03, 0]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#7f8c8d' : '#95a5a6'} roughness={0.9} />
        </mesh>
        );
      })}

      {/* ─── The Stylized Fox Model ─── */}
      <group position={[0.5, 0, 0.5]} rotation={[0, -0.5, 0]}>
        {/* Fox Body (sitting) */}
        <mesh position={[0, 0.28, 0]} rotation={[0.4, 0, 0]} scale={[0.85, 1.1, 0.9]} castShadow>
          <capsuleGeometry args={[0.16, 0.3, 8, 16]} />
          <meshStandardMaterial color={FOX_ORANGE} roughness={0.65} />
        </mesh>

        {/* White Chest Ruff */}
        <mesh position={[0, 0.32, 0.12]} rotation={[0.3, 0, 0]} scale={[0.7, 0.8, 0.5]} castShadow>
          <sphereGeometry args={[0.14, 12, 12]} />
          <meshStandardMaterial color={FOX_WHITE} roughness={0.8} />
        </mesh>

        {/* Fox Front Paws */}
        {[-0.08, 0.08].map((x, i) => (
          <group key={`f-paw-${i}`} position={[x, 0.14, 0.14]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.035, 0.04, 0.26, 8]} />
              <meshStandardMaterial color={FOX_ORANGE} roughness={0.7} />
            </mesh>
            <mesh position={[0, -0.12, 0.02]} scale={[1, 0.6, 1.2]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial color={FOX_WHITE} roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* Fox Head Group */}
        <group ref={headRef} position={[0, 0.52, 0.08]}>
          {/* Main Head */}
          <mesh scale={[1.05, 0.95, 1.0]} castShadow>
            <sphereGeometry args={[0.13, 14, 14]} />
            <meshStandardMaterial color={FOX_ORANGE} roughness={0.6} />
          </mesh>

          {/* White Cheeks & Muzzle */}
          <mesh position={[0, -0.03, 0.12]} rotation={[-0.1, 0, 0]} castShadow>
            <coneGeometry args={[0.075, 0.16, 8]} />
            <meshStandardMaterial color={FOX_WHITE} roughness={0.7} />
          </mesh>

          {/* Cute Black Nose */}
          <mesh position={[0, -0.04, 0.21]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial color={FOX_NOSE} roughness={0.4} />
          </mesh>

          {/* Gentle Fox Eyes */}
          {[-0.055, 0.055].map((x, i) => (
            <group key={`f-eye-${i}`} position={[x, 0.025, 0.1]}>
              <mesh scale={[1, 1.2, 0.5]}>
                <sphereGeometry args={[0.02, 8, 8]} />
                <meshBasicMaterial color={FOX_EYE} />
              </mesh>
              <mesh position={[0.005, 0.005, 0.01]}>
                <sphereGeometry args={[0.006, 6, 6]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}

          {/* Fox Ears */}
          {[-0.08, 0.08].map((x, i) => (
            <group key={`f-ear-${i}`} position={[x, 0.12, -0.02]} rotation={[0.1, 0, i === 0 ? 0.3 : -0.3]}>
              <mesh castShadow>
                <coneGeometry args={[0.05, 0.16, 5]} />
                <meshStandardMaterial color={FOX_EAR_TIP} roughness={0.6} />
              </mesh>
              <mesh position={[0, -0.02, 0.015]} scale={[0.7, 0.8, 0.4]}>
                <coneGeometry args={[0.04, 0.12, 5]} />
                <meshStandardMaterial color="#fce4ec" roughness={0.8} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Fox Fluffy Curled Tail */}
        <group ref={tailRef} position={[0, 0.1, -0.16]} rotation={[-0.4, 0, 0]}>
          <mesh position={[0, 0.14, -0.1]} rotation={[0.7, 0, 0]} castShadow>
            <capsuleGeometry args={[0.09, 0.32, 8, 14]} />
            <meshStandardMaterial color={FOX_ORANGE} roughness={0.7} />
          </mesh>
          {/* White Tail Tip */}
          <mesh position={[0, 0.32, -0.22]} rotation={[0.8, 0, 0]} castShadow>
            <coneGeometry args={[0.085, 0.18, 10]} />
            <meshStandardMaterial color={FOX_WHITE} roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* ─── Atmospheric Effects ─── */}
      {/* Warm golden fireflies in the meadow */}
      <Sparkles position={[0, 0.5, 0]} count={20} scale={[8.0, 2.0, 8.0]} size={2.5} speed={0.3} color="#f1c40f" opacity={0.7} />
      {/* Soft green ambient particles */}
      <Sparkles position={[0, 0.8, 0]} count={15} scale={[6.0, 1.5, 6.0]} size={1.5} speed={0.2} color="#55efc4" opacity={0.4} />
      {/* White dandelion seed particles */}
      <Sparkles position={[0, 1.2, 0]} count={10} scale={[7.0, 2.5, 7.0]} size={1.8} speed={0.15} color="#ffffff" opacity={0.5} />
    </group>
  );
}

// ─── Animated Wheat Field Sub-Component (Optimized with InstancedMesh) ───────
function WheatField({ stalks, r }: { stalks: Array<{ x: number; z: number; height: number; phase: number }>; r: number }) {
  const count = stalks.length;
  
  const stalkMeshRef = useRef<THREE.InstancedMesh>(null);
  const headMeshRef = useRef<THREE.InstancedMesh>(null);
  const leafMeshRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!stalkMeshRef.current || !headMeshRef.current || !leafMeshRef.current) return;
    
    stalks.forEach((stalk, i) => {
      // Wind sway
      const rx = Math.sin(t * 1.2 + stalk.phase) * 0.08;
      const rz = Math.cos(t * 0.9 + stalk.phase) * 0.06;
      
      const surface = getLocalSurfaceData(stalk.x, stalk.z, r);
      
      // Set base position and rotation
      dummy.position.set(stalk.x, surface.y, stalk.z);
      dummy.quaternion.copy(surface.quat);
      dummy.rotateX(rx);
      dummy.rotateZ(rz);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      
      // Transform for stalk
      const stalkMat = dummy.matrix.clone();
      stalkMat.multiply(new THREE.Matrix4().makeTranslation(0, stalk.height * 0.5, 0));
      stalkMat.multiply(new THREE.Matrix4().makeScale(1, stalk.height, 1));
      stalkMeshRef.current!.setMatrixAt(i, stalkMat);
      
      // Transform for head
      const headMat = dummy.matrix.clone();
      headMat.multiply(new THREE.Matrix4().makeTranslation(0, stalk.height + 0.04, 0));
      headMat.multiply(new THREE.Matrix4().makeRotationX(0.15));
      headMeshRef.current!.setMatrixAt(i, headMat);
      
      // Transform for leaf
      const leafMat = dummy.matrix.clone();
      leafMat.multiply(new THREE.Matrix4().makeTranslation(0.02, stalk.height * 0.35, 0));
      leafMat.multiply(new THREE.Matrix4().makeRotationZ(-0.4));
      leafMeshRef.current!.setMatrixAt(i, leafMat);
    });
    
    stalkMeshRef.current.instanceMatrix.needsUpdate = true;
    headMeshRef.current.instanceMatrix.needsUpdate = true;
    leafMeshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={stalkMeshRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.01, 0.015, 1, 4]} />
        <meshStandardMaterial color="#d4a745" roughness={0.8} />
      </instancedMesh>
      
      <instancedMesh ref={headMeshRef} args={[undefined, undefined, count]}>
        <capsuleGeometry args={[0.025, 0.07, 4, 6]} />
        <meshStandardMaterial color="#f0c040" roughness={0.6} emissive="#d4a745" emissiveIntensity={0.1} />
      </instancedMesh>
      
      <instancedMesh ref={leafMeshRef} args={[undefined, undefined, count]}>
        <planeGeometry args={[0.06, 0.015]} />
        <meshStandardMaterial color="#8bc34a" side={THREE.DoubleSide} roughness={0.8} />
      </instancedMesh>

      {/* Golden wheat field shimmer */}
      <Sparkles position={[-3.2, 0.4, 0]} count={30} scale={[4.0, 1.0, 4.0]} size={1.5} speed={0.25} color="#f0c040" opacity={0.6} />
    </group>
  );
}

// ─── Wildflowers Instanced Sub-Component (FPS Optimization) ─────────────────
function WildflowersInstanced({ flowers, r }: { flowers: Array<{ x: number; z: number; color: string; scale: number }>; r: number }) {
  const count = flowers.length;
  
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const centerRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!stemRef.current || !petalRef.current || !centerRef.current) return;
    
    flowers.forEach((flower, i) => {
      const surface = getLocalSurfaceData(flower.x, flower.z, r);

      // Base transform (from group)
      dummy.position.set(flower.x, surface.y + 0.02, flower.z);
      dummy.quaternion.copy(surface.quat);
      dummy.scale.set(flower.scale, flower.scale, flower.scale);
      dummy.updateMatrix();
      const baseMat = dummy.matrix.clone();
      
      colorObj.set(flower.color);
      
      // Stem
      const stemMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.12, 0));
      stemRef.current!.setMatrixAt(i, stemMat);
      
      // Petals
      const petalMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.25, 0));
      petalRef.current!.setMatrixAt(i, petalMat);
      petalRef.current!.setColorAt(i, colorObj);
      
      // Center
      const centerMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.27, 0));
      centerRef.current!.setMatrixAt(i, centerMat);
    });
    
    stemRef.current.instanceMatrix.needsUpdate = true;
    petalRef.current.instanceMatrix.needsUpdate = true;
    if (petalRef.current.instanceColor) petalRef.current.instanceColor.needsUpdate = true;
    centerRef.current.instanceMatrix.needsUpdate = true;
  }, [flowers, dummy, colorObj]);

  return (
    <group>
      <instancedMesh ref={stemRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.008, 0.01, 0.24, 4]} />
        <meshStandardMaterial color="#2ecc71" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={petalRef} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[0.05, 0]} />
        <meshStandardMaterial roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={centerRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshStandardMaterial color="#f39c12" roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ZONE 2: THE AVIATOR'S CRASHED BIPLANE & CAMP
// ═══════════════════════════════════════════════════════════════════════════
function AviatorPlaneZone() {
  const propRef = useRef<THREE.Group>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const scarfRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (propRef.current) {
      // Gentle wind-driven propeller idling
      propRef.current.rotation.z = Math.sin(t * 0.6) * 0.4 + t * 0.15;
    }
    if (fireLightRef.current) {
      fireLightRef.current.intensity = 1.2 + Math.sin(t * 8) * 0.3 + Math.cos(t * 14) * 0.15;
    }
    if (scarfRef.current) {
      scarfRef.current.rotation.z = 0.2 + Math.sin(t * 3.5) * 0.12;
      scarfRef.current.rotation.x = Math.cos(t * 2.8) * 0.08;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Warm Golden Sunlight dedicated to the Plane & Camp */}
      <pointLight position={[0, 4.0, 2.5]} color="#fff8e7" intensity={1.6} distance={12} />

      {/* Smooth Curved Sand Dune (embedded, no flat edge!) */}
      <mesh position={[0, -0.35, 0]} scale={[3.2, 0.45, 3.2]} receiveShadow>
        <sphereGeometry args={[1.0, 20, 20]} />
        <meshStandardMaterial color={SAND_DUNE} roughness={0.9} />
      </mesh>

      {/* ─── 1930s Vintage Biplane (Caudron Simoun / Latécoère style) ─── */}
      <group position={[-0.4, 0.48, -0.1]} rotation={[0.08, 0.35, -0.06]}>
        {/* Streamlined Airplane Fuselage */}
        <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.88, 1.0, 0.92]} castShadow>
          <cylinderGeometry args={[0.28, 0.46, 2.6, 16]} />
          <meshStandardMaterial color={PLANE_RED} roughness={0.35} metalness={0.25} />
        </mesh>
        {/* Tapering Tail Cone */}
        <mesh position={[0, 0.4, -1.8]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
          <coneGeometry args={[0.28, 1.3, 14]} />
          <meshStandardMaterial color={PLANE_RED} roughness={0.35} metalness={0.25} />
        </mesh>

        {/* Engine Nose Cowling */}
        <mesh position={[0, 0.35, 1.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.46, 0.38, 18]} />
          <meshStandardMaterial color={PLANE_GOLD} roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Propeller Hub & 2-Blade Wooden Propeller */}
        <group ref={propRef} position={[0, 0.35, 1.62]}>
          <mesh castShadow>
            <sphereGeometry args={[0.1, 14, 14]} />
            <meshStandardMaterial color="#ecf0f1" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh rotation={[0, 0, 0.4]} castShadow>
            <boxGeometry args={[0.13, 1.6, 0.035]} />
            <meshStandardMaterial color={PLANE_WOOD} roughness={0.5} />
          </mesh>
          {/* Propeller brass tips */}
          {[-0.7, 0.7].map((py, idx) => (
            <mesh key={`ptip-${idx}`} position={[0, py, 0]} rotation={[0, 0, 0.4]}>
              <boxGeometry args={[0.135, 0.2, 0.04]} />
              <meshStandardMaterial color={PLANE_GOLD} metalness={0.8} />
            </mesh>
          ))}
        </group>

        {/* Cockpit with Windscreen & Instruments */}
        <group position={[0, 0.65, 0.15]}>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[0.42, 0.22, 0.6]} />
            <meshStandardMaterial color="#2c3e50" roughness={0.8} />
          </mesh>
          {/* Leather Cockpit Rim */}
          <mesh position={[0, 0.08, 0]}>
            <torusGeometry args={[0.22, 0.025, 8, 16]} />
            <meshStandardMaterial color="#4e342e" roughness={0.7} />
          </mesh>
          {/* Windshield */}
          <mesh position={[0, 0.16, 0.24]} rotation={[-0.4, 0, 0]}>
            <boxGeometry args={[0.38, 0.22, 0.02]} />
            <meshPhysicalMaterial color="#e0f7fa" transmission={0.92} roughness={0.08} transparent opacity={0.7} />
          </mesh>
        </group>

        {/* Dual Biplane Wings (Lower & Upper) */}
        {/* Lower Wing */}
        <mesh position={[0, 0.22, 0.4]} castShadow>
          <boxGeometry args={[4.2, 0.07, 0.7]} />
          <meshStandardMaterial color={PLANE_IVORY} roughness={0.45} />
        </mesh>
        {/* Upper Wing */}
        <mesh position={[0, 0.95, 0.4]} castShadow>
          <boxGeometry args={[4.6, 0.07, 0.75]} />
          <meshStandardMaterial color={PLANE_RED} roughness={0.4} />
        </mesh>
        {/* Ivory Stripes on Upper Wing */}
        {[-1.8, 1.8].map((wx, i) => (
          <mesh key={`wstripe-${i}`} position={[wx, 0.99, 0.4]}>
            <boxGeometry args={[0.4, 0.02, 0.74]} />
            <meshStandardMaterial color={PLANE_IVORY} />
          </mesh>
        ))}

        {/* Streamlined Wing Struts */}
        {[-1.7, -0.8, 0.8, 1.7].map((x, i) => (
          <mesh key={`strut-${i}`} position={[x, 0.58, 0.4]} castShadow>
            <cylinderGeometry args={[0.022, 0.022, 0.74, 6]} />
            <meshStandardMaterial color={PLANE_METAL} metalness={0.7} />
          </mesh>
        ))}

        {/* Tail Fin & Rudder */}
        <mesh position={[0, 0.85, -2.2]} rotation={[-0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.045, 0.6, 0.5]} />
          <meshStandardMaterial color={PLANE_RED} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.48, -2.2]} castShadow>
          <boxGeometry args={[1.0, 0.045, 0.38]} />
          <meshStandardMaterial color={PLANE_IVORY} roughness={0.45} />
        </mesh>

        {/* Landing Gear Wheels (half sunken into soft sand) */}
        {[-0.65, 0.65].map((x, i) => (
          <group key={`wheel-${i}`} position={[x, -0.1, 0.45]}>
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.24, 0.24, 0.12, 16]} />
              <meshStandardMaterial color="#2d3436" roughness={0.9} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.12, 0.12, 0.13, 10]} />
              <meshStandardMaterial color={PLANE_METAL} metalness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ─── The Aviator (Pilot Antoine de Saint-Exupéry) ─── */}
      <group position={[0.9, 0, 0.4]} rotation={[0, -0.6, 0]}>
        {/* Pilot Legs & Boots */}
        {[-0.1, 0.1].map((lx, i) => (
          <group key={`p-leg-${i}`} position={[lx, 0, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.065, 0.07, 0.4, 8]} />
              <meshStandardMaterial color={PILOT_PANTS} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.06, 0.02]} scale={[1, 0.8, 1.3]} castShadow>
              <boxGeometry args={[0.1, 0.12, 0.15]} />
              <meshStandardMaterial color="#3e2723" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* Aviator Leather Flight Jacket */}
        <mesh position={[0, 0.65, 0]} scale={[1.1, 1.0, 0.9]} castShadow>
          <capsuleGeometry args={[0.18, 0.35, 8, 14]} />
          <meshStandardMaterial color={PILOT_JACKET} roughness={0.65} />
        </mesh>
        {/* Fleece Shearling Collar */}
        <mesh position={[0, 0.82, 0.05]}>
          <torusGeometry args={[0.15, 0.045, 8, 14]} />
          <meshStandardMaterial color="#f5f5f5" roughness={0.9} />
        </mesh>

        {/* Fluttering White Aviator Scarf */}
        <group ref={scarfRef} position={[0.08, 0.82, -0.05]}>
          <mesh position={[0, -0.14, -0.1]} rotation={[0.4, 0, -0.2]} castShadow>
            <boxGeometry args={[0.07, 0.32, 0.02]} />
            <meshStandardMaterial color={PILOT_SCARF} roughness={0.6} />
          </mesh>
        </group>

        {/* Pilot Arms */}
        {[-0.22, 0.22].map((ax, i) => (
          <mesh key={`p-arm-${i}`} position={[ax, 0.62, 0.05]} rotation={[0.2, 0, i === 0 ? 0.2 : -0.2]} castShadow>
            <cylinderGeometry args={[0.055, 0.06, 0.35, 8]} />
            <meshStandardMaterial color={PILOT_JACKET} roughness={0.65} />
          </mesh>
        ))}

        {/* Pilot Head with Leather Cap & Goggles */}
        <group position={[0, 1.02, 0]}>
          {/* Face */}
          <mesh castShadow>
            <sphereGeometry args={[0.15, 14, 14]} />
            <meshPhysicalMaterial color={PILOT_SKIN} roughness={0.4} />
          </mesh>
          {/* Leather Aviator Helmet / Cap */}
          <mesh position={[0, 0.04, -0.02]} scale={[1.05, 1.05, 1.08]}>
            <sphereGeometry args={[0.15, 14, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
            <meshStandardMaterial color="#4e342e" roughness={0.6} />
          </mesh>
          {/* Ear Flaps */}
          {[-0.14, 0.14].map((fx, i) => (
            <mesh key={`flap-${i}`} position={[fx, -0.06, 0]}>
              <boxGeometry args={[0.03, 0.12, 0.08]} />
              <meshStandardMaterial color="#4e342e" roughness={0.6} />
            </mesh>
          ))}

          {/* Goggles on Forehead */}
          <group position={[0, 0.09, 0.14]}>
            <mesh>
              <boxGeometry args={[0.24, 0.03, 0.02]} />
              <meshStandardMaterial color="#1e272e" />
            </mesh>
            {[-0.06, 0.06].map((gx, i) => (
              <group key={`gog-${i}`} position={[gx, 0, 0.01]}>
                <mesh>
                  <torusGeometry args={[0.04, 0.008, 8, 14]} />
                  <meshStandardMaterial color={PLANE_GOLD} metalness={0.9} />
                </mesh>
                <mesh>
                  <circleGeometry args={[0.038, 12]} />
                  <meshPhysicalMaterial color="#ffffff" transmission={0.9} roughness={0.1} />
                </mesh>
              </group>
            ))}
          </group>

          {/* Friendly Pilot Eyes & Smile */}
          {[-0.05, 0.05].map((ex, i) => (
            <mesh key={`p-eye-${i}`} position={[ex, -0.01, 0.14]} scale={[1, 1.1, 0.4]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshBasicMaterial color="#2c3e50" />
            </mesh>
          ))}
          {/* Mustache */}
          <mesh position={[0, -0.06, 0.14]} rotation={[0, 0, 0]}>
            <capsuleGeometry args={[0.02, 0.09, 4, 8]} />
            <meshStandardMaterial color="#4e342e" />
          </mesh>
        </group>
      </group>

      {/* ─── Pilot's Desert Camp & Sketches ─── */}
      <group position={[1.5, 0, -0.8]} rotation={[0, -0.4, 0]}>
        {/* Canvas A-Frame Tent */}
        <mesh position={[0, 0.55, 0]} castShadow>
          <coneGeometry args={[0.85, 1.1, 4]} />
          <meshStandardMaterial color={TENT_CANVAS} roughness={0.8} />
        </mesh>

        {/* Flickering Campfire */}
        <group position={[-0.8, 0, 0.5]}>
          <pointLight ref={fireLightRef} color="#ff7700" intensity={1.2} distance={3.5} decay={2} position={[0, 0.3, 0]} />
          {/* Fire Stones */}
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const ang = (idx / 6) * Math.PI * 2;
            return (
              <mesh key={`fstone-${idx}`} position={[Math.cos(ang) * 0.22, 0.04, Math.sin(ang) * 0.22]}>
                <dodecahedronGeometry args={[0.06, 0]} />
                <meshStandardMaterial color="#4a4a4a" roughness={0.9} />
              </mesh>
            );
          })}
          {/* Glowing Embers */}
          <mesh position={[0, 0.08, 0]}>
            <coneGeometry args={[0.1, 0.22, 6]} />
            <meshBasicMaterial color="#ff4500" />
          </mesh>
          <Sparkles position={[0, 0.4, 0]} count={12} scale={[0.4, 0.8, 0.4]} size={1.8} speed={0.8} color="#ffaa00" />
        </group>

        {/* Saint-Exupéry's Famous Box with 3 Holes & Sheep Drawing */}
        <group position={[0.7, 0.12, 0.2]} rotation={[0, 0.3, 0]}>
          {/* Wooden Crate / The Box ("Koyun bu kutunun içinde!") */}
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.26, 0.34]} />
            <meshStandardMaterial color="#8d6e63" roughness={0.8} />
          </mesh>
          {/* 3 Air Holes on the box */}
          {[-0.09, 0, 0.09].map((hx, i) => (
            <mesh key={`hole-${i}`} position={[hx, 0.02, 0.172]}>
              <circleGeometry args={[0.018, 8]} />
              <meshBasicMaterial color="#1e272e" />
            </mesh>
          ))}

          {/* Mechanic's Metal Wrench */}
          <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0.5]}>
            <boxGeometry args={[0.04, 0.28, 0.015]} />
            <meshStandardMaterial color="#95a5a6" metalness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ZONE 3: THE 5,000 ROSES GARDEN
// ═══════════════════════════════════════════════════════════════════════════
function getLocalSurfaceData(x: number, z: number, r: number) {
  const d2 = x * x + z * z;
  const clampedD2 = Math.min(d2, r * r * 0.9);
  const y = Math.sqrt(r * r - clampedD2) - r;
  const normal = new THREE.Vector3(x, y + r, z).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
  return { y, quat, normal };
}

function RosesGardenZone({ radius = 24 }: { radius?: number }) {
  const { config } = usePlanet();
  const r = config?.radius || radius;
  const fountainRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (fountainRef.current) {
      fountainRef.current.rotation.y = t * 0.15;
    }
  });

  // Generate 260 roses densely covering the entire garden
  const roses = useMemo(() => {
    const list = [];
    const colorPalette = ['#e71d36', '#a00030', '#6f001b', '#ff7597', '#f78fb3', '#fff0f5', '#ff6b6b'];

    // 1. Fountain Rose Ring (24 dense roses around central fountain at r = 1.35)
    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2;
      const x = Math.cos(ang) * 1.35;
      const z = Math.sin(ang) * 1.35;
      const col = colorPalette[i % colorPalette.length];
      const { y, quat } = getLocalSurfaceData(x, z, r);
      list.push({ x, y: y + 0.04, z, quat, color: col, scale: 0.85 + (i % 4) * 0.05, multi: i % 2 === 0 });
    }

    // 2. Pathway Flowerbed Borders (along North-South and East-West paths) - 64 roses
    const offsets = [-4.2, -3.6, -3.0, -2.4, -1.8, 1.8, 2.4, 3.0, 3.6, 4.2];
    offsets.forEach((offset, idx) => {
      // NS path borders at x = ±0.58
      [-0.58, 0.58].forEach((bx, bi) => {
        const x = bx;
        const z = offset;
        const col = colorPalette[(idx * 2 + bi) % colorPalette.length];
        const { y, quat } = getLocalSurfaceData(x, z, r);
        list.push({ x, y: y + 0.04, z, quat, color: col, scale: 0.82 + (idx % 3) * 0.08, multi: true });
      });
      // EW path borders at z = ±0.58
      [-0.58, 0.58].forEach((bz, bi) => {
        const x = offset;
        const z = bz;
        const col = colorPalette[(idx * 3 + bi) % colorPalette.length];
        const { y, quat } = getLocalSurfaceData(x, z, r);
        list.push({ x, y: y + 0.04, z, quat, color: col, scale: 0.82 + (idx % 3) * 0.08, multi: true });
      });
    });

    // 3. Wall Border Inner Ring (hugging the tall perimeter wall at r = 4.6 - 4.9) - 48 roses
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2;
      if (Math.abs(Math.sin(ang)) < 0.16 || Math.abs(Math.cos(ang)) < 0.16) continue;
      const dist = 4.7 + ((i % 3) - 1) * 0.22;
      const x = Math.cos(ang) * dist;
      const z = Math.sin(ang) * dist;
      const col = colorPalette[(i * 3) % colorPalette.length];
      const { y, quat } = getLocalSurfaceData(x, z, r);
      list.push({ x, y: y + 0.04, z, quat, color: col, scale: 0.88 + (i % 4) * 0.06, multi: true });
    }

    // 4. Dense Quadrant Rose Meadows - 130 roses
    const golden = (1 + Math.sqrt(5)) / 2;
    for (let i = 0; i < 155; i++) {
      const angle = i * golden * Math.PI * 2;
      const dist = 1.6 + Math.sqrt(i / 155) * 2.9;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      // Keep pathways and fountain clear
      if (Math.sqrt(x * x + z * z) < 1.4) continue;
      if (Math.abs(x) < 0.65 && Math.abs(z) > 0.8) continue;
      if (Math.abs(z) < 0.65 && Math.abs(x) > 0.8) continue;
      const col = colorPalette[i % colorPalette.length];
      const scale = 0.78 + (i % 5) * 0.08;
      const { y, quat } = getLocalSurfaceData(x, z, r);
      list.push({ x, y: y + 0.04, z, quat, color: col, scale, multi: i % 2 === 0 });
    }

    return list;
  }, [r]);

  return (
    <group position={[0, 0, 0]}>
      {/* Warm Ambient Light */}
      <pointLight position={[0, 4.5, 0]} color="#fff8e7" intensity={2.0} distance={15} />
      <pointLight position={[-2, 2.5, -2]} color="#ffeaa7" intensity={0.6} distance={9} />
      <pointLight position={[2, 2.5, 2]} color="#ffd8d8" intensity={0.6} distance={9} />

      {/* ─── Spherical Grass Ground (Hugs planet curvature 100% seamlessly) ─── */}
      {/* Outer Lush Green Base */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.015, 64, 20, 0, Math.PI * 2, 0, 5.8 / r]} />
        <meshStandardMaterial color="#388e3c" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* Main Emerald Green Lawn */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.03, 64, 20, 0, Math.PI * 2, 0, 5.2 / r]} />
        <meshStandardMaterial color="#4caf50" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner Bright Spring Green Lawn */}
      <mesh position={[0, -r, 0]} receiveShadow>
        <sphereGeometry args={[r + 0.045, 64, 16, 0, Math.PI * 2, 0, 4.0 / r]} />
        <meshStandardMaterial color="#66bb6a" roughness={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* ─── Stone Walkway Paths (Curving smoothly with the ground) ─── */}
      {Array.from({ length: 15 }, (_, i) => {
        const pz = -4.6 + i * 0.65;
        if (Math.abs(pz) < 1.0) return null;
        const { y, quat } = getLocalSurfaceData(0, pz, r);
        return (
          <group key={`path-ns-${i}`} position={[0, y + 0.05, pz]} quaternion={quat}>
            <mesh rotation={[-Math.PI / 2, 0, (i % 2) * 0.08]}>
              <planeGeometry args={[0.7, 0.45]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#d7ccc8' : '#bcaaa4'} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: 15 }, (_, i) => {
        const px = -4.6 + i * 0.65;
        if (Math.abs(px) < 1.0) return null;
        const { y, quat } = getLocalSurfaceData(px, 0, r);
        return (
          <group key={`path-ew-${i}`} position={[px, y + 0.05, 0]} quaternion={quat}>
            <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2 + (i % 2) * 0.08]}>
              <planeGeometry args={[0.7, 0.45]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#bcaaa4' : '#d7ccc8'} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}

      {/* ─── Central Fountain (Sitting on grass level) ─── */}
      <group ref={fountainRef} position={[0, 0.04, 0]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[0.85, 0.95, 0.2, 20]} />
          <meshStandardMaterial color={STONE_WALL} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.78, 20]} />
          <meshPhysicalMaterial color="#4fc3f7" transmission={0.6} roughness={0.1} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.12, 0.7, 10]} />
          <meshStandardMaterial color="#bdbdbd" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.88, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.25, 0.1, 14]} />
          <meshStandardMaterial color={STONE_WALL} roughness={0.5} />
        </mesh>
        <Sparkles position={[0, 0.6, 0]} count={15} scale={[0.8, 0.7, 0.8]} size={1.2} speed={0.5} color="#4fc3f7" opacity={0.5} />
      </group>

      {/* ─── BOTANICAL ROSE ARBOR ENTRANCE ARCHES (Perfectly aligned with path exits) ─── */}
      {[0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].map((ang, i) => {
        const gx = Math.cos(ang) * 5.3;
        const gz = Math.sin(ang) * 5.3;
        const { y, quat } = getLocalSurfaceData(gx, gz, r);
        const yRot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang + Math.PI / 2);
        const combinedQuat = quat.clone().multiply(yRot);
        return (
          <group key={`gate-${i}`} position={[gx, y + 0.03, gz]} quaternion={combinedQuat}>
            {/* Wooden / Trellised Gate Posts on left and right of the walkway */}
            {[-0.58, 0.58].map((px, j) => (
              <group key={`gp-${j}`} position={[px, 0, 0]}>
                {/* Main Timber Post */}
                <mesh position={[0, 0.9, 0]} castShadow>
                  <cylinderGeometry args={[0.07, 0.09, 1.8, 8]} />
                  <meshStandardMaterial color="#5d4037" roughness={0.85} />
                </mesh>
                {/* Post Base Collar */}
                <mesh position={[0, 0.08, 0]}>
                  <boxGeometry args={[0.22, 0.16, 0.22]} />
                  <meshStandardMaterial color="#4e342e" roughness={0.8} />
                </mesh>
                {/* Climbing Ivy & Foliage on the Post */}
                <mesh position={[0, 0.85, 0]} scale={[1.2, 1.0, 1.2]}>
                  <cylinderGeometry args={[0.11, 0.14, 1.5, 7]} />
                  <meshStandardMaterial color="#2e7d32" roughness={0.8} />
                </mesh>
                {/* Blooming Roses on the Post */}
                {[0.4, 0.9, 1.4].map((py, pi) => (
                  <mesh key={`post-rose-${pi}`} position={[j === 0 ? 0.1 : -0.1, py, 0.08]}>
                    <dodecahedronGeometry args={[0.065, 0]} />
                    <meshStandardMaterial color={pi % 2 === 0 ? '#e71d36' : '#ff7597'} roughness={0.35} />
                  </mesh>
                ))}
              </group>
            ))}

            {/* Elegant Trellis Arch Beam Overhead */}
            <mesh position={[0, 1.85, 0]} castShadow>
              <boxGeometry args={[1.36, 0.12, 0.18]} />
              <meshStandardMaterial color="#5d4037" roughness={0.85} />
            </mesh>
            {/* Upper Decorative Curved Arch Crest */}
            <mesh position={[0, 1.96, 0]} castShadow>
              <boxGeometry args={[1.05, 0.08, 0.14]} />
              <meshStandardMaterial color="#4e342e" roughness={0.8} />
            </mesh>
            {/* Lush Climbing Rose Garland across the Arch */}
            <mesh position={[0, 1.88, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.0, 0.45, 0.7]}>
              <cylinderGeometry args={[0.15, 0.15, 1.3, 8]} />
              <meshStandardMaterial color="#2e7d32" roughness={0.8} />
            </mesh>
            {/* Blooming Roses Draping across the Arch Top */}
            {[-0.45, -0.22, 0, 0.22, 0.45].map((rx, ri) => (
              <mesh key={`arch-rose-${ri}`} position={[rx, 1.9, 0.1]}>
                <dodecahedronGeometry args={[0.07, 0]} />
                <meshStandardMaterial color={ri % 2 === 0 ? '#e71d36' : '#ff7597'} roughness={0.35} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ─── TALL LIVING GREEN HEDGE WALLS (Manicured Boxwood Shrub Enclosure) ─── */}
      {Array.from({ length: 24 }, (_, i) => {
        const ang = (i / 24) * Math.PI * 2;
        // Leave clean gaps for the 4 cardinal entrance gateways
        if (Math.abs(Math.sin(ang)) < 0.18 || Math.abs(Math.cos(ang)) < 0.18) return null;
        const hx = Math.cos(ang) * 5.3;
        const hz = Math.sin(ang) * 5.3;
        const { y, quat } = getLocalSurfaceData(hx, hz, r);
        const yRot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -ang + Math.PI / 2);
        const combinedQuat = quat.clone().multiply(yRot);
        return (
          <group
            key={`hedge-panel-${i}`}
            position={[hx, y + 0.02, hz]}
            quaternion={combinedQuat}
          >
            {/* Main Thick Hedge Body (Height 1.25) */}
            <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.26, 1.24, 0.44]} />
              <meshStandardMaterial color="#1b5e20" roughness={0.88} />
            </mesh>
            {/* Trimmed Rounded Top Foliage Roll */}
            <mesh position={[0, 1.24, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.22, 0.22, 1.26, 8]} />
              <meshStandardMaterial color="#2e7d32" roughness={0.82} />
            </mesh>
            {/* Front & Back Leaf Clusters for Depth */}
            <mesh position={[-0.25, 0.7, 0.18]} scale={[0.8, 0.9, 0.4]}>
              <sphereGeometry args={[0.3, 7, 7]} />
              <meshStandardMaterial color="#388e3c" roughness={0.85} />
            </mesh>
            <mesh position={[0.25, 0.5, 0.18]} scale={[0.7, 0.8, 0.4]}>
              <sphereGeometry args={[0.28, 7, 7]} />
              <meshStandardMaterial color="#2e7d32" roughness={0.85} />
            </mesh>

            {/* Blooming Roses Growing Directly along the Hedge Wall */}
            {[-0.32, 0.28].map((rx, ri) => (
              <mesh key={`hrose-${ri}`} position={[rx, 0.65 + ri * 0.35, 0.24]}>
                <dodecahedronGeometry args={[0.075, 0]} />
                <meshStandardMaterial color={ri === 0 ? '#e71d36' : '#ff7597'} roughness={0.35} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ─── 4 Small Topiary Trees (Anchored on the curve) ─── */}
      {[
        { x: -3.6, z: -3.6 },
        { x: 3.6, z: -3.6 },
        { x: -3.6, z: 3.6 },
        { x: 3.6, z: 3.6 },
      ].map((gt, i) => {
        const { y, quat } = getLocalSurfaceData(gt.x, gt.z, r);
        return (
          <group key={`gtree-${i}`} position={[gt.x, y + 0.04, gt.z]} quaternion={quat}>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.07, 0.7, 6]} />
              <meshStandardMaterial color="#5d4037" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.85, 0]} castShadow>
              <sphereGeometry args={[0.35, 10, 10]} />
              <meshStandardMaterial color="#1b5e20" roughness={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* ─── Stone Benches (Anchored on the curve) ─── */}
      {[
        { x: -2.2, z: 0, rotY: Math.PI / 2 },
        { x: 2.2, z: 0, rotY: -Math.PI / 2 },
      ].map((bench, i) => {
        const { y, quat } = getLocalSurfaceData(bench.x, bench.z, r);
        const yRot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), bench.rotY);
        const combinedQuat = quat.clone().multiply(yRot);
        return (
          <group key={`bench-${i}`} position={[bench.x, y + 0.03, bench.z]} quaternion={combinedQuat}>
            <mesh position={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[0.7, 0.06, 0.28]} />
              <meshStandardMaterial color="#9e9e9e" roughness={0.6} />
            </mesh>
            {[-0.26, 0.26].map((bx, j) => (
              <mesh key={`bl-${j}`} position={[bx, 0.09, 0]}>
                <boxGeometry args={[0.08, 0.18, 0.25]} />
                <meshStandardMaterial color="#bdbdbd" roughness={0.6} />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* ─── The 260 Roses (Optimized with InstancedMesh) ─── */}
      <RosesInstanced roses={roses} />

      {/* ─── Gentle Floating Sparkles & Petal Dust ─── */}
      <Sparkles position={[0, 0.8, 0]} count={25} scale={[9.5, 2.0, 9.5]} size={2.2} speed={0.25} color="#ff7675" opacity={0.7} />
      <Sparkles position={[0, 1.0, 0]} count={10} scale={[7.5, 1.8, 7.5]} size={1.6} speed={0.35} color="#fdcb6e" opacity={0.45} />
    </group>
  );
}

// ─── Roses Instanced Sub-Component (FPS Optimization) ───────────────────────
function RosesInstanced({ roses }: { roses: Array<any> }) {
  const count = roses.length;
  
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const stemRef = useRef<THREE.InstancedMesh>(null);
  const mainBloomRef = useRef<THREE.InstancedMesh>(null);
  const innerPetalRef = useRef<THREE.InstancedMesh>(null);
  const extraBloom1Ref = useRef<THREE.InstancedMesh>(null);
  const extraBloom2Ref = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colorObj = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    if (!baseRef.current || !stemRef.current || !mainBloomRef.current || !innerPetalRef.current || !extraBloom1Ref.current || !extraBloom2Ref.current) return;
    
    roses.forEach((rose, i) => {
      // Base transform (from group)
      dummy.position.set(rose.x, rose.y, rose.z);
      dummy.quaternion.copy(rose.quat);
      const s = rose.scale * 0.58;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      const baseMat = dummy.matrix.clone();
      
      colorObj.set(rose.color);
      
      // 1. Base Foliage (position=[0, 0.14, 0])
      const foliageMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.14, 0));
      baseRef.current!.setMatrixAt(i, foliageMat);
      
      // 2. Stem (position=[0, 0.26, 0])
      const stemMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.26, 0));
      stemRef.current!.setMatrixAt(i, stemMat);
      
      // 3. Main Bloom (position=[0, 0.38, 0])
      const mainMat = baseMat.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.38, 0));
      mainBloomRef.current!.setMatrixAt(i, mainMat);
      mainBloomRef.current!.setColorAt(i, colorObj);
      
      // 4. Inner Petal (position=[0, 0.41, 0], scale=[0.65, 0.65, 0.65])
      const innerMat = baseMat.clone()
        .multiply(new THREE.Matrix4().makeTranslation(0, 0.41, 0))
        .multiply(new THREE.Matrix4().makeScale(0.65, 0.65, 0.65));
      innerPetalRef.current!.setMatrixAt(i, innerMat);
      innerPetalRef.current!.setColorAt(i, colorObj);
      
      // 5. Extra Bloom 1
      if (rose.multi) {
        const ext1Mat = baseMat.clone()
          .multiply(new THREE.Matrix4().makeTranslation(0.12, 0.29, 0.05))
          .multiply(new THREE.Matrix4().makeScale(0.68, 0.68, 0.68));
        extraBloom1Ref.current!.setMatrixAt(i, ext1Mat);
      } else {
        extraBloom1Ref.current!.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
      }
      extraBloom1Ref.current!.setColorAt(i, colorObj);
      
      // 6. Extra Bloom 2
      if (rose.multi) {
        const ext2Mat = baseMat.clone()
          .multiply(new THREE.Matrix4().makeTranslation(-0.1, 0.25, -0.06))
          .multiply(new THREE.Matrix4().makeScale(0.55, 0.55, 0.55));
        extraBloom2Ref.current!.setMatrixAt(i, ext2Mat);
      } else {
        extraBloom2Ref.current!.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
      }
      extraBloom2Ref.current!.setColorAt(i, colorObj);
    });
    
    baseRef.current.instanceMatrix.needsUpdate = true;
    stemRef.current.instanceMatrix.needsUpdate = true;
    mainBloomRef.current.instanceMatrix.needsUpdate = true;
    if (mainBloomRef.current.instanceColor) mainBloomRef.current.instanceColor.needsUpdate = true;
    innerPetalRef.current.instanceMatrix.needsUpdate = true;
    if (innerPetalRef.current.instanceColor) innerPetalRef.current.instanceColor.needsUpdate = true;
    extraBloom1Ref.current.instanceMatrix.needsUpdate = true;
    if (extraBloom1Ref.current.instanceColor) extraBloom1Ref.current.instanceColor.needsUpdate = true;
    extraBloom2Ref.current.instanceMatrix.needsUpdate = true;
    if (extraBloom2Ref.current.instanceColor) extraBloom2Ref.current.instanceColor.needsUpdate = true;
  }, [roses, dummy, colorObj]);

  return (
    <group>
      <instancedMesh ref={baseRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.22, 7, 7]} />
        <meshStandardMaterial color="#27ae60" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={stemRef} args={[undefined, undefined, count]}>
        <cylinderGeometry args={[0.015, 0.02, 0.24, 4]} />
        <meshStandardMaterial color="#1e824c" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={mainBloomRef} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[0.135, 0]} />
        <meshStandardMaterial roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={innerPetalRef} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial roughness={0.28} />
      </instancedMesh>
      <instancedMesh ref={extraBloom1Ref} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={extraBloom2Ref} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[0.1, 0]} />
        <meshStandardMaterial roughness={0.35} />
      </instancedMesh>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ZONE 4: THE GOLDEN SNAKE ON ROCKY CRAGS
// ═══════════════════════════════════════════════════════════════════════════
function GoldenSnakeZone() {
  const snakeGlowRef = useRef<THREE.PointLight>(null);
  const snakeHeadRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (snakeGlowRef.current) {
      snakeGlowRef.current.intensity = 0.9 + Math.sin(t * 2.5) * 0.3;
    }
    if (snakeHeadRef.current) {
      snakeHeadRef.current.rotation.y = Math.sin(t * 1.5) * 0.2;
      snakeHeadRef.current.rotation.x = Math.sin(t * 2.0) * 0.1;
      snakeHeadRef.current.rotation.z = Math.cos(t * 1.5) * 0.1;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Weathered Desert Rock Pillars & Crags */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.4, 0]} scale={[1.2, 0.8, 1.1]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial color={DESERT_ROCK} roughness={0.9} />
        </mesh>
        <mesh position={[-0.6, 0.6, -0.3]} scale={[0.8, 1.2, 0.9]} castShadow>
          <dodecahedronGeometry args={[0.7, 1]} />
          <meshStandardMaterial color="#8d5b4c" roughness={0.9} />
        </mesh>
        <mesh position={[0.7, 0.3, 0.4]} scale={[1.0, 0.6, 0.8]} castShadow>
          <dodecahedronGeometry args={[0.65, 1]} />
          <meshStandardMaterial color="#a06850" roughness={0.9} />
        </mesh>
      </group>

      {/* ─── The Golden Serpent ─── */}
      <group position={[0, 0.5, 0]}>
        <pointLight ref={snakeGlowRef} color="#f1c40f" intensity={1.0} distance={2.5} position={[0, 0.5, 0]} />

        {/* Coiled Serpent Body (Spiral of spheres) */}
        {Array.from({ length: 45 }).map((_, i) => {
          const t = i / 44; // 0 to 1
          const angle = t * Math.PI * 6.5; // 3.25 full loops
          const radius = 0.35 - t * 0.25; // narrows as it goes up
          const height = 0.1 + t * 0.45;
          const size = 0.065 - t * 0.025; // gets thinner towards the neck
          return (
            <mesh key={`snake-body-${i}`} position={[Math.cos(angle) * radius, height, Math.sin(angle) * radius]} castShadow>
              <sphereGeometry args={[size, 12, 12]} />
              <meshStandardMaterial color={GOLD_SNAKE} metalness={0.9} roughness={0.2} />
            </mesh>
          );
        })}

        {/* Serpent Rising Neck & Head */}
        <group ref={snakeHeadRef} position={[Math.cos(Math.PI * 6.5) * 0.1, 0.55, Math.sin(Math.PI * 6.5) * 0.1]}>
          {/* Neck segments */}
          {Array.from({ length: 6 }).map((_, i) => (
             <mesh key={`neck-${i}`} position={[0, i * 0.035, i * 0.015]} castShadow>
                <sphereGeometry args={[0.038 - i * 0.002, 10, 10]} />
                <meshStandardMaterial color={GOLD_SNAKE} metalness={0.9} roughness={0.2} />
             </mesh>
          ))}
          
          {/* Head Base */}
          <mesh position={[0, 0.24, 0.08]} rotation={[-0.1, 0, 0]} scale={[1.1, 0.65, 1.3]} castShadow>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshStandardMaterial color={GOLD_SNAKE} metalness={0.9} roughness={0.2} />
          </mesh>
          
          {/* Snout */}
          <mesh position={[0, 0.22, 0.14]} scale={[0.8, 0.4, 0.9]} castShadow>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshStandardMaterial color={GOLD_SNAKE} metalness={0.9} roughness={0.2} />
          </mesh>

          {/* Forked Tongue */}
          <group position={[0, 0.21, 0.17]}>
            <mesh position={[-0.012, 0, 0.02]} rotation={[0, -0.25, 0]}>
               <boxGeometry args={[0.004, 0.002, 0.04]} />
               <meshBasicMaterial color="#e74c3c" />
            </mesh>
            <mesh position={[0.012, 0, 0.02]} rotation={[0, 0.25, 0]}>
               <boxGeometry args={[0.004, 0.002, 0.04]} />
               <meshBasicMaterial color="#e74c3c" />
            </mesh>
          </group>

          {/* Glowing Amber Eyes */}
          {[-0.03, 0.03].map((x, i) => (
            <mesh key={`s-eye-${i}`} position={[x, 0.26, 0.1]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#ff9f1a" />
            </mesh>
          ))}
        </group>

        {/* Golden Stardust */}
        <Sparkles position={[0, 0.4, 0]} count={18} scale={[1.2, 1.2, 1.2]} size={2.0} speed={0.4} color="#f1c40f" opacity={0.8} />
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ZONE 5: THE DESERT WELL & OASIS
// ═══════════════════════════════════════════════════════════════════════════
function DesertWellZone() {
  const bucketRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (bucketRef.current) {
      bucketRef.current.position.y = 0.55 + Math.sin(t * 1.5) * 0.015;
    }
    if (waterRef.current) {
      waterRef.current.scale.setScalar(1.0 + Math.sin(t * 2.0) * 0.02);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* ─── Oasis Water Spring Pool (Organic Shape) ─── */}
      <group position={[0.4, 0.02, 0.5]}>
        <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.2, 24]} />
          <meshPhysicalMaterial color={OASIS_WATER} roughness={0.1} metalness={0.2} transparent opacity={0.85} />
        </mesh>
        <mesh position={[0.7, 0, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.8, 16]} />
          <meshPhysicalMaterial color={OASIS_WATER} roughness={0.1} metalness={0.2} transparent opacity={0.85} />
        </mesh>
        <mesh position={[-0.5, 0, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.65, 16]} />
          <meshPhysicalMaterial color={OASIS_WATER} roughness={0.1} metalness={0.2} transparent opacity={0.85} />
        </mesh>

        {/* Oasis Rocks around the pool */}
        {[
          { a: 0, r: 1.25, s: 0.2 }, { a: 0.8, r: 1.15, s: 0.15 }, { a: 1.5, r: 1.3, s: 0.25 },
          { a: -0.5, r: 1.2, s: 0.18 }, { a: -1.2, r: 1.0, s: 0.22 }, { a: -2.0, r: 1.1, s: 0.12 },
          { a: 2.2, r: 1.35, s: 0.3 }, { a: 2.8, r: 1.2, s: 0.15 }
        ].map((rock, i) => (
          <mesh key={`o-rock-${i}`} position={[Math.cos(rock.a) * rock.r, 0.05, Math.sin(rock.a) * rock.r]} rotation={[Math.random(), Math.random(), 0]} castShadow>
            <dodecahedronGeometry args={[rock.s, 0]} />
            <meshStandardMaterial color="#95a5a6" roughness={0.9} />
          </mesh>
        ))}

        {/* Oasis Grass / Reeds at the edge */}
        {[0.4, 1.2, -0.8].map((angle, gi) => (
          <group key={`grass-${gi}`} position={[Math.cos(angle) * 1.1, 0, Math.sin(angle) * 1.1]} rotation={[0, Math.random() * Math.PI, 0]}>
            {Array.from({ length: 5 }).map((_, i) => (
              <mesh key={`reed-${i}`} position={[(Math.random() - 0.5) * 0.2, 0.25, (Math.random() - 0.5) * 0.2]} rotation={[0, 0, (Math.random() - 0.5) * 0.2]} castShadow>
                <cylinderGeometry args={[0.015, 0.02, 0.5 + Math.random() * 0.3, 4]} />
                <meshStandardMaterial color="#2ecc71" roughness={0.8} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ─── Traditional Sahara Stone Well (Upgraded) ─── */}
      <group position={[-0.4, 0, -0.2]}>
        {/* Stone Well Base (Constructed from individual bricks) */}
        <group position={[0, 0, 0]}>
          {Array.from({ length: 3 }).map((_, layer) => (
            <group key={`layer-${layer}`} position={[0, 0.15 + layer * 0.26, 0]} rotation={[0, layer * 0.25, 0]}>
              {Array.from({ length: 8 }).map((_, i) => {
                const angle = (i / 8) * Math.PI * 2;
                return (
                  <mesh key={`brick-${i}`} position={[Math.cos(angle) * 0.55, 0, Math.sin(angle) * 0.55]} rotation={[0, -angle, 0]} castShadow>
                    <boxGeometry args={[0.46, 0.25, 0.22]} />
                    <meshStandardMaterial color={i % 2 === 0 ? WELL_STONE : '#7f8c8d'} roughness={0.9} />
                  </mesh>
                );
              })}
            </group>
          ))}
        </group>
        
        {/* Well Interior Hole */}
        <mesh position={[0, 0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.5, 16]} />
          <meshBasicMaterial color="#0a1a3a" />
        </mesh>

        {/* Wooden A-Frame Pulley Support Posts */}
        {[-0.6, 0.6].map((x, i) => (
          <mesh key={`w-post-${i}`} position={[x, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 1.8, 8]} />
            <meshStandardMaterial color={PALM_WOOD} roughness={0.85} />
          </mesh>
        ))}

        {/* Roof Crossbeams */}
        <mesh position={[0, 1.95, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 1.4, 8]} />
          <meshStandardMaterial color={PALM_WOOD} roughness={0.8} />
        </mesh>

        {/* Wooden Roof Panels */}
        <group position={[0, 2.1, 0]}>
          <mesh position={[-0.35, 0, 0]} rotation={[0, 0, 0.5]} castShadow>
            <boxGeometry args={[0.85, 0.06, 1.1]} />
            <meshStandardMaterial color="#6d4c41" roughness={0.9} />
          </mesh>
          <mesh position={[0.35, 0, 0]} rotation={[0, 0, -0.5]} castShadow>
            <boxGeometry args={[0.85, 0.06, 1.1]} />
            <meshStandardMaterial color="#6d4c41" roughness={0.9} />
          </mesh>
          {/* Roof Ridge Beam */}
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.2, 6]} />
            <meshStandardMaterial color="#4e342e" roughness={0.9} />
          </mesh>
        </group>

        {/* Cast Iron Pulley Wheel & Axle */}
        <group position={[0, 1.7, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 1.3, 8]} />
            <meshStandardMaterial color="#34495e" metalness={0.6} />
          </mesh>
          <mesh castShadow>
            <torusGeometry args={[0.12, 0.025, 8, 16]} />
            <meshStandardMaterial color="#2f3542" metalness={0.8} />
          </mesh>
          {/* Crank Handle */}
          <group position={[0.65, 0, 0]}>
            <mesh position={[0.05, 0.1, 0]} castShadow>
              <boxGeometry args={[0.03, 0.25, 0.03]} />
              <meshStandardMaterial color="#2c3e50" metalness={0.7} />
            </mesh>
            <mesh position={[0.12, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 0.15, 8]} />
              <meshStandardMaterial color="#795548" roughness={0.8} />
            </mesh>
          </group>
        </group>

        {/* Hanging Hemp Rope */}
        <mesh position={[0, 1.2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.0, 6]} />
          <meshStandardMaterial color="#d1ccc0" roughness={0.9} />
        </mesh>

        {/* Wooden Bucket with Handle */}
        <group ref={bucketRef} position={[0, 0.55, 0]}>
          {/* Bucket Body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.15, 0.11, 0.28, 12]} />
            <meshStandardMaterial color="#795548" roughness={0.8} />
          </mesh>
          {/* Iron Bands */}
          <mesh position={[0, 0.08, 0]} rotation={[Math.PI/2, 0, 0]}>
            <torusGeometry args={[0.145, 0.015, 6, 12]} />
            <meshStandardMaterial color="#2c3e50" metalness={0.7} />
          </mesh>
          <mesh position={[0, -0.08, 0]} rotation={[Math.PI/2, 0, 0]}>
            <torusGeometry args={[0.125, 0.015, 6, 12]} />
            <meshStandardMaterial color="#2c3e50" metalness={0.7} />
          </mesh>
          {/* Bucket Handle */}
          <mesh position={[0, 0.18, 0]} rotation={[0, 0, 0]}>
            <torusGeometry args={[0.15, 0.015, 6, 12, Math.PI]} />
            <meshStandardMaterial color="#2c3e50" metalness={0.7} />
          </mesh>
          {/* Water inside Bucket */}
          <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.135, 12]} />
            <meshPhysicalMaterial color="#70a1ff" transparent opacity={0.8} roughness={0.1} metalness={0.2} />
          </mesh>
        </group>
      </group>

      {/* ─── Date Palm Trees Grove ─── */}
      {[
        { pos: [3.2, -0.35, -1.8] as [number, number, number], scale: 1.1, rotX: 0.12, rotZ: 0.25 },
        { pos: [4.5, -0.6, 0.5] as [number, number, number], scale: 0.85, rotX: -0.15, rotZ: 0.15 },
        { pos: [2.8, -0.2, 2.5] as [number, number, number], scale: 0.95, rotX: 0.05, rotZ: -0.2 },
      ].map((palm, pi) => (
        <group key={`palm-${pi}`} position={palm.pos} scale={palm.scale}>
          {/* Curved Trunk */}
          <mesh position={[0, 1.3, 0]} rotation={[palm.rotX, 0, palm.rotZ]} castShadow>
            <cylinderGeometry args={[0.16, 0.25, 2.8, 10]} />
            <meshStandardMaterial color={PALM_WOOD} roughness={0.85} />
          </mesh>
          {/* Trunk Rings/Texture */}
          {Array.from({ length: 8 }).map((_, i) => (
            <group key={`ring-${i}`} position={[Math.sin(palm.rotZ) * 1.4 * (i/8), 0.3 + i * 0.3, Math.sin(palm.rotX) * 1.4 * (i/8)]} rotation={[palm.rotX, 0, palm.rotZ]}>
               <mesh rotation={[Math.PI/2, 0, 0]}>
                 <torusGeometry args={[0.2 - i * 0.006, 0.03, 4, 10]} />
                 <meshStandardMaterial color="#5d4037" roughness={0.9} />
               </mesh>
            </group>
          ))}
          {/* Palm Canopy Fronds & Dates */}
          <group position={[Math.sin(palm.rotZ) * 2.8 * 0.5, 2.6, Math.sin(palm.rotX) * 2.8 * 0.5]}>
            {/* Hanging Date Clusters (Hurma) */}
            {[0, 1, 2].map((c) => (
              <group key={`cluster-${c}`} position={[Math.cos(c * 2.1) * 0.15, -0.1, Math.sin(c * 2.1) * 0.15]}>
                {[0, 1, 2, 3, 4].map((d) => (
                  <mesh key={`date-${d}`} position={[(Math.random()-0.5)*0.15, -Math.random()*0.25, (Math.random()-0.5)*0.15]} castShadow>
                     <sphereGeometry args={[0.045, 6, 6]} />
                     <meshStandardMaterial color="#d35400" roughness={0.6} />
                  </mesh>
                ))}
              </group>
            ))}
            
            {/* Primary curved fronds */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
              const pang = (idx / 8) * Math.PI * 2;
              return (
                <group
                  key={`frond-${idx}`}
                  position={[Math.cos(pang) * 0.3, 0, Math.sin(pang) * 0.3]}
                  rotation={[0.3 * Math.sin(pang), pang, 0.3 * Math.cos(pang)]}
                >
                  <mesh position={[0.4, 0, 0]} rotation={[0, 0, -0.2]} castShadow>
                    <boxGeometry args={[1.0, 0.04, 1.2]} />
                    <meshStandardMaterial color={PALM_LEAF} roughness={0.7} />
                  </mesh>
                  <mesh position={[1.1, -0.25, 0]} rotation={[0, 0, -0.6]} castShadow>
                    <boxGeometry args={[0.8, 0.03, 1.0]} />
                    <meshStandardMaterial color={PALM_LEAF} roughness={0.7} />
                  </mesh>
                </group>
              );
            })}
            {/* Inner smaller fronds */}
            {[0, 1, 2, 3, 4].map((idx) => {
              const pang = (idx / 5) * Math.PI * 2 + 0.3;
              return (
                <mesh
                  key={`inner-frond-${idx}`}
                  position={[Math.cos(pang) * 0.3, 0.25, Math.sin(pang) * 0.3]}
                  rotation={[0.8 * Math.sin(pang), pang, 0.8 * Math.cos(pang)]}
                  castShadow
                >
                  <boxGeometry args={[0.3, 0.03, 1.1]} />
                  <meshStandardMaterial color="#2ecc71" roughness={0.7} />
                </mesh>
              );
            })}
          </group>
        </group>
      ))}

      {/* Sparkling Water Particles */}
      <Sparkles position={[0, 0.6, 0]} count={25} scale={[2.5, 1.5, 2.5]} size={2.0} speed={0.5} color="#70a1ff" opacity={0.8} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL DESERT SAND DUNES SCATTER
// ═══════════════════════════════════════════════════════════════════════════
function DesertTerrainDetails({ radius }: { radius: number }) {
  // Smooth natural dunes embedded into the sphere
  const dunes = useMemo(() => {
    const list = [];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const lat = -1.2 + (i / count) * 2.4;
      const lon = (i * 1.35) % (Math.PI * 2);
      const transform = getSurfaceTransform(lat, lon, radius);
      list.push({
        position: transform.position,
        orientation: transform.orientation,
        scale: [1.8 + (i % 3) * 0.6, 0.35 + (i % 2) * 0.2, 1.2 + (i % 4) * 0.4] as [number, number, number],
      });
    }
    return list;
  }, [radius]);

  return (
    <group>
      {dunes.map((d, i) => (
        <group key={`dune-${i}`} position={d.position} quaternion={d.orientation}>
          <mesh position={[0, -0.2, 0]} scale={d.scale} castShadow receiveShadow>
            <sphereGeometry args={[0.8, 12, 12]} />
            <meshStandardMaterial color={SAND_DUNE} roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
