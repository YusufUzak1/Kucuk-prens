import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CHARACTER_HEIGHT, MOVE_SPEED, TURN_SPEED, JUMP_SPEED, GRAVITY } from '../constants';
import { getSurfaceNormal, buildSurfaceOrientation, rotateAroundSphere } from '../utils/sphericalMath';
import { resolveCollision, SphereCollider } from '../utils/colliders';
import { useKeyboardControls } from '../hooks/useSphericalMovement';
import CharacterModel from './CharacterModel';
import type { CharacterState } from '../types';

// ─── Smoothing helpers ──────────────────────────────────────────────────────
const ACCEL_RATE = 5.0;  // how fast speed ramps UP   (units/sec²)
const DECEL_RATE = 7.0;  // how fast speed ramps DOWN (units/sec²)
const TURN_SMOOTH = 6.0; // lerp speed for turn input smoothing

interface CharacterProps {
  stateRef: CharacterState;
  colliders: SphereCollider[];
}

export default function Character({ stateRef, colliders }: CharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const input = useKeyboardControls();

  // Read by CharacterModel every frame to drive the idle/walk/run crossfade,
  // without going through React state (see types.ts for the pattern).
  const isMovingRef = useRef(false);
  const isRunningRef = useRef(false);

  // Smooth velocity for gradual start / stop
  const currentMoveSpeed = useRef(0);
  const currentTurnSpeed = useRef(0);

  // Jump physics state.
  const verticalVelocity = useRef(0);
  const jumpOffset = useRef(0);
  const isGrounded = useRef(true);

  // Smooth body lean on turns
  const currentLean = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const { position, forward, planetRadius } = stateRef;
    const normal = getSurfaceNormal(position);

    const { forward: fKey, backward: bKey, left: lKey, right: rKey, jump: jumpKey } = input.current;

    // --- Smooth turning: blend towards target turn speed ---
    let targetTurn = 0;
    if (lKey) targetTurn += TURN_SPEED;
    if (rKey) targetTurn -= TURN_SPEED;
    currentTurnSpeed.current += (targetTurn - currentTurnSpeed.current) * Math.min(1, delta * TURN_SMOOTH);

    const smoothTurn = currentTurnSpeed.current * delta;
    if (Math.abs(smoothTurn) > 0.00001) {
      const turnQuat = new THREE.Quaternion().setFromAxisAngle(normal, smoothTurn);
      forward.applyQuaternion(turnQuat).normalize();
      forward.sub(normal.clone().multiplyScalar(forward.dot(normal))).normalize();
    }

    // --- Smooth movement: gradual acceleration / deceleration ---
    let targetMoveSpeed = 0;
    if (fKey) targetMoveSpeed += MOVE_SPEED;
    if (bKey) targetMoveSpeed -= MOVE_SPEED * 0.6;

    const speedDiff = targetMoveSpeed - currentMoveSpeed.current;
    const rate = Math.abs(targetMoveSpeed) >= Math.abs(currentMoveSpeed.current) ? ACCEL_RATE : DECEL_RATE;
    if (Math.abs(speedDiff) < rate * delta) {
      currentMoveSpeed.current = targetMoveSpeed;
    } else {
      currentMoveSpeed.current += Math.sign(speedDiff) * rate * delta;
    }
    const smoothSpeed = currentMoveSpeed.current;

    const isMoving = Math.abs(smoothSpeed) > 0.05 || Math.abs(currentTurnSpeed.current) > 0.05;
    isMovingRef.current = isMoving;
    isRunningRef.current = fKey && !bKey;

    if (Math.abs(smoothSpeed) > 0.01) {
      // Save pre-move position for collision fallback
      const prevPosition = position.clone();

      const moveDir = forward.clone().normalize();
      if (smoothSpeed < 0) moveDir.negate();

      const angle = (Math.abs(smoothSpeed) * delta) / planetRadius;
      const rotation = rotateAroundSphere(position, normal, moveDir, angle);

      // --- Spherical Collision Detection & Resolution ---
      const resolvedPos = resolveCollision(prevPosition, position, colliders);
      if (!resolvedPos.equals(position)) {
        // Collision happened — use the resolved (pushed-out) position
        position.copy(resolvedPos);
        // Recompute forward to stay consistent with the actual movement
        const actualNormal = getSurfaceNormal(position);
        forward.sub(actualNormal.clone().multiplyScalar(forward.dot(actualNormal))).normalize();
      } else {
        // No collision — apply the same rotation to forward as usual
        forward.applyQuaternion(rotation);
      }
    }

    // --- Smooth body lean on turns (visual only) ---
    // Lean proportional to turn velocity for a natural feel
    const leanAmount = -currentTurnSpeed.current / TURN_SPEED * 0.15;
    currentLean.current += (leanAmount - currentLean.current) * Math.min(1, delta * 5);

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

    // Snap to the exact orbit radius (+ jump offset) every frame
    const newNormal = getSurfaceNormal(position);
    const restRadius = planetRadius + CHARACTER_HEIGHT + jumpOffset.current;
    position.copy(newNormal.clone().multiplyScalar(restRadius));
    stateRef.normal.copy(newNormal);

    // Re-orthogonalize forward against the (possibly updated) normal.
    forward.sub(newNormal.clone().multiplyScalar(forward.dot(newNormal))).normalize();

    // Orient the character: local +Y -> normal, local -Z -> forward.
    const targetQuat = buildSurfaceOrientation(newNormal, forward);
    // Smoother quaternion slerp for more fluid orientation changes
    groupRef.current.quaternion.slerp(targetQuat, Math.min(1, delta * 8));
    groupRef.current.position.copy(position);
  });

  return (
    <group ref={groupRef}>
      <group rotation={[0, 0, 0]}>
        <CharacterModel isMovingRef={isMovingRef} leanRef={currentLean} />
      </group>
    </group>
  );
}
