import type { MutableRefObject } from 'react';
import LittlePrinceModel from './LittlePrinceModel';

interface CharacterModelProps {
  // Read every frame (not React state) so movement doesn't trigger re-renders.
  isMovingRef: MutableRefObject<boolean>;
  // Smooth lean angle for body tilt on turns.
  leanRef?: MutableRefObject<number>;
}

/**
 * Visual representation of the Little Prince:
 * A stylized 3D toon-shaded character with golden curly hair,
 * flowing yellow scarf waving in the cosmic breeze, emerald green suit,
 * and procedural walking and idle animations.
 */
export default function CharacterModel({ isMovingRef, leanRef }: CharacterModelProps) {
  return <LittlePrinceModel isMovingRef={isMovingRef} leanRef={leanRef} />;
}


