export enum GameMode {
  ENGLISH_ONLY = 'ENGLISH_ONLY',
  SPANGLISH_CHAOS = 'SPANGLISH_CHAOS',
}

export enum GameState {
  MENU = 'MENU',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY', // New state for beating all 4 bosses
}

export enum Language {
  EN = 'EN',
  ES = 'ES',
}

export enum PowerUpType {
  TRIPLE_SHOT = 'TRIPLE_SHOT',
  SHIELD = 'SHIELD',
}

export enum MovementType {
  STRAIGHT = 'STRAIGHT',
  SINE = 'SINE',      // Zig Zag
  CHASER = 'CHASER',  // Follows player x
}

export interface WordEntity {
  id: string;
  text: string;
  lang: Language;
  x: number;
  y: number;
  initialX: number; // For sine wave calc
  width: number;
  height: number;
  speed: number;
  movement: MovementType;
  active: boolean;
  isWrong?: boolean; 
}

export interface BulletEntity {
  id: string;
  x: number;
  y: number;
  vx: number; 
  vy: number;
  width: number;
  height: number;
  color: string;
  active: boolean;
  isEnemy?: boolean; // To distinguish boss bullets
}

export interface ParticleEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  text?: string; // Floating text particles
}

export interface ExplosionEntity {
  id: string;
  x: number;
  y: number;
  life: number;     // 0 to 1
  maxLife: number;  // Duration in ms
  size: number;
}

export interface BossEntity {
  active: boolean;
  name: string;
  level: number; // 1 to 4
  phase: number; // 1, 2, 3 (Attack patterns)
  x: number;
  y: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  direction: number;
  attackTimer: number; // Cooldown for shooting
  shake: number; // For visual impact
}

export interface PowerUpEntity {
  id: string;
  x: number;
  y: number;
  type: PowerUpType;
  active: boolean;
}

export interface GeneratedWord {
  text: string;
  lang: Language;
}

export interface ThemePack {
  id: string;
  name: string;
  icon: string;
  prompt: string;
}

export interface SpriteData {
  img: HTMLImageElement;
  frames: number;     // Total frames in the sheet
  frameWidth: number; // Width of a single frame
  loopSpeed: number;  // Duration of full animation in ms (lower is faster)
}

// Updated to hold SpriteData instead of raw images
export interface GameAssets {
  player: SpriteData | null;
  boss1: SpriteData | null; // Book
  boss2: SpriteData | null; // Cloud
  boss3: SpriteData | null; // Faces
  boss4: SpriteData | null; // Statue
  explosion: SpriteData | null;
  bulletPlayer: SpriteData | null;
  bulletBoss: SpriteData | null;
  iconShield: SpriteData | null;
  iconBomb: SpriteData | null;
}

export interface BombEffect {
  active: boolean;
  radius: number;
  maxRadius: number;
}