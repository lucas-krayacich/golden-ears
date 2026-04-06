import React from 'react';
import { useGame } from '../context/GameContext';
import { Flame, Target, Trophy } from 'lucide-react';

const DashboardView = () => {
  const { streak, history, level } = useGame();

  const recentTries = history.slice(-20);
  const correctCount = recentTries.filter(h => h.correct).length;
  const accuracy = recentTries.length > 0 ? Math.round((correctCount / recentTries.length) * 100) : 0;

  const StatCard = ({ title, value, icon, subtitle }) => (
    <div className="glass-panel" style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 500 }}>
        {icon}
        {title}
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 700 }}>
        {value}
      </div>
      {subtitle && (
        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {subtitle}
        </div>
      )}
    </div>
  );

  return (
    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
      <StatCard 
        title="Streak" 
        value={streak} 
        icon={<Flame size={18} color="#f97316" />} 
        subtitle="Current consecutive notes" 
      />
      <StatCard 
        title="Accuracy" 
        value={`${accuracy}%`} 
        icon={<Target size={18} color="#3b82f6" />} 
        subtitle="Last 20 attempts" 
      />
      <StatCard 
        title="Level" 
        value={level} 
        icon={<Trophy size={18} color="#eab308" />} 
        subtitle={level === 1 ? "Natural Notes" : "Accidentals Added!"} 
      />
    </div>
  );
};

export default DashboardView;
