import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANET_RADIUS, CHARACTER_HEIGHT, MOVE_SPEED, TURN_SPEED, JUMP_SPEED, GRAVITY } from '../constants';
import { getSurfaceNormal, buildSurfaceOrientation, rotateAroundSphere } from '../utils/sphericalMath';
import { useKeyboardControls } from '../hooks/useSphericalMovement';
import CharacterModel from './CharacterModel';
import type { CharacterState } from '../types';

interface CharacterProps {
  stateRef: CharacterState;
}

export default function Character({ stateRef }: CharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const input = useKeyboardControls();

  // Read by CharacterModel every frame to drive the idle/walk/run crossfade,
  // without going through React state (see types.ts for the pattern).
  const isMovingRef = useRef(false);
  const isRunningRef = useRef(false);

  // Jump physics state.
  const verticalVelocity = useRef(0);
  const jumpOffset = useRef(0);
  const isGrounded = useRef(true);

  // Smooth body lean on turns
  const currentLean = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const { position, forward } = stateRef;
    const normal = getSurfaceNormal(position);

    const { forward: fKey, backward: bKey, left: lKey, right: rKey, jump: jumpKey } = input.current;

    // --- Turning: A/D rotate the forward vector in the tangent plane ---
    let turnAmount = 0;
    if (lKey) turnAmount += TURN_SPEED * delta;
    if (rKey) turnAmount -= TURN_SPEED * delta;

    if (Math.abs(turnAmount) > 0.0001) {
      // Rotate forward vector around the surface normal (yaw in tangent plane)
      const turnQuat = new THREE.Quaternion().setFromAxisAngle(normal, turnAmount);
      forward.applyQuaternion(turnQuat).normalize();
      // Re-orthogonalize against normal to prevent drift
      forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
    }

    // --- Movement: W/S move along the (now rotated) forward direction ---
    let moveSpeed = 0;
    if (fKey) moveSpeed += MOVE_SPEED;
    if (bKey) moveSpeed -= MOVE_SPEED * 0.6; // backward is slower

    const isMoving = Math.abs(moveSpeed) > 0.01 || Math.abs(turnAmount) > 0.001;
    isMovingRef.current = isMoving;
    isRunningRef.current = fKey && !bKey;

    if (Math.abs(moveSpeed) > 0.01) {
      const moveDir = forward.clone().normalize();
      if (moveSpeed < 0) moveDir.negate();

      // Angle swept this frame: linear speed / radius = angular speed.
      const angle = (Math.abs(moveSpeed) * delta) / PLANET_RADIUS;

      // Rotate position around the planet center, and apply the SAME
      // rotation to `forward` so the character's facing direction stays
      // consistent with the sphere's curvature as it travels.
      const rotation = rotateAroundSphere(position, normal, moveDir, angle);
      forward.applyQuaternion(rotation);
    }

    // --- Smooth body lean on turns (visual only) ---
    const targetLean = rKey ? -0.15 : lKey ? 0.15 : 0;
    currentLean.current += (targetLean - currentLean.current) * Math.min(1, delta * 8);

    // --- Jump / spherical gravity ---
    if (jumpKey && isGrounded.current) {
      verticalVelocity.current = JUMP_SPEED;
      isGrounded.current = false;
    }
    verticalVelocity.current -= GRAVITY * delta;
    jumpOffset.current += verticalVelocity.current * delta;
    if (jumpOffset.current <= 0) {
      jumpOffset.current = 0;
      verticalVelocity.current = 0;
      isGrounded.current = true;
    }

    // Snap to the exact orbit radius (+ jump offset) every frame — guards
    // against float drift from the rotation step above.
    const newNormal = getSurfaceNormal(position);
    const restRadius = PLANET_RADIUS + CHARACTER_HEIGHT + jumpOffset.current;
    position.copy(newNormal.clone().multiplyScalar(restRadius));
    stateRef.normal.copy(newNormal);

    // Re-orthogonalize forward against the (possibly updated) normal.
    forward.sub(newNormal.clone().multiplyScalar(forward.dot(newNormal))).normalize();

    // Orient the character: local +Y -> normal, local -Z -> forward.
    const targetQuat = buildSurfaceOrientation(newNormal, forward);
    groupRef.current.quaternion.slerp(targetQuat, Math.min(1, delta * 12));
    groupRef.current.position.copy(position);
  });

  return (
    <group ref={groupRef}>
      {/* Inner group for body lean tilt effect on turns */}
      <group rotation={[0, 0, 0]}>
        <CharacterModel isMovingRef={isMovingRef} leanRef={currentLean} />
      </group>
    </group>
  );
}

