import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

// Tiers of notes
const LEVEL_1_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B']; // natural notes
const LEVEL_2_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const GameProvider = ({ children }) => {
  const [level, setLevel] = useState(1);
  const [history, setHistory] = useState([]); // array of { correct: boolean }
  const [streak, setStreak] = useState(0);
  const [hasStarted, setHasStarted] = useState(false); // To toggle landing vs app

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('golden_ears_progress');
    if (saved) {
      const data = JSON.parse(saved);
      setLevel(data.level || 1);
      setHistory(data.history || []);
      setStreak(data.streak || 0);
      setHasStarted(data.hasStarted || false);
    }
  }, []);

  const saveProgress = (newStats) => {
    localStorage.setItem('golden_ears_progress', JSON.stringify({
      level: newStats.level !== undefined ? newStats.level : level,
      history: newStats.history || history,
      streak: newStats.streak !== undefined ? newStats.streak : streak,
      hasStarted: newStats.hasStarted !== undefined ? newStats.hasStarted : hasStarted
    }));
  };

  const startGame = () => {
    setHasStarted(true);
    saveProgress({ hasStarted: true });
  }

  const recordAnswer = (isCorrect) => {
    const newHistory = [...history, { correct: isCorrect }].slice(-50); // keep last 50 max
    const newStreak = isCorrect ? streak + 1 : 0;
    
    // Ensure we trigger level up if accuracy is high
    let newLevel = level;
    if (newHistory.length >= 20 && level === 1) {
      const recent = newHistory.slice(-20);
      const correctCount = recent.filter(h => h.correct).length;
      if (correctCount / 20 >= 0.9) {
        newLevel = 2; // progressed!
      }
    }

    setHistory(newHistory);
    setStreak(newStreak);
    setLevel(newLevel);
    saveProgress({ history: newHistory, streak: newStreak, level: newLevel });
  };

  return (
    <GameContext.Provider value={{
      level, streak, history, recordAnswer, activeNotes: level === 1 ? LEVEL_1_NOTES : LEVEL_2_NOTES, hasStarted, startGame
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);
