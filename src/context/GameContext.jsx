import React, { createContext, useContext, useState, useEffect } from 'react';

const GameContext = createContext();

const LEVEL_1_NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LEVEL_2_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const GameProvider = ({ children }) => {
  const [level, setLevel] = useState(1);
  const [history, setHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [noteStats, setNoteStats] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem('golden_ears_progress');
    if (saved) {
      const data = JSON.parse(saved);
      setLevel(data.level || 1);
      setHistory(data.history || []);
      setStreak(data.streak || 0);
      setHasStarted(data.hasStarted || false);
      setNoteStats(data.noteStats || {});
    }
  }, []);

  const saveProgress = (newStats) => {
    localStorage.setItem('golden_ears_progress', JSON.stringify({
      level: newStats.level !== undefined ? newStats.level : level,
      history: newStats.history || history,
      streak: newStats.streak !== undefined ? newStats.streak : streak,
      hasStarted: newStats.hasStarted !== undefined ? newStats.hasStarted : hasStarted,
      noteStats: newStats.noteStats || noteStats
    }));
  };

  const startGame = () => {
    setHasStarted(true);
    saveProgress({ hasStarted: true });
  }

  const recordAnswer = (isCorrect, currentNoteStr) => {
    const newHistory = [...history, { correct: isCorrect }].slice(-50);
    const newStreak = isCorrect ? streak + 1 : 0;
    
    let newLevel = level;
    if (newHistory.length >= 20 && level === 1) {
      const recent = newHistory.slice(-20);
      const correctCount = recent.filter(h => h.correct).length;
      if (correctCount / 20 >= 0.9) {
        newLevel = 2; // progressed!
      }
    }

    const currentStats = noteStats[currentNoteStr] || { correct: 0, total: 0 };
    const updatedStats = {
      ...noteStats,
      [currentNoteStr]: {
        correct: currentStats.correct + (isCorrect ? 1 : 0),
        total: currentStats.total + 1
      }
    };

    setHistory(newHistory);
    setStreak(newStreak);
    setLevel(newLevel);
    setNoteStats(updatedStats);
    saveProgress({ history: newHistory, streak: newStreak, level: newLevel, noteStats: updatedStats });
  };

  const activeNotes = level === 1 ? LEVEL_1_NOTES : LEVEL_2_NOTES;

  const getNextNote = () => {
    const statsArray = activeNotes.map(n => {
       const s = noteStats[n] || { correct: 0, total: 0 };
       const accuracy = s.total > 0 ? (s.correct / s.total) : 0.5;
       return { note: n, accuracy, total: s.total };
    });
    
    // Sort ascending by accuracy
    statsArray.sort((a, b) => a.accuracy - b.accuracy);
    
    // 70% chance to target weaker notes to focus training
    const isFocus = Math.random() < 0.70;
    const midPoint = Math.max(1, Math.floor(statsArray.length / 2));
    
    let pool = isFocus ? statsArray.slice(0, midPoint) : statsArray.slice(midPoint);
    if (pool.length === 0) pool = statsArray; // fallback

    const selected = pool[Math.floor(Math.random() * pool.length)];
    return selected.note;
  };

  return (
    <GameContext.Provider value={{
      level, streak, history, recordAnswer, activeNotes, hasStarted, startGame, getNextNote, noteStats
    }}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => useContext(GameContext);
