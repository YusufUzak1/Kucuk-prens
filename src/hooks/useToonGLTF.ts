import { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { OUTLINE_COLOR } from '../constants';

// One shared gradient texture reused by every toon-ified GLTF, so we don't
// allocate a new tiny texture per model.
let sharedGradientMap: THREE.DataTexture | null = null;
function getSharedGradientMap(steps = 4): THREE.DataTexture {
  if (sharedGradientMap) return sharedGradientMap;
  const data = new Uint8Array(steps);
  for (let i = 0; i < steps; i++) data[i] = Math.floor((i / (steps - 1)) * 255);
  const texture = new THREE.DataTexture(data, steps, 1, THREE.RedFormat);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  sharedGradientMap = texture;
  return texture;
}

interface ToonGLTFResult {
  scene: THREE.Object3D;
  animations: THREE.AnimationClip[];
}

/**
 * Loads a GLTF/GLB model, converts every mesh's material to MeshToonMaterial
 * (keeping its base color/texture), and adds an inverted-hull outline clone
 * next to each mesh — the same outline technique used on Planet.tsx, but
 * generalized to work with arbitrary (including skinned/animated) scenes.
 *
 * This mutates the cached `gltf.scene` in place rather than deep-cloning it.
 * That's fine for a single character instance (our case), and is guarded
 * with a `userData` flag so it's safe if React re-invokes the memo (e.g.
 * under StrictMode in dev).
 *
 * IMPORTANT if you later add multiple instances of the same animated model
 * (e.g. several NPCs sharing one asset): don't reuse this scene object
 * directly for each — a plain `.clone()` does NOT correctly rebind
 * SkinnedMesh skeletons to new bones. Use `SkeletonUtils.clone()` from
 * `three-stdlib` (already a transitive dependency via drei) per instance.
 */
export function useToonGLTF(path: string, outlineScale = 1.05): ToonGLTFResult {
  const gltf = useGLTF(path);

  const scene = useMemo(() => {
    const root = gltf.scene as THREE.Object3D & { userData: { __toonified?: boolean } };
    if (root.userData.__toonified) return root;

    const gradientMap = getSharedGradientMap();
    const outlinesToAdd: { parent: THREE.Object3D; outline: THREE.Object3D }[] = [];

    root.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !child.parent) return;

      const original = child.material as THREE.MeshStandardMaterial | undefined;
      child.castShadow = true;
      child.receiveShadow = true;
      child.material = new THREE.MeshToonMaterial({
        map: original?.map ?? null,
        color: original?.color ? original.color.clone() : new THREE.Color('#ffffff'),
        gradientMap,
      });

      // Outline clone: shares geometry (and, for SkinnedMesh, the same
      // Skeleton reference) with the original, so it deforms identically
      // during animation without any extra per-frame work.
      const outline = child.clone();
      outline.material = new THREE.MeshBasicMaterial({
        color: OUTLINE_COLOR,
        side: THREE.BackSide,
      });
      outline.scale.multiplyScalar(outlineScale);
      outlinesToAdd.push({ parent: child.parent, outline });
    });

    outlinesToAdd.forEach(({ parent, outline }) => parent.add(outline));
    root.userData.__toonified = true;

    return root;
  }, [gltf.scene, outlineScale]);

  return { scene, animations: gltf.animations };
}
