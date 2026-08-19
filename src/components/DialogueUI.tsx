import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { usePlanet } from '../contexts/PlanetContext';
import type { CharacterState } from '../types';

interface DialogueUIProps {
  stateRef: CharacterState;
}

const ROSE_LATITUDE = 1.32;
const ROSE_LONGITUDE = Math.PI;

export default function DialogueUI({ stateRef }: DialogueUIProps) {
  const { npcConfig } = usePlanet();
  const [showPrompt, setShowPrompt] = useState(false);
  const [dialogueIndex, setDialogueIndex] = useState(-1);

  useEffect(() => {
    if (!npcConfig) {
      if (showPrompt) setShowPrompt(false);
      if (dialogueIndex !== -1) setDialogueIndex(-1);
      return;
    }

    let animationFrameId: number;

    const checkProximity = () => {
      if (dialogueIndex !== -1) {
        if (showPrompt) setShowPrompt(false);
      } else {
        const dist = stateRef.position.distanceTo(npcConfig.position);
        if (dist < npcConfig.interactionDistance) {
          if (!showPrompt) setShowPrompt(true);
        } else {
          if (showPrompt) setShowPrompt(false);
        }
      }
      animationFrameId = requestAnimationFrame(checkProximity);
    };

    animationFrameId = requestAnimationFrame(checkProximity);
    return () => cancelAnimationFrame(animationFrameId);
  }, [stateRef, showPrompt, dialogueIndex, npcConfig]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') {
        if (dialogueIndex === -1 && showPrompt) {
          // Start dialogue
          setDialogueIndex(0);
        } else if (dialogueIndex !== -1) {
          // Next line or end
          if (npcConfig && dialogueIndex < npcConfig.dialogue.length - 1) {
            setDialogueIndex(dialogueIndex + 1);
          } else {
            setDialogueIndex(-1); // End dialogue
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPrompt, dialogueIndex, npcConfig]);

  if (!showPrompt && dialogueIndex === -1) return null;

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-end',
      alignItems: 'center',
      paddingBottom: '120px', // Above the WASD hints
    }}>
      {/* Interaction Prompt */}
      {showPrompt && dialogueIndex === -1 && (
        <div style={{
          background: 'rgba(255,255,255,0.9)',
          color: '#1a1a2e',
          padding: '8px 16px',
          borderRadius: '8px',
          fontWeight: 'bold',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          animation: 'pulse 2s infinite',
        }}>
          Konuşmak için "E" tuşuna bas
        </div>
      )}

      {/* Dialogue Box */}
      {dialogueIndex !== -1 && npcConfig && (
        <div style={{
          background: 'rgba(15, 17, 26, 0.85)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(255, 255, 255, 0.2)',
          color: '#fff',
          width: '80%',
          maxWidth: '600px',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
        }}>
          <div style={{
            color: npcConfig.dialogue[dialogueIndex].speakerColor || (npcConfig.dialogue[dialogueIndex].speaker === 'Küçük Prens' ? '#4dabf7' : '#ff6b6b'),
            fontWeight: 'bold',
            fontSize: '18px',
            marginBottom: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            {npcConfig.dialogue[dialogueIndex].speaker}
          </div>
          <div style={{ fontSize: '18px', lineHeight: '1.5', fontStyle: 'italic' }}>
            "{npcConfig.dialogue[dialogueIndex].text}"
          </div>
          <div style={{
            textAlign: 'right',
            marginTop: '16px',
            fontSize: '12px',
            opacity: 0.5
          }}>
            İlerlemek için "E" tuşuna bas
          </div>
        </div>
      )}
    </div>
  );
}
