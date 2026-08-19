export default function Lights() {
  return (
    <>
      {/* 
        A very soft ambient light so the night side isn't pitch black.
        We can also use hemisphereLight for a nicer gradient from sky to ground.
      */}
      <ambientLight intensity={0.4} color="#b0c4de" />
      
      {/* Soft blue sky bounce light from the opposite hemisphere to fill shadows */}
      <directionalLight position={[-8, -6, -6]} intensity={0.3} color="#81d4fa" />
    </>
  );
}
