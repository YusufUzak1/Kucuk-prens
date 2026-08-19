import * as THREE from 'three';

/**
 * Returns the outward-pointing normal at a point on a sphere centered at origin.
 */
export function getSurfaceNormal(position: THREE.Vector3): THREE.Vector3 {
  return position.clone().normalize();
}

/**
 * Given a current up-vector-aligned quaternion target, computes the quaternion
 * that rotates the object's local +Y axis to match `normal`.
 */
export function quaternionForSurfaceAlignment(normal: THREE.Vector3): THREE.Quaternion {
  const up = new THREE.Vector3(0, 1, 0);
  return new THREE.Quaternion().setFromUnitVectors(up, normal);
}

/**
 * Projects a world-space direction vector onto the tangent plane of the sphere
 * at `position`, so movement stays "on the surface" rather than flying off it.
 */
export function projectOntoTangentPlane(
  direction: THREE.Vector3,
  normal: THREE.Vector3
): THREE.Vector3 {
  const d = direction.clone();
  const projected = d.sub(normal.clone().multiplyScalar(d.dot(normal)));
  return projected.normalize();
}

/**
 * Builds a quaternion that orients an object so its local +Y axis matches `normal`
 * (feet-to-surface alignment) and its local -Z axis matches `forward` (facing
 * direction), following three.js's "camera looks down -Z" convention.
 *
 * `forward` is re-orthogonalized against `normal` here as a safety net, so the
 * caller doesn't have to guarantee perfect tangency.
 */
export function buildSurfaceOrientation(
  normal: THREE.Vector3,
  forward: THREE.Vector3
): THREE.Quaternion {
  const up = normal.clone().normalize();

  // backward = -forward, then strip out any component along `up` so the
  // resulting basis is perfectly orthogonal even if `forward` drifted slightly.
  const backward = forward.clone().negate();
  backward.sub(up.clone().multiplyScalar(backward.dot(up))).normalize();

  const right = new THREE.Vector3().crossVectors(up, backward).normalize();
  const recomputedUp = new THREE.Vector3().crossVectors(backward, right);

  const basis = new THREE.Matrix4().makeBasis(right, recomputedUp, backward);
  return new THREE.Quaternion().setFromRotationMatrix(basis);
}

/**
 * Rotates `position` around the planet center so it moves in `moveDir`
 * (a unit tangent vector) by `angle` radians. Returns the rotation quaternion
 * so the caller can apply the same rotation to other vectors (e.g. `forward`)
 * to keep them consistent — a simple parallel-transport approximation.
 *
 * Why `normal × moveDir`: for a point P with position vector = normal,
 * rotating around axis ω produces velocity ω × P. Setting ω = normal × moveDir
 * gives ω × normal = moveDir (since moveDir ⟂ normal), i.e. exactly the
 * direction we want P to move in.
 */
export function rotateAroundSphere(
  position: THREE.Vector3,
  normal: THREE.Vector3,
  moveDir: THREE.Vector3,
  angle: number
): THREE.Quaternion {
  const axis = new THREE.Vector3().crossVectors(normal, moveDir).normalize();
  const rotation = new THREE.Quaternion().setFromAxisAngle(axis, angle);
  position.applyQuaternion(rotation);
  return rotation;
}
