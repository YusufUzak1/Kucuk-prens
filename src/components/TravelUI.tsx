import { useState } from 'react';
import { usePlanet } from '../contexts/PlanetContext';

const PLANET_NAMES = [
  "Asteroid B-612 (Evim)",
  "Asteroit 325 (Kral)",
  "Asteroit 326 (Kendini Beğenmiş)",
  "Asteroit 327 (Sarhoş)",
  "Asteroit 328 (İş Adamı)",
  "Asteroit 329 (Fenerci)",
  "Asteroit 330 (Coğrafyacı)"
];

const PLANET_CONFIGS = [
  { radius: 9, rotationSpeed: 0 },       // B-612
  { radius: 5, rotationSpeed: 0 },       // 325 (King)
  { radius: 8, rotationSpeed: 0 },       // 326 (Conceited)
  { radius: 8, rotationSpeed: 0 },       // 327 (Drunkard)
  { radius: 10, rotationSpeed: 0 },      // 328 (Businessman)
  { radius: 3.5, rotationSpeed: 10 },    // 329 (Lamplighter) - Spins fast!
  { radius: 20, rotationSpeed: 0 }       // 330 (Geographer)
];

export default function TravelUI() {
  const { planetIndex, setPlanetIndex, setConfig } = usePlanet();
  const [isFading, setIsFading] = useState(false);

  const handleTravel = () => {
    setIsFading(true);
    
    // Simulate a travel time
    setTimeout(() => {
      const nextIndex = (planetIndex + 1) % PLANET_NAMES.length;
      setPlanetIndex(nextIndex);
      setConfig(PLANET_CONFIGS[nextIndex]);
      setIsFading(false);
    }, 1500); // 1.5 seconds fade to black
  };

  return (
    <>
      <div style={{
        position: 'absolute',
        top: 20,
        right: 20,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 12,
        zIndex: 10,
      }}>
        <div style={{
          background: 'rgba(15, 17, 26, 0.8)',
          color: '#fff',
          padding: '8px 16px',
          borderRadius: '12px',
          fontWeight: 'bold',
          letterSpacing: '1px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
        }}>
          🌍 {PLANET_NAMES[planetIndex]}
        </div>

        <button 
          onClick={handleTravel}
          style={{
            background: 'linear-gradient(45deg, #FF6B6B, #FF8E53)',
            color: 'white',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '24px',
            cursor: 'pointer',
            fontWeight: 'bold',
            fontSize: '14px',
            boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)',
            transition: 'transform 0.2s',
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          🕊️ Göçmen Kuşlarla Seyahat Et
        </button>
      </div>

      {/* Fade to black overlay for transitions */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#000',
        pointerEvents: 'none',
        opacity: isFading ? 1 : 0,
        transition: 'opacity 1.5s ease-in-out',
        zIndex: 100, // on top of everything
      }} />
    </>
  );
}
