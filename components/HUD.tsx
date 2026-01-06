import React from 'react';
import { Heart, Zap } from 'lucide-react';

interface HUDProps {
  score: number;
  lives: number;
  combo: number;
}

const HUD: React.FC<HUDProps> = ({ score, lives, combo }) => {
  return (
    <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none z-20">
      
      {/* Score */}
      <div className="flex flex-col">
        <span className="text-xs text-cyan-500 font-bold tracking-widest">SCORE</span>
        <span className="text-4xl font-arcade text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">
          {score.toString().padStart(6, '0')}
        </span>
      </div>

      {/* Combo Indicator */}
      {combo > 1 && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce">
          <span className="text-4xl font-black text-yellow-400 italic font-arcade drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]">
            {combo}x
          </span>
          <span className="text-xs text-yellow-200 uppercase tracking-widest">Combo</span>
        </div>
      )}

      {/* Lives */}
      <div className="flex gap-1">
        {[...Array(3)].map((_, i) => (
          <Heart
            key={i}
            className={`w-8 h-8 ${
              i < lives 
                ? 'text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' 
                : 'text-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default HUD;