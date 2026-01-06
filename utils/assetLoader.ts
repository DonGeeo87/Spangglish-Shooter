import { GameAssets, SpriteData } from '../types';
import { SPRITE_PATHS, SPRITE_METADATA } from '../constants';

const loadSprite = async (src: string, key: keyof typeof SPRITE_METADATA): Promise<SpriteData | null> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const metadata = SPRITE_METADATA[key];
      resolve({
        img,
        frames: metadata.frames,
        frameWidth: img.width / metadata.frames, // Calculate individual frame width
        loopSpeed: metadata.loopSpeed
      });
    };
    img.onerror = () => {
      // Quietly fail for optional sprites, fallback will be used
      resolve(null);
    };
  });
};

// Helper for AI generated images (assumed 1 frame)
const loadRawImage = async (base64: string): Promise<SpriteData | null> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = base64;
        img.onload = () => {
            resolve({
                img,
                frames: 1,
                frameWidth: img.width,
                loopSpeed: 0
            });
        };
        img.onerror = () => resolve(null);
    });
};

export const loadGameAssets = async (aiGeneratedSprites?: { player?: string | null, boss?: string | null }): Promise<GameAssets> => {
  const assets: GameAssets = {
    player: null, boss1: null, boss2: null, boss3: null, boss4: null, 
    explosion: null, bulletPlayer: null, bulletBoss: null,
    iconShield: null, iconBomb: null,
  };

  // 1. Try to load local sprites
  const [player, boss1, boss2, boss3, boss4, explosion, bPlayer, bBoss, iShield, iBomb] = await Promise.all([
    loadSprite(SPRITE_PATHS.player, 'player'),
    loadSprite(SPRITE_PATHS.boss1, 'boss1'),
    loadSprite(SPRITE_PATHS.boss2, 'boss2'),
    loadSprite(SPRITE_PATHS.boss3, 'boss3'),
    loadSprite(SPRITE_PATHS.boss4, 'boss4'),
    loadSprite(SPRITE_PATHS.explosion, 'explosion'),
    loadSprite(SPRITE_PATHS.bulletPlayer, 'bulletPlayer'),
    loadSprite(SPRITE_PATHS.bulletBoss, 'bulletBoss'),
    loadSprite(SPRITE_PATHS.iconShield, 'iconShield'),
    loadSprite(SPRITE_PATHS.iconBomb, 'iconBomb'),
  ]);

  assets.bulletPlayer = bPlayer;
  assets.bulletBoss = bBoss;
  assets.iconShield = iShield;
  assets.iconBomb = iBomb;
  assets.explosion = explosion;

  // 2. Handle Player: Local > AI > Null
  if (player) {
    assets.player = player;
  } else if (aiGeneratedSprites?.player) {
    assets.player = await loadRawImage(aiGeneratedSprites.player);
  }

  // 3. Handle Boss 1 Fallback (others are local only)
  assets.boss1 = boss1;
  if (!assets.boss1 && aiGeneratedSprites?.boss) {
      assets.boss1 = await loadRawImage(aiGeneratedSprites.boss);
  }
  
  assets.boss2 = boss2;
  assets.boss3 = boss3;
  assets.boss4 = boss4;

  return assets;
};