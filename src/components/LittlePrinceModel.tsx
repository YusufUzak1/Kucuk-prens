import { useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface LittlePrinceModelProps {
  isMovingRef: MutableRefObject<boolean>;
  leanRef?: MutableRefObject<number>;
}

// ---------------------------------------------------------------------------
// LAYOUT CONSTANTS - world-space landmarks, feet planted at y = 0.
//
// Rebuilt to match the reference illustration: a CHIBI character - large
// round head (~40% of total height), short chubby limbs, a rounded belly,
// and a single onesie silhouette instead of adult/slender proportions.
// Total standing height (feet to hair tip) lands close to 1.0 unit.
// ---------------------------------------------------------------------------
const ANKLE_Y = 0.09; // top of the boot
const SHIN_DROP = 0.13; // ankle -> knee
const KNEE_Y = ANKLE_Y + SHIN_DROP; // 0.22
const THIGH_DROP = 0.12; // knee -> hip
const HIP_Y = KNEE_Y + THIGH_DROP; // 0.34
const BELLY_Y = HIP_Y + 0.11; // widest point of the onesie
const SHOULDER_Y = HIP_Y + 0.24; // 0.58
const NECK_Y = SHOULDER_Y + 0.045;
const HEAD_Y = NECK_Y + 0.155;
const HEAD_R = 0.155;

const SHOULDER_X = 0.135;
const HIP_X = 0.075;
const UPPER_ARM_DROP = 0.085;
const FOREARM_DROP = 0.075;

// Single lathed silhouette for the whole onesie: rounds smoothly from the
// upper thighs, out through a chubby belly, and back in to the shoulders -
// one continuous mesh so there is no "stacked primitive" seam anywhere on
// the torso.
const torsoProfile: THREE.Vector2[] = [
  new THREE.Vector2(0.0, HIP_Y - 0.07),
  new THREE.Vector2(0.082, HIP_Y - 0.06),
  new THREE.Vector2(0.1, HIP_Y - 0.01),
  new THREE.Vector2(0.118, HIP_Y + 0.04),
  new THREE.Vector2(0.135, BELLY_Y), // belly - the widest point
  new THREE.Vector2(0.125, BELLY_Y + 0.06),
  new THREE.Vector2(0.105, SHOULDER_Y - 0.05),
  new THREE.Vector2(0.085, SHOULDER_Y + 0.01), // shoulder line
  new THREE.Vector2(0.05, SHOULDER_Y + 0.045), // collar base
  new THREE.Vector2(0.0, SHOULDER_Y + 0.06),
];

// Colors, matched against the reference illustration.
const SKIN = '#f6d0aa';
const SKIN_SHADOW = '#e9b98d';
const CHEEK = '#f2988c';

const TUNIC = '#4a9d5c';
const TUNIC_DARK = '#357e46';
const TUNIC_LIGHT = '#5cb571';

const BUTTON = '#d9603f';

const GOLD_1 = '#eeae3c';
const GOLD_2 = '#f5c257';
const GOLD_3 = '#fbdd8c';

const BOOT = '#eeae3c';
const BOOT_SOLE = '#a86e22';

const POTATO = '#8a6438';
const POTATO_DARK = '#6b4b28';

/**
 * A ground-up, chibi-proportioned Little Prince character built to match a
 * reference illustration: big round head, short chubby limbs, a rounded
 * onesie silhouette, curly swept hair, a long wind-blown golden scarf, and
 * a small potato/rock held against the chest.
 *
 * Build priorities for this pass:
 *  - Chibi proportions: head is roughly 40% of total height, torso and
 *    limbs are short and rounded rather than slender/adult.
 *  - A single lathed torso silhouette (no stacked-primitive seams).
 *  - Real hip/knee/shoulder/elbow pivots so the walk cycle bends limbs
 *    instead of swinging rigid rods.
 *  - Simple rounded "mitten" hands (matches the soft, paw-like hands in the
 *    illustration) holding a potato-shaped object against the chest.
 *  - Poofy, curly hair built from overlapping rounded lobes plus a front
 *    cowlick, instead of slicked-back locks.
 *  - A long, thin, animated scarf trailing off to one side in the wind.
 */
  // Simple rounded "mitten" hand - matches the soft, paw-like hands in the
  // reference illustration rather than articulated fingers.
  const Hand = ({ mirror }: { mirror: boolean }) => {
    const s = mirror ? -1 : 1;
    return (
      <group>
        <mesh scale={[0.9, 0.8, 0.75]} castShadow>
          <sphereGeometry args={[0.032, 18, 18]} />
          <meshPhysicalMaterial color={SKIN} roughness={0.45} clearcoat={0.06} />
        </mesh>
        {/* small thumb bump so it still reads as a hand */}
        <mesh position={[0.022 * s, 0.006, 0.014]} scale={[0.55, 0.45, 0.5]} castShadow>
          <sphereGeometry args={[0.024, 14, 14]} />
          <meshPhysicalMaterial color={SKIN} roughness={0.45} clearcoat={0.06} />
        </mesh>
      </group>
    );
  };

  // Arms rest bent inward in a "holding" pose (cradling the potato against
  // the chest) rather than hanging straight down.
  const Arm = ({
    mirror,
    shoulderRef,
    elbowRef,
  }: {
    mirror: boolean;
    shoulderRef: MutableRefObject<THREE.Group | null>;
    elbowRef: MutableRefObject<THREE.Group | null>;
  }) => {
    const s = mirror ? -1 : 1;
    return (
      <group
        ref={shoulderRef}
        position={[SHOULDER_X * s, SHOULDER_Y - 0.03, 0]}
        rotation={[0.15, 0, 0.55 * s]}
      >
        {/* Deltoid cap - rounds the sleeve smoothly into the torso */}
        <mesh castShadow>
          <sphereGeometry args={[0.05, 20, 20]} />
          <meshStandardMaterial color={TUNIC} roughness={0.75} />
        </mesh>
        {/* Upper arm (sleeve) */}
        <mesh position={[0, -UPPER_ARM_DROP / 2, 0]} castShadow>
          <capsuleGeometry args={[0.04, Math.max(0.01, UPPER_ARM_DROP - 0.08), 8, 16]} />
          <meshStandardMaterial color={TUNIC} roughness={0.75} />
        </mesh>
        {/* Elbow - bent inward toward the belly */}
        <group ref={elbowRef} position={[0, -UPPER_ARM_DROP, 0]} rotation={[0.9, -0.5 * s, 0]}>
          {/* Cuff */}
          <mesh castShadow>
            <sphereGeometry args={[0.036, 16, 16]} />
            <meshStandardMaterial color={TUNIC_DARK} roughness={0.8} />
          </mesh>
          {/* Forearm (bare skin, sleeve rolled) */}
          <mesh position={[0, -FOREARM_DROP / 2, 0]} castShadow>
            <capsuleGeometry args={[0.032, Math.max(0.01, FOREARM_DROP - 0.064), 8, 16]} />
            <meshPhysicalMaterial color={SKIN} roughness={0.48} clearcoat={0.05} />
          </mesh>
          <group position={[0, -FOREARM_DROP - 0.005, 0]}>
            <Hand mirror={mirror} />
          </group>
        </group>
      </group>
    );
  };

  const Leg = ({
    mirror,
    hipRef,
    kneeRef,
  }: {
    mirror: boolean;
    hipRef: MutableRefObject<THREE.Group | null>;
    kneeRef: MutableRefObject<THREE.Group | null>;
  }) => {
    const x = mirror ? HIP_X : -HIP_X;
    return (
      <group ref={hipRef} position={[x, HIP_Y, 0]}>
        {/* Thigh (trouser) - short and chubby */}
        <mesh position={[0, -THIGH_DROP / 2, 0]} castShadow>
          <capsuleGeometry args={[0.062, Math.max(0.01, THIGH_DROP - 0.124), 8, 16]} />
          <meshStandardMaterial color={TUNIC} roughness={0.8} />
        </mesh>
        {/* Knee joint */}
        <group ref={kneeRef} position={[0, -THIGH_DROP, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.052, 16, 16]} />
            <meshStandardMaterial color={TUNIC} roughness={0.8} />
          </mesh>
          {/* Shin (trouser continues most of the way to the boot) */}
          <mesh position={[0, -SHIN_DROP / 2, 0]} castShadow>
            <capsuleGeometry args={[0.046, Math.max(0.01, SHIN_DROP - 0.092), 8, 16]} />
            <meshStandardMaterial color={TUNIC} roughness={0.8} />
          </mesh>
          {/* Ankle / boot group */}
          <group position={[0, -SHIN_DROP, 0]}>
            {/* Boot shaft - rounded gumboot */}
            <mesh position={[0, -0.025, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.045, 0.05, 20]} />
              <meshStandardMaterial color={BOOT} roughness={0.55} metalness={0.05} />
            </mesh>
            {/* Rounded toe */}
            <mesh position={[0, -0.055, -0.02]} scale={[1, 0.75, 1.25]} castShadow>
              <sphereGeometry args={[0.048, 18, 18]} />
              <meshStandardMaterial color={BOOT} roughness={0.55} metalness={0.05} />
            </mesh>
            {/* Sole */}
            <mesh position={[0, -0.086, -0.015]} scale={[1, 0.3, 1.2]} receiveShadow>
              <sphereGeometry args={[0.048, 14, 14]} />
              <meshStandardMaterial color={BOOT_SOLE} roughness={0.9} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };
export default function LittlePrinceModel({ isMovingRef, leanRef }: LittlePrinceModelProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const chestGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const hairGroupRef = useRef<THREE.Group>(null);

  // Leg joints
  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);

  // Arm joints - arms rest in a "holding" pose, so animation on these is
  // subtle rather than a full walking swing.
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);

  // Scarf segments for the dynamic flowing-wind simulation
  const scarfSegment1Ref = useRef<THREE.Group>(null);
  const scarfSegment2Ref = useRef<THREE.Group>(null);
  const scarfSegment3Ref = useRef<THREE.Group>(null);
  const scarfSegment4Ref = useRef<THREE.Group>(null);
  const scarfSegment5Ref = useRef<THREE.Group>(null);

  // Animation clocks
  const walkPhase = useRef(0);
  const idlePhase = useRef(0);
  const currentSpeed = useRef(0);

  useFrame((_, delta) => {
    const isMoving = isMovingRef.current;
    const targetSpeed = isMoving ? 1.0 : 0.0;
    // Slower blend for smoother walk/idle transitions
    currentSpeed.current += (targetSpeed - currentSpeed.current) * Math.min(1, delta * 5);
    const speed = currentSpeed.current;

    // Slightly slower walk cycle for a more relaxed gait
    walkPhase.current += delta * 7.5 * (speed > 0.1 ? speed : 0.4);
    idlePhase.current += delta * 2.0;

    const wT = walkPhase.current;
    const iT = idlePhase.current;

    // === LEGS: hip swing + knee flexion ===
    if (leftHipRef.current && rightHipRef.current) {
      const hipSwing = Math.sin(wT) * 0.55 * speed;
      leftHipRef.current.rotation.x = hipSwing;
      rightHipRef.current.rotation.x = -hipSwing;
      leftHipRef.current.position.y = HIP_Y + Math.max(0, Math.sin(wT)) * 0.025 * speed;
      rightHipRef.current.position.y = HIP_Y + Math.max(0, -Math.sin(wT)) * 0.025 * speed;
    }
    if (leftKneeRef.current && rightKneeRef.current) {
      const leftFlex = Math.pow(Math.max(0, Math.cos(wT)), 1.4) * 1.15 * speed;
      const rightFlex = Math.pow(Math.max(0, -Math.cos(wT)), 1.4) * 1.15 * speed;
      leftKneeRef.current.rotation.x = -leftFlex - 0.05 - Math.sin(iT * 1.3) * 0.012 * (1 - speed);
      rightKneeRef.current.rotation.x = -rightFlex - 0.05 - Math.sin(iT * 1.3) * 0.012 * (1 - speed);
    }

    // === ARMS: small holding-pose sway, not a full walking swing (the
    // character is hugging the potato against its chest) ===
    if (leftShoulderRef.current && rightShoulderRef.current) {
      const sway = Math.sin(wT) * 0.06 * speed;
      leftShoulderRef.current.rotation.x = sway + Math.sin(iT) * 0.02;
      rightShoulderRef.current.rotation.x = -sway + Math.sin(iT) * 0.02;
    }
    if (leftElbowRef.current && rightElbowRef.current) {
      const flex = Math.sin(iT * 1.1) * 0.03;
      leftElbowRef.current.rotation.x = flex;
      rightElbowRef.current.rotation.x = flex;
    }

    // === BODY & HIPS BOBBING ===
    if (bodyGroupRef.current) {
      const stepBob = Math.abs(Math.sin(wT)) * 0.026 * speed;
      const breathBob = Math.sin(iT) * 0.01 * (1 - speed);
      bodyGroupRef.current.position.y = stepBob + breathBob;
      bodyGroupRef.current.rotation.y = Math.sin(wT) * 0.06 * speed;
    }

    // === CHEST BREATHING & TWIST ===
    if (chestGroupRef.current) {
      chestGroupRef.current.rotation.y = -Math.sin(wT) * 0.045 * speed;
      chestGroupRef.current.rotation.x = Math.sin(iT * 1.5) * 0.015 * (1 - speed) + speed * 0.03;
    }

    // === HEAD BOB & TILT ===
    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = Math.sin(wT * 0.5) * 0.05 * speed + Math.sin(iT * 0.5) * 0.04;
      headGroupRef.current.rotation.z = Math.sin(wT) * 0.02 * speed;
      headGroupRef.current.rotation.x = Math.sin(iT) * 0.02 * (1 - speed) - speed * 0.02;
    }

    // === HAIR SWAY ===
    if (hairGroupRef.current) {
      hairGroupRef.current.rotation.x = Math.sin(wT * 2) * 0.035 * speed + Math.sin(iT * 1.8) * 0.015;
    }

    // === DYNAMIC FLOWING SCARF ===
    const windT = performance.now() * 0.005;
    const waveFreq = 2.6 + speed * 3.2;
    const waveAmp = 0.16 + speed * 0.22;

    if (scarfSegment1Ref.current) {
      scarfSegment1Ref.current.rotation.x = 0.1 + speed * 0.2 + Math.sin(windT * waveFreq) * waveAmp * 0.4;
      scarfSegment1Ref.current.rotation.y = 0.55 + Math.cos(windT * waveFreq * 0.7) * 0.12;
    }
    if (scarfSegment2Ref.current) {
      scarfSegment2Ref.current.rotation.x = 0.08 + speed * 0.15 + Math.sin(windT * waveFreq - 0.7) * waveAmp * 0.8;
      scarfSegment2Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 0.5) * 0.18;
    }
    if (scarfSegment3Ref.current) {
      scarfSegment3Ref.current.rotation.x = 0.06 + speed * 0.12 + Math.sin(windT * waveFreq - 1.4) * waveAmp * 1.0;
      scarfSegment3Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 1.0) * 0.22;
    }
    if (scarfSegment4Ref.current) {
      scarfSegment4Ref.current.rotation.x = speed * 0.1 + Math.sin(windT * waveFreq - 2.1) * waveAmp * 1.2;
      scarfSegment4Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 1.5) * 0.26;
    }
    if (scarfSegment5Ref.current) {
      scarfSegment5Ref.current.rotation.x = speed * 0.08 + Math.sin(windT * waveFreq - 2.8) * waveAmp * 1.4;
      scarfSegment5Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 2.0) * 0.3;
    }

    // === LEAN TILT (TURNING) ===
    if (rootGroupRef.current && leanRef) {
      rootGroupRef.current.rotation.z = leanRef.current;
    }
  });


  return (
    <group ref={rootGroupRef} scale={1.0}>
      <group ref={bodyGroupRef}>
        {/* LEGS */}
        <Leg mirror={false} hipRef={leftHipRef} kneeRef={leftKneeRef} />
        <Leg mirror={true} hipRef={rightHipRef} kneeRef={rightKneeRef} />

        {/* ========================================================= */}
        {/* TORSO - single lathed onesie silhouette, hip to shoulder    */}
        {/* ========================================================= */}
        <group ref={chestGroupRef}>
          <mesh castShadow>
            <latheGeometry args={[torsoProfile, 32]} />
            <meshStandardMaterial color={TUNIC} roughness={0.8} />
          </mesh>

          {/* Buttons down the front, centered on the belly */}
          {[0.1, 0.03, -0.04].map((yOff, i) => (
            <mesh key={`btn-${i}`} position={[0, BELLY_Y + yOff, -0.132 + i * 0.006]} castShadow>
              <sphereGeometry args={[0.011, 12, 12]} />
              <meshStandardMaterial color={BUTTON} roughness={0.5} />
            </mesh>
          ))}

          {/* ARMS */}
          <Arm mirror={false} shoulderRef={leftShoulderRef} elbowRef={leftElbowRef} />
          <Arm mirror={true} shoulderRef={rightShoulderRef} elbowRef={rightElbowRef} />

          {/* Potato / small asteroid rock, cradled against the belly by
              both hands. Parented here (not to a hand) so it stays put
              regardless of the subtle arm animation. */}
          <mesh position={[0, BELLY_Y + 0.03, -0.15]} rotation={[0.3, 0.5, 0.1]} scale={[1, 0.8, 0.85]} castShadow>
            <dodecahedronGeometry args={[0.052, 0]} />
            <meshStandardMaterial color={POTATO} roughness={0.95} />
          </mesh>
          <mesh position={[0.015, BELLY_Y + 0.015, -0.165]} scale={[0.5, 0.4, 0.4]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color={POTATO_DARK} roughness={1} />
          </mesh>

          {/* ======================================================= */}
          {/* NECK & GREEN RIBBED COLLAR                              */}
          {/* ======================================================= */}
          <mesh position={[0, SHOULDER_Y + 0.02, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.015, 8, 16]} />
            <meshPhysicalMaterial color={SKIN} roughness={0.45} clearcoat={0.05} />
          </mesh>
          <mesh position={[0, NECK_Y - 0.01, 0]} castShadow>
            <torusGeometry args={[0.058, 0.024, 14, 28]} />
            <meshStandardMaterial color={TUNIC_LIGHT} roughness={0.7} />
          </mesh>

          {/* ======================================================= */}
          {/* FLOWING GOLD SCARF (trails off to one side in the wind)  */}
          {/* ======================================================= */}
          <group position={[0.03, NECK_Y, 0.02]}>
            <group ref={scarfSegment1Ref}>
              <mesh position={[0.05, 0, 0.02]} rotation={[0, 0.3, 0]} castShadow>
                <boxGeometry args={[0.1, 0.014, 0.05]} />
                <meshStandardMaterial color={GOLD_1} roughness={0.5} side={THREE.DoubleSide} />
              </mesh>
              <group ref={scarfSegment2Ref} position={[0.1, 0, 0.02]}>
                <mesh position={[0.09, 0, 0]} rotation={[0, -0.05, 0]} castShadow>
                  <boxGeometry args={[0.13, 0.013, 0.045]} />
                  <meshStandardMaterial color={GOLD_2} roughness={0.5} side={THREE.DoubleSide} />
                </mesh>
                <group ref={scarfSegment3Ref} position={[0.16, 0, 0]}>
                  <mesh position={[0.1, 0, -0.005]} rotation={[0, 0.08, 0]} castShadow>
                    <boxGeometry args={[0.15, 0.012, 0.04]} />
                    <meshStandardMaterial color={GOLD_1} roughness={0.5} side={THREE.DoubleSide} />
                  </mesh>
                  <group ref={scarfSegment4Ref} position={[0.19, 0, -0.005]}>
                    <mesh position={[0.1, 0, -0.01]} castShadow>
                      <boxGeometry args={[0.15, 0.011, 0.036]} />
                      <meshStandardMaterial color={GOLD_2} roughness={0.5} side={THREE.DoubleSide} />
                    </mesh>
                    <group ref={scarfSegment5Ref} position={[0.19, 0, -0.01]}>
                      <mesh position={[0.08, 0.01, -0.02]} rotation={[0, 0.15, 0.08]} castShadow>
                        <boxGeometry args={[0.11, 0.009, 0.03]} />
                        <meshStandardMaterial color={GOLD_3} roughness={0.5} side={THREE.DoubleSide} />
                      </mesh>
                      <mesh position={[0.08, -0.008, 0.015]} rotation={[0, -0.15, -0.05]} castShadow>
                        <boxGeometry args={[0.09, 0.008, 0.028]} />
                        <meshStandardMaterial color={GOLD_1} roughness={0.5} side={THREE.DoubleSide} />
                      </mesh>
                    </group>
                  </group>
                </group>
              </group>
            </group>
          </group>

          {/* ======================================================= */}
          {/* HEAD & FACE                                             */}
          {/* ======================================================= */}
          <group ref={headGroupRef} position={[0, HEAD_Y, 0]}>
            {/* Skull - big and round, chibi proportions */}
            <mesh scale={[0.95, 1.0, 0.92]} castShadow>
              <sphereGeometry args={[HEAD_R, 32, 32]} />
              <meshPhysicalMaterial color={SKIN} roughness={0.4} clearcoat={0.06} />
            </mesh>
            {/* Soft jaw taper */}
            <mesh position={[0, -0.095, -0.015]} scale={[0.72, 0.5, 0.65]} castShadow>
              <sphereGeometry args={[0.115, 24, 24]} />
              <meshPhysicalMaterial color={SKIN} roughness={0.4} clearcoat={0.06} />
            </mesh>

            {/* Rosy cheeks */}
            <mesh position={[-0.082, -0.02, -0.11]} rotation={[-0.1, -0.35, 0]}>
              <circleGeometry args={[0.026, 20]} />
              <meshStandardMaterial color={CHEEK} transparent opacity={0.5} />
            </mesh>
            <mesh position={[0.082, -0.02, -0.11]} rotation={[-0.1, 0.35, 0]}>
              <circleGeometry args={[0.026, 20]} />
              <meshStandardMaterial color={CHEEK} transparent opacity={0.5} />
            </mesh>

            {/* Eyebrows */}
            <mesh position={[-0.05, 0.058, -0.122]} rotation={[0.1, -0.2, 1.5]} castShadow>
              <capsuleGeometry args={[0.003, 0.024, 4, 8]} />
              <meshStandardMaterial color="#6b4423" roughness={0.7} />
            </mesh>
            <mesh position={[0.05, 0.058, -0.122]} rotation={[0.1, 0.2, 1.6]} castShadow>
              <capsuleGeometry args={[0.003, 0.024, 4, 8]} />
              <meshStandardMaterial color="#6b4423" roughness={0.7} />
            </mesh>

            {/* Big simple happy eyes */}
            <group position={[-0.048, 0.02, -0.125]} rotation={[-0.05, -0.12, 0]}>
              <mesh scale={[1, 1.15, 0.4]}>
                <sphereGeometry args={[0.018, 16, 16]} />
                <meshPhysicalMaterial color="#2b1810" roughness={0.1} clearcoat={1.0} />
              </mesh>
              <mesh position={[-0.004, 0.006, -0.008]}>
                <sphereGeometry args={[0.0055, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>
            <group position={[0.048, 0.02, -0.125]} rotation={[-0.05, 0.12, 0]}>
              <mesh scale={[1, 1.15, 0.4]}>
                <sphereGeometry args={[0.018, 16, 16]} />
                <meshPhysicalMaterial color="#2b1810" roughness={0.1} clearcoat={1.0} />
              </mesh>
              <mesh position={[-0.004, 0.006, -0.008]}>
                <sphereGeometry args={[0.0055, 10, 10]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
            </group>

            {/* Small button nose */}
            <mesh position={[0, -0.005, -0.135]} scale={[1, 0.8, 1]}>
              <sphereGeometry args={[0.012, 14, 14]} />
              <meshPhysicalMaterial color={SKIN_SHADOW} roughness={0.4} clearcoat={0.05} />
            </mesh>

            {/* Warm smile */}
            <mesh position={[0, -0.05, -0.124]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.02, 0.003, 10, 14, Math.PI * 0.85]} />
              <meshStandardMaterial color="#8a4436" roughness={0.5} />
            </mesh>

            {/* Ears */}
            <mesh position={[-0.128, -0.005, 0.005]} rotation={[0, -0.3, -0.2]} scale={[0.35, 0.7, 0.5]}>
              <sphereGeometry args={[0.038, 16, 16]} />
              <meshPhysicalMaterial color={SKIN} roughness={0.4} clearcoat={0.05} />
            </mesh>
            <mesh position={[0.128, -0.005, 0.005]} rotation={[0, 0.3, 0.2]} scale={[0.35, 0.7, 0.5]}>
              <sphereGeometry args={[0.038, 16, 16]} />
              <meshPhysicalMaterial color={SKIN} roughness={0.4} clearcoat={0.05} />
            </mesh>

            {/* ===================================================== */}
            {/* HAIR - poofy curls built from overlapping rounded      */}
            {/* lobes, plus a front cowlick, matching the illustration */}
            {/* rather than slicked-back locks.                        */}
            {/* ===================================================== */}
            <group ref={hairGroupRef} position={[0, 0.03, 0]}>
              {/* Base cap, hugging the skull */}
              <mesh position={[0, 0.03, 0.01]} scale={[0.98, 0.82, 0.95]} castShadow>
                <sphereGeometry args={[HEAD_R * 0.98, 28, 28]} />
                <meshStandardMaterial color={GOLD_1} roughness={0.55} />
              </mesh>

              {/* Overlapping curl lobes across the top and sides */}
              {[
                { pos: [-0.09, 0.09, 0.02], r: 0.052, col: GOLD_2 },
                { pos: [0.09, 0.09, 0.02], r: 0.052, col: GOLD_2 },
                { pos: [-0.055, 0.135, -0.02], r: 0.05, col: GOLD_3 },
                { pos: [0.055, 0.135, -0.02], r: 0.05, col: GOLD_3 },
                { pos: [0, 0.145, 0.03], r: 0.052, col: GOLD_2 },
                { pos: [-0.09, 0.02, -0.08], r: 0.045, col: GOLD_1 },
                { pos: [0.09, 0.02, -0.08], r: 0.045, col: GOLD_1 },
                { pos: [0, 0.11, 0.09], r: 0.048, col: GOLD_2 },
                { pos: [-0.05, 0.02, 0.1], r: 0.04, col: GOLD_1 },
                { pos: [0.05, 0.02, 0.1], r: 0.04, col: GOLD_1 },
              ].map((lobe, i) => (
                <mesh key={`curl-${i}`} position={lobe.pos as [number, number, number]} castShadow>
                  <sphereGeometry args={[lobe.r, 18, 18]} />
                  <meshStandardMaterial color={lobe.col} roughness={0.55} />
                </mesh>
              ))}

              {/* Signature front cowlick */}
              <mesh position={[-0.01, 0.16, -0.05]} rotation={[0.4, -0.2, 0.35]} scale={[1, 1.2, 0.85]} castShadow>
                <coneGeometry args={[0.028, 0.075, 14]} />
                <meshStandardMaterial color={GOLD_3} roughness={0.55} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
