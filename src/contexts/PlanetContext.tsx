import { createContext, useContext, useState, ReactNode } from 'react';
import * as THREE from 'three';

interface PlanetConfig {
  radius: number;
  rotationSpeed: number;
  surfaceColor?: string;
}

export interface DialogueLine {
  speaker: string;
  text: string;
  speakerColor?: string;
}

export interface NPCConfig {
  position: THREE.Vector3;
  dialogue: DialogueLine[];
  interactionDistance: number;
}

interface PlanetContextType {
  config: PlanetConfig;
  setConfig: (config: PlanetConfig) => void;
  planetIndex: number;
  setPlanetIndex: (index: number) => void;
  npcConfig: NPCConfig | null;
  setNpcConfig: (config: NPCConfig | null) => void;
}

const defaultContext: PlanetContextType = {
  config: { radius: 9, rotationSpeed: 0 },
  setConfig: () => {},
  planetIndex: 0,
  setPlanetIndex: () => {},
  npcConfig: null,
  setNpcConfig: () => {},
};

export const PlanetContext = createContext<PlanetContextType>(defaultContext);

export function PlanetProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<PlanetConfig>({ radius: 9, rotationSpeed: 0 });
  const [planetIndex, setPlanetIndex] = useState(0);
  const [npcConfig, setNpcConfig] = useState<NPCConfig | null>(null);

  return (
    <PlanetContext.Provider value={{ config, setConfig, planetIndex, setPlanetIndex, npcConfig, setNpcConfig }}>
      {children}
    </PlanetContext.Provider>
  );
}

export function usePlanet() {
  return useContext(PlanetContext);
}
