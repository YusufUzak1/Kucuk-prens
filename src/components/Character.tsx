import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PLANET_RADIUS, CHARACTER_HEIGHT, MOVE_SPEED, JUMP_SPEED, GRAVITY } from '../constants';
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

  // Read by CharacterModel every frame to drive the idle/walk crossfade,
  // without going through React state (see types.ts for the pattern).
  const isMovingRef = useRef(false);

  // Jump physics state.
  const verticalVelocity = useRef(0);
  const jumpOffset = useRef(0);
  const isGrounded = useRef(true);

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const { position, forward } = stateRef;
    const normal = getSurfaceNormal(position);

    // "Right" is tangent to the sphere, perpendicular to forward, matching
    // the basis used in buildSurfaceOrientation (see sphericalMath.ts).
    const right = new THREE.Vector3().crossVectors(forward, normal).normalize();

    // Build the desired movement direction from WASD input, in the tangent plane.
    const moveDir = new THREE.Vector3();
    const { forward: fKey, backward: bKey, left: lKey, right: rKey, jump: jumpKey } = input.current;
    if (fKey) moveDir.add(forward);
    if (bKey) moveDir.sub(forward);
    if (rKey) moveDir.add(right);
    if (lKey) moveDir.sub(right);

    const isMoving = moveDir.lengthSq() > 0.0001;
    isMovingRef.current = isMoving;

    if (isMoving) {
      moveDir.normalize();

      // Angle swept this frame: linear speed / radius = angular speed.
      const angle = (MOVE_SPEED * delta) / PLANET_RADIUS;

      // Rotate position around the planet center, and apply the SAME
      // rotation to `forward` so the character's facing direction stays
      // consistent with the sphere's curvature as it travels.
      const rotation = rotateAroundSphere(position, normal, moveDir, angle);
      forward.applyQuaternion(rotation);
    }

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
    groupRef.current.quaternion.slerp(targetQuat, Math.min(1, delta * 10));
    groupRef.current.position.copy(position);
  });

  return (
    <group ref={groupRef}>
      <CharacterModel isMovingRef={isMovingRef} />
    </group>
  );
}
