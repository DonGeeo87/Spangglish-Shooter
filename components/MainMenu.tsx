import React from 'react';
import { Play, Sparkles } from 'lucide-react';
import { THEMES } from '../constants';
import { ThemePack } from '../types';

interface MainMenuProps {
  onStart: (theme: ThemePack) => void;
  isLoading: boolean;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart, isLoading }) => {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 text-white p-6 z-10 backdrop-blur-sm">
      <div className="mb-10 text-center">
        <h1 className="text-5xl md:text-7xl font-bold font-arcade text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 mb-2 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
          SPANGLISH
        </h1>
        <h2 className="text-4xl md:text-6xl font-bold font-arcade text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">
          SHOOTER
        </h2>
        <p className="mt-4 text-gray-400 text-lg">Shoot the ENGLISH words. Dodge or Ignore the rest.</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Sparkles className="w-12 h-12 text-yellow-400 animate-spin" />
          <p className="text-xl font-arcade text-yellow-400">GENERATING CONTENT...</p>
        </div>
      ) : (
        <div className="w-full max-w-md">
          <p className="text-center mb-4 text-cyan-200 uppercase tracking-widest text-sm font-bold">Select Mission</p>
          <div className="grid grid-cols-1 gap-3">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => onStart(theme)}
                className="group relative flex items-center p-4 bg-slate-800 border-2 border-slate-700 hover:border-cyan-400 rounded-lg transition-all duration-200 hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
              >
                <span className="text-3xl mr-4 group-hover:scale-110 transition-transform">{theme.icon}</span>
                <div className="text-left">
                  <h3 className="font-bold text-xl group-hover:text-cyan-300">{theme.name}</h3>
                  <p className="text-xs text-slate-400 uppercase">{theme.prompt}</p>
                </div>
                <Play className="ml-auto w-6 h-6 text-slate-600 group-hover:text-cyan-400" />
              </button>
            ))}
          </div>
        </div>
      )}
      
      <div className="absolute bottom-4 text-slate-600 text-xs text-center">
        Powered by Google Gemini • React • Canvas API
      </div>
    </div>
  );
};

export default MainMenu;