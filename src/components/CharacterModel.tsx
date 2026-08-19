import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAnimations } from '@react-three/drei';
import * as THREE from 'three';
import { useToonGLTF } from '../hooks/useToonGLTF';
import {
  MODEL_PATH,
  MODEL_SCALE,
  MODEL_ROTATION_OFFSET,
  CHARACTER_OUTLINE_SCALE,
  IDLE_CLIP,
  WALK_CLIP,
} from '../constants';

interface CharacterModelProps {
  // Read every frame (not React state) so movement doesn't trigger re-renders.
  isMovingRef: MutableRefObject<boolean>;
  // Smooth lean angle for body tilt on turns.
  leanRef?: MutableRefObject<number>;
}

/**
 * Visual representation of the character: an animated, toon-shaded GLTF
 * model that crossfades between an idle clip and a walk clip based on
 * whether the character is currently moving. Applies a smooth body lean
 * tilt when the character turns left/right.
 */
export default function CharacterModel({ isMovingRef, leanRef }: CharacterModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useToonGLTF(MODEL_PATH, CHARACTER_OUTLINE_SCALE);
  const { actions } = useAnimations(animations, groupRef);
  const activeClip = useRef<string | null>(null);

  // Kick off the idle animation once actions are ready.
  useEffect(() => {
    const idle = actions[IDLE_CLIP] ?? Object.values(actions)[0];
    idle?.reset().fadeIn(0.3).play();
    activeClip.current = idle?.getClip().name ?? null;
  }, [actions]);

  // Crossfade between idle/walk based on movement state, checked every frame.
  // Also apply smooth body lean tilt from turning.
  useFrame(() => {
    const desired = isMovingRef.current ? WALK_CLIP : IDLE_CLIP;
    if (desired !== activeClip.current && actions[desired]) {
      actions[desired]?.reset().fadeIn(0.25).play();
      if (activeClip.current) actions[activeClip.current]?.fadeOut(0.25);
      activeClip.current = desired;
    }

    // Apply lean tilt (local Z-axis roll relative to the model's orientation)
    if (groupRef.current && leanRef) {
      groupRef.current.rotation.z = leanRef.current;
    }
  });

  return (
    <group ref={groupRef} rotation={[0, MODEL_ROTATION_OFFSET, 0]} scale={MODEL_SCALE}>
      <primitive object={scene} />
    </group>
  );
}

