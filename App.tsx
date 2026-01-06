import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import MainMenu from './components/MainMenu';
import HUD from './components/HUD';
import GameOver from './components/GameOver';
import { GameMode, GameState, GeneratedWord, ThemePack, GameAssets } from './types';
import { fetchWordsForTheme, generateGameSpritesRaw } from './services/geminiService';
import { loadGameAssets } from './utils/assetLoader';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentTheme, setCurrentTheme] = useState<ThemePack | null>(null);
  const [words, setWords] = useState<GeneratedWord[]>([]);
  const [assets, setAssets] = useState<GameAssets>({ 
    player: null, boss1: null, boss2: null, boss3: null, boss4: null, 
    explosion: null, bulletPlayer: null, bulletBoss: null, 
    iconShield: null, iconBomb: null 
  });
  
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [isVictory, setIsVictory] = useState(false);

  const startGame = async (theme: ThemePack) => {
    setCurrentTheme(theme);
    setGameState(GameState.LOADING);
    setIsVictory(false);
    
    // 1. Start fetching words
    const wordsPromise = fetchWordsForTheme(theme.prompt);
    
    // 2. Start generating/loading sprites
    const aiSpritesPromise = generateGameSpritesRaw();

    const [fetchedWords, aiSprites] = await Promise.all([wordsPromise, aiSpritesPromise]);
    
    // 3. Load final assets
    const finalAssets = await loadGameAssets(aiSprites);
    
    setWords(fetchedWords);
    setAssets(finalAssets);
    
    setScore(0);
    setCombo(0);
    setLives(5); 
    setGameState(GameState.PLAYING);
  };

  const handleScoreUpdate = (newScore: number, newCombo: number) => {
    setScore(newScore);
    setCombo(newCombo);
  };

  const handleGameOver = (finalScore: number, victory: boolean = false) => {
    setScore(finalScore);
    setIsVictory(victory);
    setGameState(GameState.GAME_OVER);
  };

  return (
    <div className="relative w-full h-screen flex justify-center bg-slate-950 overflow-hidden select-none">
      
      {/* Game Layer */}
      <div className="relative w-full h-full max-w-[600px] shadow-2xl shadow-black border-x border-slate-800">
        
        {/* Canvas Engine */}
        <GameCanvas 
          wordList={words}
          mode={GameMode.ENGLISH_ONLY}
          assets={assets}
          onScoreUpdate={handleScoreUpdate}
          onLivesUpdate={setLives}
          onGameOver={handleGameOver}
          isPlaying={gameState === GameState.PLAYING}
        />

        {/* UI Overlays */}
        {gameState === GameState.PLAYING && (
          <HUD score={score} lives={lives} combo={combo} />
        )}

        {(gameState === GameState.MENU || gameState === GameState.LOADING) && (
          <MainMenu onStart={startGame} isLoading={gameState === GameState.LOADING} />
        )}

        {gameState === GameState.GAME_OVER && (
          <GameOver 
            score={score} 
            isVictory={isVictory}
            onRestart={() => currentTheme ? startGame(currentTheme) : setGameState(GameState.MENU)}
            onHome={() => setGameState(GameState.MENU)}
          />
        )}
        
        {/* Instruction Overlay */}
        {gameState === GameState.PLAYING && (
           <div className="absolute bottom-4 left-0 w-full text-center text-slate-500 text-xs opacity-70 pointer-events-none animate-pulse">
             [ARROWS/WASD] MOVE • [SPACE/CLICK] SHOOT
           </div>
        )}
      </div>
    </div>
  );
};

export default App;