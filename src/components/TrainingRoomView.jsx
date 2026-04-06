import React, { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import { Play, Volume2, RefreshCw } from 'lucide-react';
import { playNote, getRandomNote } from '../lib/AudioEngine';

const TrainingRoomView = () => {
  const { level, activeNotes, recordAnswer } = useGame();
  
  const [currentNote, setCurrentNote] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [guessedNote, setGuessedNote] = useState(null);
  const [feedbackStatus, setFeedbackStatus] = useState('idle'); // 'idle', 'correct', 'incorrect'

  const startNewRound = async () => {
    setFeedbackStatus('idle');
    setGuessedNote(null);
    const note = getRandomNote(activeNotes, 4); // octave 4
    setCurrentNote(note);
    await triggerPlay(note);
  };

  const triggerPlay = async (noteItem) => {
    setIsPlaying(true);
    await playNote(noteItem);
    // Rough estimate of sound length
    setTimeout(() => setIsPlaying(false), 800);
  };

  const handleGuess = (userChoice) => {
    if (!currentNote || feedbackStatus !== 'idle') return;
    
    setGuessedNote(userChoice);
    // Parse the currentNote back to its letter without octave
    const correctLetter = currentNote.replace(/\d+/g, '');
    
    if (userChoice === correctLetter) {
      setFeedbackStatus('correct');
      recordAnswer(true);
      setTimeout(startNewRound, 1500);
    } else {
      setFeedbackStatus('incorrect');
      recordAnswer(false);
      setTimeout(() => {
        setFeedbackStatus('idle');
        setGuessedNote(null);
        triggerPlay(currentNote); // Replay for them to hear again
      }, 1500);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '40px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      
      {!currentNote ? (
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>Press to hear the first tone.</p>
          <button className="btn-primary pulse-button" onClick={startNewRound}>
            <Play size={24} fill="currentColor" /> Play Tone
          </button>
        </div>
      ) : (
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          <button 
            onClick={() => triggerPlay(currentNote)}
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '60px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '2px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isPlaying ? 'var(--accent-color)' : 'var(--text-main)',
              transform: isPlaying ? 'scale(1.05)' : 'scale(1)',
              transition: 'all 0.2s',
              marginBottom: '48px',
              boxShadow: isPlaying ? '0 0 30px var(--accent-glow)' : 'none'
            }}
          >
            {isPlaying ? <Volume2 size={48} /> : <RefreshCw size={40} style={{ opacity: 0.5 }} />}
          </button>

          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '24px', color: 'var(--text-muted)' }}>
            Identify the Note
          </h3>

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
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--panel-border)',
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: feedbackStatus !== 'idle' ? 'default' : 'pointer',
                    opacity: feedbackStatus === 'idle' || guessedNote === note ? 1 : 0.4
                  }}
                >
                  {note}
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
