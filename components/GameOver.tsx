import React from 'react';
import { RotateCcw, Home, Trophy, Skull } from 'lucide-react';

interface GameOverProps {
  score: number;
  isVictory?: boolean;
  onRestart: () => void;
  onHome: () => void;
}

const GameOver: React.FC<GameOverProps> = ({ score, isVictory = false, onRestart, onHome }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-30 backdrop-blur-md animate-in fade-in zoom-in duration-300">
      
      {isVictory ? (
        <div className="flex flex-col items-center animate-bounce mb-4">
            <Trophy className="w-24 h-24 text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" />
            <h2 className="text-6xl font-arcade text-yellow-400 drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]">VICTORY</h2>
            <p className="text-xl text-yellow-200 mt-2 font-bold">ALL BOSSES DEFEATED!</p>
        </div>
      ) : (
        <div className="flex flex-col items-center mb-4">
             <Skull className="w-20 h-20 text-red-500 mb-2" />
             <h2 className="text-6xl font-arcade text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]">GAME OVER</h2>
        </div>
      )}
      
      <div className="bg-slate-800/80 p-8 rounded-xl border border-slate-600 flex flex-col items-center gap-2 mb-8 shadow-2xl">
        <span className="text-slate-400 text-sm uppercase tracking-widest">Final Score</span>
        <span className="text-5xl font-bold text-white font-arcade">{score}</span>
      </div>

      <div className="flex gap-4">
        <button
          onClick={onHome}
          className="flex items-center gap-2 px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-full font-bold transition-all"
        >
          <Home className="w-5 h-5" />
          Menu
        </button>
        <button
          onClick={onRestart}
          className={`flex items-center gap-2 px-8 py-3 rounded-full font-bold text-lg transition-all hover:scale-105 ${isVictory ? 'bg-yellow-500 hover:bg-yellow-400 text-black' : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.6)]'}`}
        >
          <RotateCcw className="w-5 h-5" />
          Play Again
        </button>
      </div>
    </div>
  );
};

export default GameOver;