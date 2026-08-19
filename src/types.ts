import * as THREE from 'three';

/**
 * Mutable, per-frame character state shared between Character and CameraRig
 * without going through React state (avoids re-renders at 60fps).
 */
export interface CharacterState {
  position: THREE.Vector3; // world-space position on the sphere surface
  forward: THREE.Vector3; // unit tangent vector: the direction the character faces/moves
  normal: THREE.Vector3; // unit vector from planet center to character (the "up")
  planetRadius: number;
}
