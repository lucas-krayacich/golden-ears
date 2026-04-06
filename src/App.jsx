import React from 'react';
import { GameProvider, useGame } from './context/GameContext';
import LandingView from './components/LandingView';
import DashboardView from './components/DashboardView';
import TrainingRoomView from './components/TrainingRoomView';

const MainScreen = () => {
  const { hasStarted } = useGame();
  
  if (!hasStarted) {
    return <LandingView />;
  }
  
  return (
    <div style={{ padding: '32px 24px', maxWidth: '700px', margin: '0 auto', width: '100%' }}>
      <header style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ 
          fontSize: '1.5rem', 
          background: 'linear-gradient(to right, #a78bfa, #818cf8)', 
          WebkitBackgroundClip: 'text', 
          WebkitTextFillColor: 'transparent',
          marginBottom: '8px'
        }}>
          Golden Ears
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Daily Perfect Pitch Training</p>
      </header>
      
      <DashboardView />
      
      <div style={{ marginTop: '48px' }}>
        <TrainingRoomView />
      </div>
    </div>
  );
};

function App() {
  return (
    <GameProvider>
      <MainScreen />
    </GameProvider>
  );
}

export default App;
