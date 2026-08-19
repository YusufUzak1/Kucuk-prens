import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMERA_DISTANCE, CAMERA_HEIGHT } from '../constants';
import type { CharacterState } from '../types';

interface CameraRigProps {
  stateRef: CharacterState;
}

export default function CameraRig({ stateRef }: CameraRigProps) {
  const { camera, gl } = useThree();
  
  // Orbit angles (azimuth = horizontal angle around character's up normal, pitch = elevation angle)
  const azimuth = useRef(0);
  const pitch = useRef(0.35); // Initial pitch (~20 degrees)
  const targetAzimuth = useRef(0);
  const targetPitch = useRef(0.35);
  
  // Zoom distance
  const currentDist = useRef(CAMERA_DISTANCE);
  const targetDist = useRef(CAMERA_DISTANCE);
  
  const currentPos = useRef(new THREE.Vector3(0, 4, 12));
  const lookTarget = useRef(new THREE.Vector3());
  
  // Dragging state
  const isDragging = useRef(false);
  const previousPointer = useRef({ x: 0, y: 0 });
  const touchDistance = useRef<number | null>(null);

  useEffect(() => {
    const domElement = gl.domElement;
    domElement.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      previousPointer.current = { x: e.clientX, y: e.clientY };
      domElement.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const deltaX = e.clientX - previousPointer.current.x;
      const deltaY = e.clientY - previousPointer.current.y;
      previousPointer.current = { x: e.clientX, y: e.clientY };

      const sensitivity = 0.005;
      targetAzimuth.current -= deltaX * sensitivity;
      // Clamp pitch between ~3° and ~82° to avoid clipping into planet or flipping over zenith
      targetPitch.current = Math.max(0.05, Math.min(1.42, targetPitch.current + deltaY * sensitivity));
    };

    const onPointerUp = () => {
      isDragging.current = false;
      domElement.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = e.deltaY * 0.003;
      targetDist.current = Math.max(1.8, Math.min(12.0, targetDist.current + zoomFactor));
    };

    // Touch pinch-to-zoom handling
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (touchDistance.current !== null) {
          const delta = touchDistance.current - dist;
          targetDist.current = Math.max(1.8, Math.min(12.0, targetDist.current + delta * 0.015));
        }
        touchDistance.current = dist;
      }
    };

    const onTouchEnd = () => {
      touchDistance.current = null;
    };

    domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElement.addEventListener('wheel', onWheel, { passive: false });
    domElement.addEventListener('touchmove', onTouchMove, { passive: true });
    domElement.addEventListener('touchend', onTouchEnd);

    return () => {
      domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElement.removeEventListener('wheel', onWheel);
      domElement.removeEventListener('touchmove', onTouchMove);
      domElement.removeEventListener('touchend', onTouchEnd);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const { position, forward, normal } = stateRef;

    // Smooth angles and distance
    const angleSmoothing = 1 - Math.pow(0.0001, delta);
    azimuth.current = THREE.MathUtils.lerp(azimuth.current, targetAzimuth.current, angleSmoothing);
    pitch.current = THREE.MathUtils.lerp(pitch.current, targetPitch.current, angleSmoothing);
    currentDist.current = THREE.MathUtils.lerp(currentDist.current, targetDist.current, angleSmoothing);

    // Compute local tangent right vector: right = forward × normal
    const right = new THREE.Vector3().crossVectors(forward, normal).normalize();

    // Direction in local tangent plane relative to character facing
    // At azimuth 0: camera is behind (-forward)
    const cosAz = Math.cos(azimuth.current);
    const sinAz = Math.sin(azimuth.current);
    const tangentDir = forward.clone().multiplyScalar(-cosAz).add(right.clone().multiplyScalar(sinAz)).normalize();

    // Compute 3D offset based on polar/pitch angle and distance
    const cosPitch = Math.cos(pitch.current);
    const sinPitch = Math.sin(pitch.current);

    const horizontalOffset = tangentDir.multiplyScalar(cosPitch * currentDist.current);
    const verticalOffset = normal.clone().multiplyScalar(sinPitch * currentDist.current + CAMERA_HEIGHT * 0.4);

    const desiredPos = position.clone().add(horizontalOffset).add(verticalOffset);
    const desiredLookAt = position.clone().add(normal.clone().multiplyScalar(CAMERA_HEIGHT * 0.5));

    // Smooth movement and tracking
    const posSmoothing = 1 - Math.pow(0.00005, delta);
    currentPos.current.lerp(desiredPos, posSmoothing);
    lookTarget.current.lerp(desiredLookAt, posSmoothing);

    camera.position.copy(currentPos.current);
    camera.up.copy(normal);
    camera.lookAt(lookTarget.current);
  });

  return null;
}
