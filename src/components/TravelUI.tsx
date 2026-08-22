import { useState } from 'react';
import { usePlanet } from '../contexts/PlanetContext';

const PLANET_NAMES = [
  "Asteroid B-612 (Evim)",
  "Asteroit 325 (Kral)",
  "Asteroit 326 (Kendini Beğenmiş)",
  "Asteroit 327 (Sarhoş)",
  "Asteroit 328 (İş Adamı)",
  "Asteroit 329 (Fenerci)",
  "Asteroit 330 (Coğrafyacı)",
  "Dünya Gezegeni (Son Durak)"
];

const PLANET_CONFIGS = [
  { radius: 9, rotationSpeed: 0, surfaceColor: '#5fa66a' },       // B-612 (Yeşil)
  { radius: 5, rotationSpeed: 0, surfaceColor: '#737a85' },       // 325 (Kral - Gri)
  { radius: 8, rotationSpeed: 0, surfaceColor: '#4a88d6' },       // 326 (Kendini Beğenmiş - Mavi)
  { radius: 8, rotationSpeed: 0, surfaceColor: '#7a5a40' },       // 327 (Sarhoş - Kahverengi)
  { radius: 10, rotationSpeed: 0, surfaceColor: '#4d4d4d' },      // 328 (İş Adamı - Koyu Gri)
  { radius: 3.5, rotationSpeed: 10, surfaceColor: '#b06135' },    // 329 (Fenerci - Turuncu)
  { radius: 20, rotationSpeed: 0, surfaceColor: '#6da387' },      // 330 (Coğrafyacı - Camgöbeği/Açık Yeşil)
  { radius: 24, rotationSpeed: 0, surfaceColor: '#dca462' }       // Dünya (Altın Çöl & Vaha - Son Durak)
];

export default function TravelUI() {
  const { planetIndex, setPlanetIndex, setConfig } = usePlanet();
  const [isFading, setIsFading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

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
        gap: 10,
        zIndex: 10,
      }}>
        {/* Planet name badge */}
        <div style={{
          background: 'rgba(245, 240, 230, 0.12)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          color: 'rgba(255, 255, 255, 0.85)',
          padding: '8px 16px',
          borderRadius: 20,
          fontFamily: "'Cinzel', serif",
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: '0.06em',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.12)',
          userSelect: 'none',
        }}>
          ✦ {PLANET_NAMES[planetIndex]}
        </div>

        {/* Travel button */}
        <button 
          onClick={handleTravel}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          style={{
            background: isHovered
              ? 'rgba(215, 190, 145, 0.3)'
              : 'rgba(215, 190, 145, 0.15)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            color: 'rgba(255, 248, 230, 0.9)',
            border: '1px solid rgba(215, 190, 145, 0.3)',
            padding: '10px 22px',
            borderRadius: 20,
            cursor: 'pointer',
            fontFamily: "'Cinzel', serif",
            fontWeight: 600,
            fontSize: 13,
            letterSpacing: '0.06em',
            boxShadow: isHovered
              ? '0 4px 20px rgba(215, 190, 145, 0.2)'
              : '0 2px 12px rgba(0, 0, 0, 0.1)',
            transform: isHovered ? 'translateY(-1px)' : 'translateY(0)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            userSelect: 'none',
          }}
        >
          ✧ Göçmen Kuşlarla Seyahat Et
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
