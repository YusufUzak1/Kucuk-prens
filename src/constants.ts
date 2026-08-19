export const PLANET_RADIUS = 9;
export const CHARACTER_HEIGHT = 0.0; // character feet touch the surface directly
export const MOVE_SPEED = 3.8; // radians-equivalent speed, tuned for larger planet
export const TURN_SPEED = 3.2; // radians/sec — how fast A/D rotates the character
export const CAMERA_DISTANCE = 4.2;
export const CAMERA_HEIGHT = 1.8;

// Jump / spherical gravity
export const JUMP_SPEED = 5.5; // initial outward (radial) velocity on jump, units/sec
export const GRAVITY = 12.0; // deceleration pulling the character back toward the surface

// Toon outline (inverted-hull technique)
export const OUTLINE_COLOR = '#1a2e22';
export const PLANET_OUTLINE_SCALE = 1.004;
export const CHARACTER_OUTLINE_SCALE = 1.08;

// Character GLTF model
// Placeholder: Khronos's sample "Fox" model (has Walk/Survey/Run clips).
// Swap this for a real character asset later — everything downstream
// (useToonGLTF, CharacterModel) is written to be asset-agnostic.
export const MODEL_PATH = '/models/Fox.glb';
export const MODEL_SCALE = 0.02; // the Fox sample is authored at a very large scale
export const MODEL_ROTATION_OFFSET = Math.PI; // flip this to 0 if the model walks backward
export const IDLE_CLIP = 'Survey';
export const WALK_CLIP = 'Walk';
export const RUN_CLIP = 'Run';

