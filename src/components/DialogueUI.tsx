import { useEffect, useState, useRef } from 'react';
import { usePlanet } from '../contexts/PlanetContext';
import type { CharacterState } from '../types';
import type { NPCConfig } from '../contexts/PlanetContext';

interface DialogueUIProps {
  stateRef: CharacterState;
}

export default function DialogueUI({ stateRef }: DialogueUIProps) {
  const { npcConfig, npcList } = usePlanet();
  const [activeNpc, setActiveNpc] = useState<NPCConfig | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [dialogueIndex, setDialogueIndex] = useState(-1);
  const activeNpcRef = useRef<NPCConfig | null>(null);
  const dialogueIndexRef = useRef(-1);

  // Sync refs for keyboard listener
  useEffect(() => {
    activeNpcRef.current = activeNpc;
  }, [activeNpc]);

  useEffect(() => {
    dialogueIndexRef.current = dialogueIndex;
  }, [dialogueIndex]);

  // Combine single npcConfig and npcList
  const allNpcs = (npcList && npcList.length > 0) ? npcList : (npcConfig ? [npcConfig] : []);

  useEffect(() => {
    if (allNpcs.length === 0) {
      setShowPrompt(false);
      setActiveNpc(null);
      setDialogueIndex(-1);
      return;
    }

    let animationFrameId: number;

    const checkProximity = () => {
      // If currently talking to an NPC
      if (dialogueIndexRef.current !== -1 && activeNpcRef.current) {
        // Check if player walked too far away
        const dist = stateRef.position.distanceTo(activeNpcRef.current.position);
        if (dist > activeNpcRef.current.interactionDistance * 1.5) {
          setDialogueIndex(-1);
          setShowPrompt(false);
          setActiveNpc(null);
        } else {
          if (showPrompt) setShowPrompt(false);
        }
      } else {
        // Find closest NPC within interaction distance
        let closest: NPCConfig | null = null;
        let closestDist = Infinity;

        for (const npc of allNpcs) {
          const dist = stateRef.position.distanceTo(npc.position);
          if (dist < npc.interactionDistance && dist < closestDist) {
            closest = npc;
            closestDist = dist;
          }
        }

        if (closest) {
          setActiveNpc(closest);
          setShowPrompt(true);
        } else {
          setShowPrompt(false);
          if (dialogueIndexRef.current === -1) {
            setActiveNpc(null);
          }
        }
      }
      animationFrameId = requestAnimationFrame(checkProximity);
    };

    animationFrameId = requestAnimationFrame(checkProximity);
    return () => cancelAnimationFrame(animationFrameId);
  }, [stateRef, showPrompt, allNpcs]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyE') {
        const currentNpc = activeNpcRef.current;
        const currentIdx = dialogueIndexRef.current;

        if (currentIdx === -1 && currentNpc) {
          // Start dialogue
          setDialogueIndex(0);
          setShowPrompt(false);
        } else if (currentIdx !== -1 && currentNpc) {
          // Next line or end
          if (currentIdx < currentNpc.dialogue.length - 1) {
            setDialogueIndex(currentIdx + 1);
          } else {
            setDialogueIndex(-1); // End dialogue
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!showPrompt && dialogueIndex === -1) return null;

  // Rich color palette for speakers across all stories
  const getSpeakerColor = (speaker: string, fallbackColor?: string) => {
    if (speaker === 'Küçük Prens') return 'rgba(180, 215, 255, 0.98)';
    if (speaker === 'Tilki') return 'rgba(255, 175, 110, 0.98)';
    if (speaker.includes('Pilot') || speaker === 'Havacının Uçağı') return 'rgba(255, 220, 140, 0.98)';
    if (speaker === 'Gül') return 'rgba(255, 145, 160, 0.98)';
    if (speaker.includes('Gül') || speaker === 'Bahçe Gülleri') return 'rgba(255, 130, 150, 0.98)';
    if (speaker === 'Yılan' || speaker === 'Altın Yılan') return 'rgba(255, 215, 60, 0.98)';
    if (speaker.includes('Kuyu') || speaker === 'Çöl Su Kuyusu') return 'rgba(130, 230, 255, 0.98)';
    if (speaker === 'Kral') return 'rgba(255, 215, 0, 0.98)';
    if (speaker === 'Coğrafyacı') return 'rgba(220, 225, 235, 0.98)';
    if (speaker === 'Fenerci') return 'rgba(255, 205, 70, 0.98)';
    return fallbackColor || 'rgba(225, 215, 195, 0.98)';
  };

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
      paddingBottom: '100px',
      zIndex: 20,
    }}>
      {/* Interaction Prompt */}
      {showPrompt && dialogueIndex === -1 && activeNpc && (
        <div style={{
          background: 'rgba(25, 30, 42, 0.45)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          color: 'rgba(255, 250, 240, 0.95)',
          padding: '11px 24px',
          borderRadius: 20,
          fontFamily: "'Cinzel', Georgia, serif",
          fontWeight: 600,
          fontSize: 13,
          letterSpacing: '0.07em',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
          animation: 'dialoguePulse 2.4s ease-in-out infinite',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <style>{`
            @keyframes dialoguePulse {
              0%, 100% { opacity: 0.85; transform: translateY(0); }
              50% { opacity: 1; transform: translateY(-3px); }
            }
          `}</style>
          <span style={{ color: '#f5d76e' }}>✦</span>
          <span>
            {activeNpc.name ? `${activeNpc.name} ile konuşmak için` : 'Konuşmak için'}{' '}
            <strong style={{ color: '#fff', textDecoration: 'underline' }}>"E"</strong> tuşuna bas
          </span>
        </div>
      )}

      {/* Dialogue Box */}
      {dialogueIndex !== -1 && activeNpc && activeNpc.dialogue[dialogueIndex] && (
        <div style={{
          background: 'rgba(22, 28, 38, 0.72)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          color: 'rgba(255, 250, 240, 0.95)',
          width: '85%',
          maxWidth: '580px',
          padding: '24px 30px',
          borderRadius: 20,
          boxShadow: '0 12px 48px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          pointerEvents: 'auto',
          animation: 'dialogueAppear 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}>
          <style>{`
            @keyframes dialogueAppear {
              from { opacity: 0; transform: translateY(10px) scale(0.98); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
          `}</style>
          {/* Speaker name header */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}>
            <div style={{
              color: getSpeakerColor(
                activeNpc.dialogue[dialogueIndex].speaker,
                activeNpc.dialogue[dialogueIndex].speakerColor
              ),
              fontFamily: "'Cinzel', Georgia, serif",
              fontWeight: 700,
              fontSize: 16,
              letterSpacing: '0.08em',
              textShadow: '0 2px 8px rgba(0,0,0,0.4)',
            }}>
              ✦ {activeNpc.dialogue[dialogueIndex].speaker}
            </div>
            <div style={{
              fontSize: 11,
              fontFamily: "'Cinzel', Georgia, serif",
              color: 'rgba(255, 250, 240, 0.45)',
              letterSpacing: '0.05em',
            }}>
              {dialogueIndex + 1} / {activeNpc.dialogue.length}
            </div>
          </div>

          {/* Dialogue text */}
          <div style={{
            fontSize: 16.5,
            lineHeight: 1.7,
            fontStyle: 'italic',
            fontFamily: "'Georgia', serif",
            color: 'rgba(255, 250, 240, 0.9)',
            minHeight: '48px',
          }}>
            &ldquo;{activeNpc.dialogue[dialogueIndex].text}&rdquo;
          </div>

          {/* Continue hint */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 16,
            paddingTop: 10,
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            fontSize: 11,
            fontFamily: "'Cinzel', Georgia, serif",
            letterSpacing: '0.05em',
            color: 'rgba(255, 250, 240, 0.45)',
          }}>
            <span>Küçük Prens</span>
            <span style={{ color: 'rgba(255, 250, 240, 0.75)' }}>
              İlerlemek için <strong style={{ color: '#fff' }}>"E"</strong> tuşuna bas →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
