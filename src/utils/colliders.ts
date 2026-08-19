import * as THREE from 'three';

/**
 * Spherical collider definition.
 * Each object on the planet surface has a lat/lon position and a collision
 * radius expressed as an angular distance (radians) on the great circle.
 */
export interface SphereCollider {
  /** 3D position on the sphere surface */
  position: THREE.Vector3;
  /** Angular collision radius in radians (great-circle distance) */
  angularRadius: number;
  /** Label for debugging */
  label: string;
}

/**
 * Convert a latitude/longitude pair to a 3D position on the planet sphere.
 */
function latLonToPosition(lat: number, lon: number, planetRadius: number): THREE.Vector3 {
  const r = planetRadius;
  return new THREE.Vector3(
    r * Math.cos(lat) * Math.sin(lon),
    r * Math.sin(lat),
    r * Math.cos(lat) * Math.cos(lon)
  );
}

/**
 * Convert a linear surface radius to an angular radius on the sphere.
 */
function toAngularRadius(linearRadius: number, planetRadius: number): number {
  return linearRadius / planetRadius;
}

/**
 * All collidable objects on the planet.
 * Each entry has { lat, lon, radius (linear surface distance), label }.
 */
const COLLIDER_DEFINITIONS = [
  // Volcanoes (3)
  { lat: 1.15, lon: 0.25, radius: 0.7, label: 'volcano-active-1' },
  { lat: 1.05, lon: 0.65, radius: 0.65, label: 'volcano-active-2' },
  { lat: 1.2, lon: -0.15, radius: 0.6, label: 'volcano-extinct' },

  // Rose (with bell jar and paravan)
  { lat: 1.32, lon: Math.PI, radius: 0.9, label: 'rose' },

  // Baobab sprouts (5)
  { lat: 0.95, lon: -1.2, radius: 0.7, label: 'baobab-1' },
  { lat: -0.2, lon: -2.1, radius: 0.8, label: 'baobab-2' },
  { lat: -0.7, lon: 2.4, radius: 0.65, label: 'baobab-3' },
  { lat: 0.4, lon: -0.6, radius: 0.7, label: 'baobab-4' },
  { lat: -0.85, lon: -0.5, radius: 0.7, label: 'baobab-5' },
];

/**
 * Create a collider list based on the provided planet radius.
 */
export function getColliders(planetRadius: number): SphereCollider[] {
  return COLLIDER_DEFINITIONS.map((def) => ({
    position: latLonToPosition(def.lat, def.lon, planetRadius),
    angularRadius: toAngularRadius(def.radius, planetRadius),
    label: def.label,
  }));
}

/**
 * Compute the angular (great-circle) distance between two points on the sphere.
 * Both positions should be on the sphere surface.
 */
export function angularDistance(a: THREE.Vector3, b: THREE.Vector3): number {
  const aN = a.clone().normalize();
  const bN = b.clone().normalize();
  // Clamp to avoid NaN from floating point imprecision
  const dot = Math.max(-1, Math.min(1, aN.dot(bN)));
  return Math.acos(dot);
}

/**
 * Check if a candidate position collides with any collider.
 * Returns true if the position is BLOCKED (inside a collider).
 */
export function isPositionBlocked(candidatePos: THREE.Vector3, colliders: SphereCollider[]): boolean {
  for (const collider of colliders) {
    const dist = angularDistance(candidatePos, collider.position);
    if (dist < collider.angularRadius) {
      return true;
    }
  }
  return false;
}

/**
 * Try to move from currentPos to candidatePos. If candidatePos is blocked,
 * push the character to the nearest point on the collider boundary (slide).
 * Returns the resolved safe position.
 */
export function resolveCollision(
  currentPos: THREE.Vector3,
  candidatePos: THREE.Vector3,
  colliders: SphereCollider[]
): THREE.Vector3 {
  for (const collider of colliders) {
    const dist = angularDistance(candidatePos, collider.position);
    if (dist < collider.angularRadius) {
      // Push the candidate position out to the collider boundary.
      // Direction: from collider center toward candidate, on the sphere surface.
      const colliderNorm = collider.position.clone().normalize();
      const candidateNorm = candidatePos.clone().normalize();

      // Great-circle direction from collider center to candidate
      let pushDir = candidateNorm.clone().sub(
        colliderNorm.clone().multiplyScalar(candidateNorm.dot(colliderNorm))
      );

      // If pushDir is nearly zero (character is right at the center), use current pos direction
      if (pushDir.lengthSq() < 1e-8) {
        const currentNorm = currentPos.clone().normalize();
        pushDir = currentNorm.clone().sub(
          colliderNorm.clone().multiplyScalar(currentNorm.dot(colliderNorm))
        );
      }

      if (pushDir.lengthSq() < 1e-8) {
        // Absolute degenerate case — just don't move
        return currentPos.clone();
      }

      pushDir.normalize();

      // Rotate collider center position along pushDir by the angular radius
      const axis = new THREE.Vector3().crossVectors(colliderNorm, pushDir).normalize();
      const pushQuat = new THREE.Quaternion().setFromAxisAngle(axis, collider.angularRadius);
      const safeNorm = colliderNorm.clone().applyQuaternion(pushQuat);

      return safeNorm.multiplyScalar(candidatePos.length());
    }
  }
  return candidatePos;
}
