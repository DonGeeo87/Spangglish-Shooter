import { ThemePack } from './types';

export const CANVAS_WIDTH = 600; // Logical width
export const CANVAS_HEIGHT = 800; // Logical height

export const COLORS = {
  EN: '#22d3ee', // Cyan
  ES: '#ef4444', // Red
  TEXT: '#ffffff',
  BG: '#0f172a',
  ACCENT: '#facc15', // Yellow
};

export const FONTS = {
  UI: '20px "Orbitron", sans-serif',
  WORD: 'bold 24px "Roboto Mono", monospace',
};

// Paths to local sprites in public/sprites/
export const SPRITE_PATHS = {
  player: '/sprites/player.png',
  boss1: '/sprites/boss_book.png',   // Level 1: Red Book
  boss2: '/sprites/boss_cloud.png',  // Level 2: Blue Cloud
  boss3: '/sprites/boss_faces.png',  // Level 3: Chaotic Faces
  boss4: '/sprites/boss_statue.png', // Level 4: King Statue
  explosion: '/sprites/explosion.png',
  bulletPlayer: '/sprites/bullet_player.png',
  bulletBoss: '/sprites/bullet_boss.png',
  iconShield: '/sprites/icon_shield.png',
  iconBomb: '/sprites/icon_bomb.png',
};

// CONFIGURATION FOR ANIMATIONS
export const SPRITE_METADATA = {
  player:       { frames: 1, loopSpeed: 0 }, 
  boss1:        { frames: 1, loopSpeed: 0 }, 
  boss2:        { frames: 1, loopSpeed: 0 }, 
  boss3:        { frames: 1, loopSpeed: 0 }, 
  boss4:        { frames: 1, loopSpeed: 0 }, 
  explosion:    { frames: 8, loopSpeed: 50 },  
  bulletPlayer: { frames: 1, loopSpeed: 0 },
  bulletBoss:   { frames: 1, loopSpeed: 0 }, 
  iconShield:   { frames: 1, loopSpeed: 0 },
  iconBomb:     { frames: 1, loopSpeed: 0 },
};

export const THEMES: ThemePack[] = [
  { id: 'basics', name: 'Basics', icon: '🐣', prompt: 'basic everyday objects, colors, and numbers' },
  { id: 'travel', name: 'Travel', icon: '✈️', prompt: 'airport, hotel, transport, and tourism vocabulary' },
  { id: 'food', name: 'Food', icon: '🍔', prompt: 'ingredients, meals, restaurants, and cooking verbs' },
  { id: 'business', name: 'Business', icon: '💼', prompt: 'office, finance, meetings, and corporate slang' },
  { id: 'gaming', name: 'Gaming', icon: '🎮', prompt: 'video games, computers, internet slang, and hardware' },
];

export const FALLBACK_WORDS = [
  { text: 'Dog', lang: 'EN' }, { text: 'Perro', lang: 'ES' },
  { text: 'Cat', lang: 'EN' }, { text: 'Gato', lang: 'ES' },
  { text: 'House', lang: 'EN' }, { text: 'Casa', lang: 'ES' },
  { text: 'Blue', lang: 'EN' }, { text: 'Azul', lang: 'ES' },
  { text: 'Water', lang: 'EN' }, { text: 'Agua', lang: 'ES' },
  { text: 'Friend', lang: 'EN' }, { text: 'Amigo', lang: 'ES' },
  { text: 'Time', lang: 'EN' }, { text: 'Tiempo', lang: 'ES' },
  { text: 'Book', lang: 'EN' }, { text: 'Libro', lang: 'ES' },
];