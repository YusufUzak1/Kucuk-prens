import { Sparkles } from '@react-three/drei';

/**
 * Sky backdrop with serene blue atmosphere.
 */
export default function SpaceBackground() {
  return (
    <>
      <color attach="background" args={['#4a90e2']} />
      <Sparkles count={45} scale={30} size={2.5} speed={0.3} opacity={0.5} color="#ffffff" />
    </>
  );
}


