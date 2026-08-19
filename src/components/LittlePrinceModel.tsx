import { useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface LittlePrinceModelProps {
  isMovingRef: MutableRefObject<boolean>;
  leanRef?: MutableRefObject<number>;
}

/**
 * 3D Procedural Little Prince Character Model
 * Accurately designed from Antoine de Saint-Exupéry's iconic illustrations:
 * - Golden curly wind-blown hair with signature front flick
 * - Warm storybook face with rosy cheeks and expressive eyes
 * - Long fluttering golden-yellow scarf trailing behind in the wind (with swallowtail split)
 * - Classic emerald-green tunic with yellow buttons and golden belt
 * - Puffy balloon trousers
 * - Curved honey-yellow boots
 * - Full procedural walk & idle animation system with skeletal hierarchy
 */
export default function LittlePrinceModel({ isMovingRef, leanRef }: LittlePrinceModelProps) {
  const rootGroupRef = useRef<THREE.Group>(null);
  const bodyGroupRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const hairGroupRef = useRef<THREE.Group>(null);
  const chestGroupRef = useRef<THREE.Group>(null);
  
  // Limbs
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);

  // Scarf segments for dynamic fluid wind simulation
  const scarfSegment1Ref = useRef<THREE.Group>(null);
  const scarfSegment2Ref = useRef<THREE.Group>(null);
  const scarfSegment3Ref = useRef<THREE.Group>(null);
  const scarfSegment4Ref = useRef<THREE.Group>(null);
  const scarfSegment5Ref = useRef<THREE.Group>(null);

  // Animation clocks
  const walkPhase = useRef(0);
  const idlePhase = useRef(0);
  const currentSpeed = useRef(0); // for smooth speed blending

  useFrame((_, delta) => {
    const isMoving = isMovingRef.current;
    
    // Smooth transition between idle and walk speeds
    const targetSpeed = isMoving ? 1.0 : 0.0;
    currentSpeed.current += (targetSpeed - currentSpeed.current) * Math.min(1, delta * 8);

    const speed = currentSpeed.current;

    // Advance phases
    walkPhase.current += delta * 9.5 * (speed > 0.1 ? speed : 0.4);
    idlePhase.current += delta * 2.2;

    const wT = walkPhase.current;
    const iT = idlePhase.current;

    // === 1. LEGS (WALK CYCLE) ===
    if (leftLegRef.current && rightLegRef.current) {
      // Natural leg swinging
      const legAngle = Math.sin(wT) * 0.65 * speed;
      leftLegRef.current.rotation.x = legAngle;
      rightLegRef.current.rotation.x = -legAngle;

      // Subtle knee flex when swinging back
      leftLegRef.current.position.y = 0.36 + Math.max(0, Math.sin(wT)) * 0.04 * speed;
      rightLegRef.current.position.y = 0.36 + Math.max(0, -Math.sin(wT)) * 0.04 * speed;
    }

    // === 2. ARMS (OPPOSING SWING) ===
    if (leftArmRef.current && rightArmRef.current) {
      // Opposite to leg swing
      const armAngle = -Math.sin(wT) * 0.55 * speed;
      leftArmRef.current.rotation.x = armAngle + Math.sin(iT) * 0.04;
      rightArmRef.current.rotation.x = -armAngle + Math.sin(iT) * 0.04;

      // Natural outward resting angle
      leftArmRef.current.rotation.z = -0.12 - Math.abs(armAngle) * 0.08 * speed;
      rightArmRef.current.rotation.z = 0.12 + Math.abs(armAngle) * 0.08 * speed;
    }

    // === 3. BODY & HIPS BOBBING ===
    if (bodyGroupRef.current) {
      // Up-down bounce on each step + gentle breathing
      const stepBob = Math.abs(Math.sin(wT)) * 0.04 * speed;
      const breathBob = Math.sin(iT) * 0.015 * (1 - speed);
      bodyGroupRef.current.position.y = stepBob + breathBob;

      // Slight hip sway
      bodyGroupRef.current.rotation.y = Math.sin(wT) * 0.08 * speed;
    }

    // === 4. CHEST BREATHING & TWIST ===
    if (chestGroupRef.current) {
      chestGroupRef.current.rotation.y = -Math.sin(wT) * 0.06 * speed;
      chestGroupRef.current.rotation.x = (Math.sin(iT * 1.5) * 0.02 * (1 - speed)) + (speed * 0.05); // slight lean forward when running
    }

    // === 5. HEAD BOB & TILT ===
    if (headGroupRef.current) {
      headGroupRef.current.rotation.y = Math.sin(wT * 0.5) * 0.06 * speed + Math.sin(iT * 0.5) * 0.04;
      headGroupRef.current.rotation.z = Math.sin(wT) * 0.03 * speed;
      headGroupRef.current.rotation.x = (Math.sin(iT) * 0.02 * (1 - speed)) - (speed * 0.03);
    }

    // === 6. HAIR BOUNCE ===
    if (hairGroupRef.current) {
      hairGroupRef.current.rotation.x = Math.sin(wT * 2) * 0.05 * speed + Math.sin(iT * 1.8) * 0.02;
    }

    // === 7. DYNAMIC FLOWING SCARF (WIND & MOVEMENT PHYSICS) ===
    // As the Little Prince runs, the scarf lifts higher and waves vigorously behind him.
    // In idle, it floats gently on the cosmic breeze.
    const windT = performance.now() * 0.005;
    const waveFreq = 2.8 + speed * 3.5;
    const waveAmp = 0.18 + speed * 0.25;

    // Segment 1 (at neck)
    if (scarfSegment1Ref.current) {
      scarfSegment1Ref.current.rotation.x = 0.35 + speed * 0.45 + Math.sin(windT * waveFreq) * waveAmp * 0.5;
      scarfSegment1Ref.current.rotation.y = Math.cos(windT * waveFreq * 0.7) * 0.15;
    }
    // Segment 2
    if (scarfSegment2Ref.current) {
      scarfSegment2Ref.current.rotation.x = 0.2 + speed * 0.3 + Math.sin(windT * waveFreq - 0.7) * waveAmp;
      scarfSegment2Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 0.5) * 0.2;
    }
    // Segment 3
    if (scarfSegment3Ref.current) {
      scarfSegment3Ref.current.rotation.x = 0.15 + speed * 0.25 + Math.sin(windT * waveFreq - 1.4) * waveAmp * 1.2;
      scarfSegment3Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 1.0) * 0.25;
    }
    // Segment 4
    if (scarfSegment4Ref.current) {
      scarfSegment4Ref.current.rotation.x = 0.1 + speed * 0.2 + Math.sin(windT * waveFreq - 2.1) * waveAmp * 1.4;
      scarfSegment4Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 1.5) * 0.3;
    }
    // Segment 5 (swallowtail tip)
    if (scarfSegment5Ref.current) {
      scarfSegment5Ref.current.rotation.x = speed * 0.15 + Math.sin(windT * waveFreq - 2.8) * waveAmp * 1.6;
      scarfSegment5Ref.current.rotation.y = Math.sin(windT * waveFreq * 0.6 - 2.0) * 0.35;
    }

    // === 8. LEAN TILT (TURNING) ===
    if (rootGroupRef.current && leanRef) {
      rootGroupRef.current.rotation.z = leanRef.current;
    }
  });

  return (
    <group ref={rootGroupRef} scale={1.05}>
      <group ref={bodyGroupRef}>
        
        {/* ========================================================= */}
        {/* 1. LOWER BODY: HIPS & BALLOON PANTS                       */}
        {/* ========================================================= */}
        <mesh position={[0, 0.42, 0]} castShadow>
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshStandardMaterial color="#4caf50" roughness={0.7} />
        </mesh>

        {/* Golden Belt */}
        <mesh position={[0, 0.43, 0]} castShadow>
          <cylinderGeometry args={[0.165, 0.165, 0.04, 16]} />
          <meshStandardMaterial color="#d4a017" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Belt Buckle */}
        <mesh position={[0, 0.43, -0.165]} castShadow>
          <boxGeometry args={[0.06, 0.05, 0.02]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* ========================================================= */}
        {/* 2. LEGS & YELLOW BOOTS                                    */}
        {/* ========================================================= */}
        {/* LEFT LEG */}
        <group ref={leftLegRef} position={[-0.09, 0.36, 0]}>
          {/* Puffy Green Balloon Pant */}
          <mesh position={[0, -0.11, 0]} scale={[1.1, 1.25, 1.1]} castShadow>
            <sphereGeometry args={[0.095, 14, 12]} />
            <meshStandardMaterial color="#4caf50" roughness={0.7} />
          </mesh>
          {/* Pant Cuff */}
          <mesh position={[0, -0.22, 0]} castShadow>
            <torusGeometry args={[0.06, 0.02, 8, 14]} />
            <meshStandardMaterial color="#388e3c" roughness={0.8} />
          </mesh>
          {/* Yellow Boot Upper / Shaft */}
          <mesh position={[0, -0.27, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.05, 0.12, 12]} />
            <meshStandardMaterial color="#fbc02d" roughness={0.5} />
          </mesh>
          {/* Yellow Boot Foot (curved cute toe pointing -Z) */}
          <mesh position={[0, -0.33, -0.04]} rotation={[-0.1, 0, 0]} scale={[1, 0.75, 1.4]} castShadow>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial color="#fbc02d" roughness={0.5} />
          </mesh>
          {/* Boot Sole */}
          <mesh position={[0, -0.365, -0.04]} scale={[1, 0.15, 1.45]} receiveShadow>
            <sphereGeometry args={[0.062, 10, 8]} />
            <meshStandardMaterial color="#795548" roughness={0.9} />
          </mesh>
        </group>

        {/* RIGHT LEG */}
        <group ref={rightLegRef} position={[0.09, 0.36, 0]}>
          {/* Puffy Green Balloon Pant */}
          <mesh position={[0, -0.11, 0]} scale={[1.1, 1.25, 1.1]} castShadow>
            <sphereGeometry args={[0.095, 14, 12]} />
            <meshStandardMaterial color="#4caf50" roughness={0.7} />
          </mesh>
          {/* Pant Cuff */}
          <mesh position={[0, -0.22, 0]} castShadow>
            <torusGeometry args={[0.06, 0.02, 8, 14]} />
            <meshStandardMaterial color="#388e3c" roughness={0.8} />
          </mesh>
          {/* Yellow Boot Upper / Shaft */}
          <mesh position={[0, -0.27, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.05, 0.12, 12]} />
            <meshStandardMaterial color="#fbc02d" roughness={0.5} />
          </mesh>
          {/* Yellow Boot Foot */}
          <mesh position={[0, -0.33, -0.04]} rotation={[-0.1, 0, 0]} scale={[1, 0.75, 1.4]} castShadow>
            <sphereGeometry args={[0.06, 12, 10]} />
            <meshStandardMaterial color="#fbc02d" roughness={0.5} />
          </mesh>
          {/* Boot Sole */}
          <mesh position={[0, -0.365, -0.04]} scale={[1, 0.15, 1.45]} receiveShadow>
            <sphereGeometry args={[0.062, 10, 8]} />
            <meshStandardMaterial color="#795548" roughness={0.9} />
          </mesh>
        </group>

        {/* ========================================================= */}
        {/* 3. UPPER BODY: CHEST & TUNIC                              */}
        {/* ========================================================= */}
        <group ref={chestGroupRef} position={[0, 0.44, 0]}>
          {/* Green Tunic Torso */}
          <mesh position={[0, 0.11, 0]} castShadow>
            <cylinderGeometry args={[0.135, 0.155, 0.22, 16]} />
            <meshStandardMaterial color="#4caf50" roughness={0.7} />
          </mesh>

          {/* Golden Buttons down the front */}
          {[0.16, 0.10, 0.04].map((yPos, i) => (
            <mesh key={`btn-${i}`} position={[0, yPos, -0.15]} castShadow>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshStandardMaterial color="#ffd54f" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}

          {/* ======================================================= */}
          {/* 4. ARMS & HANDS                                         */}
          {/* ======================================================= */}
          {/* LEFT ARM */}
          <group ref={leftArmRef} position={[-0.17, 0.18, 0]}>
            {/* Shoulder Sleeve */}
            <mesh position={[0, -0.04, 0]} castShadow>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -0.10, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.048, 0.12, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Forearm & Sleeve Cuff */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.044, 0.10, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Peach Hand */}
            <mesh position={[0, -0.24, -0.01]} scale={[0.8, 1.1, 0.9]} castShadow>
              <sphereGeometry args={[0.038, 10, 10]} />
              <meshStandardMaterial color="#fedec8" roughness={0.55} />
            </mesh>
          </group>

          {/* RIGHT ARM */}
          <group ref={rightArmRef} position={[0.17, 0.18, 0]}>
            {/* Shoulder Sleeve */}
            <mesh position={[0, -0.04, 0]} castShadow>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Upper Arm */}
            <mesh position={[0, -0.10, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.048, 0.12, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Forearm & Sleeve Cuff */}
            <mesh position={[0, -0.18, 0]} castShadow>
              <cylinderGeometry args={[0.038, 0.044, 0.10, 10]} />
              <meshStandardMaterial color="#4caf50" roughness={0.7} />
            </mesh>
            {/* Peach Hand */}
            <mesh position={[0, -0.24, -0.01]} scale={[0.8, 1.1, 0.9]} castShadow>
              <sphereGeometry args={[0.038, 10, 10]} />
              <meshStandardMaterial color="#fedec8" roughness={0.55} />
            </mesh>
          </group>

          {/* ======================================================= */}
          {/* 5. NECK & WRAPPED SCARF COLLAR                          */}
          {/* ======================================================= */}
          {/* Neck */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.07, 0.06, 12]} />
            <meshStandardMaterial color="#fedec8" roughness={0.55} />
          </mesh>

          {/* Golden Scarf Wrap 1 (Thick Ring around Neck) */}
          <mesh position={[0, 0.22, 0]} castShadow>
            <torusGeometry args={[0.105, 0.045, 12, 20]} />
            <meshStandardMaterial color="#ffd54f" roughness={0.45} />
          </mesh>
          {/* Golden Scarf Wrap 2 (Layered Lower Ring) */}
          <mesh position={[0, 0.18, -0.01]} rotation={[0.15, 0, 0]} castShadow>
            <torusGeometry args={[0.115, 0.038, 12, 20]} />
            <meshStandardMaterial color="#ffca28" roughness={0.45} />
          </mesh>

          {/* ======================================================= */}
          {/* 6. DYNAMIC FLOWING SCARF (WAVING IN THE WIND)           */}
          {/* ======================================================= */}
          {/* Scarf Anchor Pivot at back of neck */}
          <group position={[0.04, 0.20, 0.11]}>
            {/* Segment 1 */}
            <group ref={scarfSegment1Ref}>
              <mesh position={[0, 0, 0.10]} rotation={[0.1, 0, 0]} castShadow>
                <boxGeometry args={[0.16, 0.02, 0.20]} />
                <meshStandardMaterial color="#ffd54f" roughness={0.45} side={THREE.DoubleSide} />
              </mesh>

              {/* Segment 2 */}
              <group ref={scarfSegment2Ref} position={[0, 0, 0.20]}>
                <mesh position={[0.01, 0, 0.11]} rotation={[-0.05, 0.05, 0]} castShadow>
                  <boxGeometry args={[0.18, 0.018, 0.22]} />
                  <meshStandardMaterial color="#ffca28" roughness={0.45} side={THREE.DoubleSide} />
                </mesh>

                {/* Segment 3 */}
                <group ref={scarfSegment3Ref} position={[0.01, 0, 0.22]}>
                  <mesh position={[0.015, 0, 0.12]} rotation={[0.05, 0.08, 0]} castShadow>
                    <boxGeometry args={[0.19, 0.016, 0.24]} />
                    <meshStandardMaterial color="#ffd54f" roughness={0.45} side={THREE.DoubleSide} />
                  </mesh>

                  {/* Segment 4 */}
                  <group ref={scarfSegment4Ref} position={[0.015, 0, 0.24]}>
                    <mesh position={[0.02, 0, 0.12]} castShadow>
                      <boxGeometry args={[0.20, 0.014, 0.24]} />
                      <meshStandardMaterial color="#ffca28" roughness={0.45} side={THREE.DoubleSide} />
                    </mesh>

                    {/* Segment 5: Swallowtail / Forked split end */}
                    <group ref={scarfSegment5Ref} position={[0.02, 0, 0.24]}>
                      {/* Left fork wing */}
                      <mesh position={[-0.06, 0, 0.11]} rotation={[0, 0.25, 0]} castShadow>
                        <boxGeometry args={[0.08, 0.012, 0.22]} />
                        <meshStandardMaterial color="#ffd54f" roughness={0.45} side={THREE.DoubleSide} />
                      </mesh>
                      {/* Right fork wing */}
                      <mesh position={[0.06, 0, 0.11]} rotation={[0, -0.25, 0]} castShadow>
                        <boxGeometry args={[0.08, 0.012, 0.22]} />
                        <meshStandardMaterial color="#ffd54f" roughness={0.45} side={THREE.DoubleSide} />
                      </mesh>
                    </group>
                  </group>
                </group>
              </group>
            </group>
          </group>

          {/* ======================================================= */}
          {/* 7. HEAD & EXPRESSIVE STORYBOOK FACE                     */}
          {/* ======================================================= */}
          <group ref={headGroupRef} position={[0, 0.29, 0]}>
            {/* Cute Head Sphere */}
            <mesh position={[0, 0.13, 0]} scale={[1, 1.08, 0.95]} castShadow>
              <sphereGeometry args={[0.165, 20, 18]} />
              <meshStandardMaterial color="#fedec8" roughness={0.55} />
            </mesh>

            {/* Rosy Cheeks (Cute Blush) */}
            <mesh position={[-0.105, 0.10, -0.135]} rotation={[-0.1, -0.3, 0]}>
              <circleGeometry args={[0.034, 16]} />
              <meshStandardMaterial color="#f88f8f" transparent opacity={0.65} />
            </mesh>
            <mesh position={[0.105, 0.10, -0.135]} rotation={[-0.1, 0.3, 0]}>
              <circleGeometry args={[0.034, 16]} />
              <meshStandardMaterial color="#f88f8f" transparent opacity={0.65} />
            </mesh>

            {/* Expressive Storybook Eyes */}
            {/* Left Eye */}
            <group position={[-0.065, 0.14, -0.152]} rotation={[-0.05, -0.12, 0]}>
              {/* Pupil */}
              <mesh scale={[1, 1.25, 0.4]}>
                <sphereGeometry args={[0.022, 12, 10]} />
                <meshStandardMaterial color="#2b1810" roughness={0.2} />
              </mesh>
              {/* Eye Catchlight / Sparkle */}
              <mesh position={[-0.006, 0.008, -0.012]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color="#ffffff" roughness={0.1} />
              </mesh>
            </group>

            {/* Right Eye */}
            <group position={[0.065, 0.14, -0.152]} rotation={[-0.05, 0.12, 0]}>
              {/* Pupil */}
              <mesh scale={[1, 1.25, 0.4]}>
                <sphereGeometry args={[0.022, 12, 10]} />
                <meshStandardMaterial color="#2b1810" roughness={0.2} />
              </mesh>
              {/* Eye Catchlight / Sparkle */}
              <mesh position={[-0.006, 0.008, -0.012]}>
                <sphereGeometry args={[0.007, 8, 8]} />
                <meshStandardMaterial color="#ffffff" roughness={0.1} />
              </mesh>
            </group>

            {/* Cute Little Button Nose */}
            <mesh position={[0, 0.11, -0.165]} scale={[1, 0.9, 1]}>
              <sphereGeometry args={[0.015, 10, 10]} />
              <meshStandardMaterial color="#f8bfa8" roughness={0.6} />
            </mesh>

            {/* Gentle Smile Curve */}
            <mesh position={[0, 0.065, -0.152]} rotation={[0.2, 0, 0]}>
              <torusGeometry args={[0.024, 0.004, 8, 12, Math.PI * 0.8]} />
              <meshStandardMaterial color="#944738" roughness={0.5} />
            </mesh>

            {/* Cute Ears */}
            <mesh position={[-0.165, 0.13, 0.01]} rotation={[0, -0.3, -0.2]} scale={[0.4, 0.8, 0.6]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#fedec8" roughness={0.55} />
            </mesh>
            <mesh position={[0.165, 0.13, 0.01]} rotation={[0, 0.3, 0.2]} scale={[0.4, 0.8, 0.6]}>
              <sphereGeometry args={[0.045, 10, 10]} />
              <meshStandardMaterial color="#fedec8" roughness={0.55} />
            </mesh>

            {/* ===================================================== */}
            {/* 8. SIGNATURE GOLDEN BLONDE CURLY HAIR                 */}
            {/* ===================================================== */}
            <group ref={hairGroupRef} position={[0, 0.13, 0]}>
              {/* Hair Base Crown */}
              <mesh position={[0, 0.05, 0.02]} scale={[1.1, 1.1, 1.12]} castShadow>
                <sphereGeometry args={[0.162, 18, 16]} />
                <meshStandardMaterial color="#ffd54f" roughness={0.55} />
              </mesh>

              {/* Signature Front Top Swirled Curl / Flip (Iconic Saint-Exupéry hair) */}
              <mesh position={[-0.04, 0.19, -0.09]} rotation={[0.4, -0.3, 0.5]} scale={[1.1, 1.3, 0.9]} castShadow>
                <coneGeometry args={[0.065, 0.16, 10]} />
                <meshStandardMaterial color="#ffe066" roughness={0.5} />
              </mesh>
              <mesh position={[0.03, 0.20, -0.07]} rotation={[0.3, 0.2, -0.4]} scale={[1.0, 1.2, 0.9]} castShadow>
                <coneGeometry args={[0.06, 0.15, 10]} />
                <meshStandardMaterial color="#ffd54f" roughness={0.5} />
              </mesh>

              {/* Bangs / Forehead Curly Tufts */}
              {[
                { pos: [-0.09, 0.14, -0.12], rot: [0.3, -0.4, 0.3], sz: 0.065, col: '#ffca28' },
                { pos: [-0.03, 0.16, -0.14], rot: [0.2, -0.1, 0.1], sz: 0.070, col: '#ffd54f' },
                { pos: [0.05, 0.15, -0.13], rot: [0.25, 0.2, -0.2], sz: 0.068, col: '#ffe066' },
                { pos: [0.10, 0.13, -0.11], rot: [0.3, 0.5, -0.4], sz: 0.062, col: '#ffca28' },
              ].map((tuft, i) => (
                <mesh key={`bang-${i}`} position={tuft.pos as [number, number, number]} rotation={tuft.rot as [number, number, number]} castShadow>
                  <sphereGeometry args={[tuft.sz, 10, 10]} />
                  <meshStandardMaterial color={tuft.col} roughness={0.55} />
                </mesh>
              ))}

              {/* Side Curls (Around Ears) */}
              {[
                // Left side
                { pos: [-0.16, 0.11, -0.06], sz: 0.07, col: '#ffd54f' },
                { pos: [-0.17, 0.06, 0.02], sz: 0.065, col: '#ffca28' },
                { pos: [-0.15, 0.02, 0.08], sz: 0.06, col: '#e5a00d' },
                // Right side
                { pos: [0.16, 0.11, -0.06], sz: 0.07, col: '#ffd54f' },
                { pos: [0.17, 0.06, 0.02], sz: 0.065, col: '#ffca28' },
                { pos: [0.15, 0.02, 0.08], sz: 0.06, col: '#e5a00d' },
              ].map((tuft, i) => (
                <mesh key={`side-${i}`} position={tuft.pos as [number, number, number]} castShadow>
                  <sphereGeometry args={[tuft.sz, 10, 10]} />
                  <meshStandardMaterial color={tuft.col} roughness={0.55} />
                </mesh>
              ))}

              {/* Fluffy Crown & Back Hair Volume */}
              {[
                { pos: [0, 0.18, 0.03], sz: 0.09, col: '#ffe066' },
                { pos: [-0.08, 0.15, 0.08], sz: 0.08, col: '#ffd54f' },
                { pos: [0.08, 0.15, 0.08], sz: 0.08, col: '#ffd54f' },
                { pos: [0, 0.10, 0.13], sz: 0.085, col: '#ffca28' },
                { pos: [-0.07, 0.04, 0.13], sz: 0.075, col: '#e5a00d' },
                { pos: [0.07, 0.04, 0.13], sz: 0.075, col: '#e5a00d' },
              ].map((tuft, i) => (
                <mesh key={`back-${i}`} position={tuft.pos as [number, number, number]} castShadow>
                  <sphereGeometry args={[tuft.sz, 10, 10]} />
                  <meshStandardMaterial color={tuft.col} roughness={0.55} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
