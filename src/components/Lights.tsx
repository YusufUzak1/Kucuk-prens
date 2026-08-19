export default function Lights() {
  return (
    <>
      <ambientLight intensity={0.75} color="#e1f5fe" />
      <directionalLight
        position={[10, 14, 8]}
        intensity={2.2}
        color="#fffbf0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Soft blue sky bounce light from the opposite hemisphere */}
      <directionalLight position={[-8, -6, -6]} intensity={0.5} color="#81d4fa" />
    </>
  );
}
