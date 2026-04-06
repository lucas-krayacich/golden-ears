import React from 'react';
import { useGame } from '../context/GameContext';
import { Play } from 'lucide-react';
import { initAudio } from '../lib/AudioEngine';

const LandingView = () => {
  const { startGame } = useGame();

  const handleStart = async () => {
    // Requires a user gesture to start AudioContext
    await initAudio();
    startGame();
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh',
      padding: '24px',
      textAlign: 'center'
    }}>
      <div style={{
        width: '80px',
        height: '80px',
        borderRadius: '24px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.2))',
        border: '1px solid var(--panel-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '32px',
        color: '#a78bfa'
      }}>
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 18V5l12-2v13"></path>
          <circle cx="6" cy="18" r="3"></circle>
          <circle cx="18" cy="16" r="3"></circle>
        </svg>
      </div>
      
      <h1 style={{ 
        fontSize: '4rem', 
        fontWeight: '800', 
        lineHeight: 1.1,
        marginBottom: '20px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        Develop<br/>Perfect Pitch
      </h1>
      
      <p style={{
        fontSize: '1.25rem',
        color: 'var(--text-muted)',
        maxWidth: '400px',
        margin: '0 auto 48px auto',
        lineHeight: 1.6
      }}>
        Train your ears daily. Master the natural notes, then conquer the accidentals.
      </p>

      <button className="btn-primary pulse-button" onClick={handleStart} style={{ padding: '20px 48px', fontSize: '1.25rem' }}>
        <Play size={24} fill="currentColor" />
        Start Training
      </button>

      <div style={{ marginTop: '64px', color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', gap: '24px' }}>
        <span>✓ Scientifically based</span>
        <span>✓ Daily progressions</span>
        <span>✓ 100% Free</span>
      </div>
    </div>
  );
};

export default LandingView;
