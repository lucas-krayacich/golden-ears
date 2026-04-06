import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';
import { Play, Volume2, VolumeX, Wand2 } from 'lucide-react';
import { startNote, stopNote, analyser } from '../lib/AudioEngine';
import * as Tone from 'tone';

const TrainingRoomView = () => {
  const { activeNotes, recordAnswer, getNextNote } = useGame();
  
  const [currentNotePitch, setCurrentNotePitch] = useState(null);
  const [currentBaseNote, setCurrentBaseNote] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [guessedNote, setGuessedNote] = useState(null);
  const [feedbackStatus, setFeedbackStatus] = useState('idle');
  
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [disabledOptions, setDisabledOptions] = useState([]);

  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    return () => {
      if (currentNotePitch) {
        stopNote(currentNotePitch);
      }
    };
  }, [currentNotePitch]);

  useEffect(() => {
    const drawWave = () => {
       if (analyser && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          const width = canvasRef.current.width;
          const height = canvasRef.current.height;
          const values = analyser.getValue();

          ctx.clearRect(0, 0, width, height);
          ctx.beginPath();
          ctx.strokeStyle = isPlaying ? '#a78bfa' : 'rgba(167, 139, 250, 0.1)'; 
          ctx.lineWidth = 2; // thinner layout
          ctx.lineCap = "round";

          // Dampen amplitude making it extremely relaxing to watch (max 40% height)
          for (let i = 0; i < values.length; i++) {
             const x = (i / values.length) * width;
             const val = isPlaying ? values[i] * 0.4 : 0;
             const y = ((val + 1) / 2) * height; 
             
             if (i === 0) ctx.moveTo(x, y);
             else ctx.lineTo(x, y);
          }
          ctx.stroke();
       }
       animationRef.current = requestAnimationFrame(drawWave);
    };
    
    drawWave();
    
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  const startNewRound = async () => {
    setFeedbackStatus('idle');
    setGuessedNote(null);
    setWrongAttempts(0);
    setDisabledOptions([]);

    if (isPlaying && currentNotePitch) {
      stopNote(currentNotePitch);
    }

    const baseNote = getNextNote();
    
    // Construct a rich Major chord with a Bass octave backing using Tone calculation functions
    const root3 = Tone.Frequency(`${baseNote}3`).toNote();
    const root4 = Tone.Frequency(`${baseNote}4`).toNote();
    const third = Tone.Frequency(`${baseNote}4`).transpose(4).toNote();
    const fifth = Tone.Frequency(`${baseNote}4`).transpose(7).toNote();
    const pitch = [root3, root4, third, fifth];
    
    setCurrentBaseNote(baseNote);
    setCurrentNotePitch(pitch);
    
    await startNote(pitch);
    setIsPlaying(true);
  };

  const togglePlay = async () => {
    if (!currentNotePitch) return;
    if (isPlaying) {
      stopNote(currentNotePitch);
      setIsPlaying(false);
    } else {
      await startNote(currentNotePitch);
      setIsPlaying(true);
    }
  };

  const handleGuess = (userChoice) => {
    if (!currentBaseNote || feedbackStatus !== 'idle' || disabledOptions.includes(userChoice)) return;
    
    setGuessedNote(userChoice);
    
    if (userChoice === currentBaseNote) {
      setFeedbackStatus('correct');
      recordAnswer(true, currentBaseNote);
      
      if (isPlaying) {
         stopNote(currentNotePitch);
         setIsPlaying(false);
      }
      
      setTimeout(startNewRound, 1500);
    } else {
      setFeedbackStatus('incorrect');
      recordAnswer(false, currentBaseNote);
      
      const newWrongCount = wrongAttempts + 1;
      setWrongAttempts(newWrongCount);

      if (newWrongCount >= 2 && disabledOptions.length === 0) {
         const availableWrongs = activeNotes.filter(n => n !== currentBaseNote && n !== userChoice);
         const randomWrong = availableWrongs.length > 0 ? availableWrongs[Math.floor(Math.random() * availableWrongs.length)] : userChoice;
         const newlyDisabled = activeNotes.filter(n => n !== currentBaseNote && n !== randomWrong);
         setDisabledOptions(newlyDisabled);
      }

      if (!isPlaying) {
        startNote(currentNotePitch);
        setIsPlaying(true);
      }

      setTimeout(() => {
        setFeedbackStatus('idle');
        setGuessedNote(null);
      }, 1500);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      {!currentNotePitch ? (
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Press to hear the first tone.</p>
          <button className="btn-primary pulse-button" onClick={startNewRound}>
            <Play size={24} fill="currentColor" /> Play Tone
          </button>
        </div>
      ) : (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <div style={{ position: 'relative', marginBottom: '24px' }}>
            <button 
              onClick={togglePlay}
              style={{
                width: '120px',
                height: '120px',
                borderRadius: '60px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isPlaying ? 'var(--accent-color)' : 'var(--text-main)',
                transform: isPlaying ? 'scale(1.02)' : 'scale(1)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: isPlaying ? '0 0 30px var(--accent-glow)' : 'none',
              }}
            >
              <div style={{ zIndex: 2 }}>
                 {isPlaying ? <Volume2 size={48} /> : <VolumeX size={48} style={{ opacity: 0.5 }} />}
              </div>
            </button>
          </div>

          <div style={{
            width: '100%',
            maxWidth: '300px',
            height: '40px',
            background: 'rgba(0, 0, 0, 0.2)',
            border: '1px solid var(--panel-border)',
            borderRadius: '12px',
            overflow: 'hidden',
            marginBottom: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.3)'
          }}>
             <canvas 
                ref={canvasRef} 
                width="300" 
                height="40" 
                style={{ opacity: 0.8 }} 
             />
          </div>

          {disabledOptions.length > 0 && (
             <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#eab308', fontSize: '0.9rem', marginBottom: '16px', animation: 'shake 0.4s' }}>
                <Wand2 size={16} /> Narrowed down for a hint!
             </div>
          )}

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(60px, 1fr))', 
            gap: '12px', 
            width: '100%',
            maxWidth: '500px'
          }}>
            {activeNotes.map((note) => {
              let btnClass = "";
              if (guessedNote === note) {
                if (feedbackStatus === 'correct') btnClass = "success-pop";
                else if (feedbackStatus === 'incorrect') btnClass = "error-shake";
              }
              const isDisabled = disabledOptions.includes(note);

              return (
                <button
                  key={note}
                  className={btnClass}
                  onClick={() => handleGuess(note)}
                  style={{
                    padding: '24px 0',
                    borderRadius: '16px',
                    fontSize: '1.5rem',
                    fontWeight: '600',
                    background: isDisabled ? 'transparent' : 'rgba(255, 255, 255, 0.04)',
                    border: isDisabled ? '1px dashed rgba(255,255,255,0.1)' : '1px solid var(--panel-border)',
                    color: isDisabled ? 'transparent' : 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: (feedbackStatus !== 'idle' || isDisabled) ? 'default' : 'pointer',
                    opacity: (feedbackStatus === 'idle' && !isDisabled) || (guessedNote === note && !isDisabled) ? 1 : 0.4,
                    transition: 'all 0.3s'
                  }}
                  disabled={isDisabled}
                >
                  {isDisabled ? '' : note}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '32px', minHeight: '30px' }}>
            {feedbackStatus === 'correct' && (
              <span style={{ color: 'var(--success-color)', fontWeight: '600', fontSize: '1.1rem' }}>Perfect! Get ready for the next one...</span>
            )}
            {feedbackStatus === 'incorrect' && (
              <span style={{ color: 'var(--error-color)', fontWeight: '600', fontSize: '1.1rem' }}>Not quite. Listen to it again.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainingRoomView;
