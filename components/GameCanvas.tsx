import React, { useRef, useEffect } from 'react';
import { GameMode, Language, WordEntity, BulletEntity, ParticleEntity, ExplosionEntity, GeneratedWord, BossEntity, PowerUpEntity, PowerUpType, GameAssets, MovementType, BombEffect, SpriteData } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS, FONTS } from '../constants';

interface GameCanvasProps {
  wordList: GeneratedWord[];
  mode: GameMode;
  assets: GameAssets;
  onScoreUpdate: (score: number, combo: number) => void;
  onLivesUpdate: (lives: number) => void;
  onGameOver: (finalScore: number, victory?: boolean) => void;
  isPlaying: boolean;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  wordList, 
  mode, 
  assets,
  onScoreUpdate, 
  onLivesUpdate,
  onGameOver,
  isPlaying 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Game State Refs
  const scoreRef = useRef(0);
  const livesRef = useRef(5); 
  const comboRef = useRef(0);
  const bombCountRef = useRef(3); 
  const currentLevelRef = useRef(1); // Track Level 1-4
  const wordsClearedInLevelRef = useRef(0);
  
  const wordsRef = useRef<WordEntity[]>([]);
  const bulletsRef = useRef<BulletEntity[]>([]); 
  const particlesRef = useRef<ParticleEntity[]>([]);
  const explosionsRef = useRef<ExplosionEntity[]>([]); 
  const powerUpsRef = useRef<PowerUpEntity[]>([]);
  
  const bossRef = useRef<BossEntity>({ 
    active: false, name: "BOSS", level: 1, phase: 1, x: 0, y: 0, width: 0, height: 0, hp: 0, maxHp: 0, direction: 1, attackTimer: 0, shake: 0
  });
  
  const bombEffectRef = useRef<BombEffect>({ active: false, radius: 0, maxRadius: 0 });

  // Player State
  const playerXRef = useRef(CANVAS_WIDTH / 2);
  const targetXRef = useRef(CANVAS_WIDTH / 2);
  const playerPowerUpsRef = useRef({
    shield: 0,     
  });
  
  // Engine Refs
  const frameIdRef = useRef<number>(0);
  const lastSpawnTimeRef = useRef(0);
  const lastShotTimeRef = useRef(0);
  const gameTimeRef = useRef(0);
  const backgroundYRef = useRef(0);
  
  // Controls
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const isPointerDownRef = useRef(false);

  // Difficulty scaling
  const spawnRateRef = useRef(1200); 

  // Keyboard Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keysPressed.current[e.code] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keysPressed.current[e.code] = false; };
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Initialize Game
  useEffect(() => {
    if (isPlaying) {
      resetGame();
      frameIdRef.current = requestAnimationFrame(gameLoop);
    } else {
      cancelAnimationFrame(frameIdRef.current);
    }
    return () => cancelAnimationFrame(frameIdRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying]);

  const resetGame = () => {
    scoreRef.current = 0;
    livesRef.current = 5;
    comboRef.current = 0;
    bombCountRef.current = 3;
    currentLevelRef.current = 1;
    wordsClearedInLevelRef.current = 0;
    
    wordsRef.current = [];
    bulletsRef.current = [];
    particlesRef.current = [];
    explosionsRef.current = [];
    powerUpsRef.current = [];
    bossRef.current = { active: false, name: "BOSS", level: 1, phase: 1, x: 0, y: 0, width: 140, height: 160, hp: 0, maxHp: 100, direction: 1, attackTimer: 0, shake: 0 };
    playerXRef.current = CANVAS_WIDTH / 2;
    targetXRef.current = CANVAS_WIDTH / 2;
    gameTimeRef.current = 0;
    spawnRateRef.current = 1200;
    playerPowerUpsRef.current = { shield: 0 };
    bombEffectRef.current = { active: false, radius: 0, maxRadius: 0 };
    
    onScoreUpdate(0, 0);
    onLivesUpdate(5);
    spawnFloatingText(CANVAS_WIDTH/2, 200, "LEVEL 1", '#fff', 40);
  };

  // --- Spawning Logic ---

  const spawnWave = () => {
    if (wordList.length === 0) return;
    if (bossRef.current.active) return; // Stop spawning during boss

    // Decide Formation based on Level
    const roll = Math.random();
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    const levelMultiplier = 1 + (currentLevelRef.current * 0.1); // Faster each level
    const baseSpeed = (1.0 + (gameTimeRef.current / 40000)) * levelMultiplier;

    if (roll > 0.7) {
        // FORMATION: Grid
        const rows = Math.min(3, currentLevelRef.current + 1); // More rows on higher levels
        const cols = 3;
        const spacingX = randomWord.text.length * 12 + 40;
        const spacingY = 60;
        const totalWidth = cols * spacingX;
        
        let startX = Math.random() * (CANVAS_WIDTH - totalWidth);
        startX = Math.max(20, startX);
        
        for(let r=0; r<rows; r++) {
            for(let c=0; c<cols; c++) {
                if (Math.random() > 0.8) continue; 
                const wWidth = randomWord.text.length * 15 + 20;
                wordsRef.current.push({
                    id: Math.random().toString(36).substr(2, 9),
                    text: randomWord.text,
                    lang: randomWord.lang,
                    x: startX + (c * spacingX),
                    y: -100 - (r * spacingY),
                    initialX: startX + (c * spacingX),
                    width: wWidth,
                    height: 40,
                    speed: baseSpeed, 
                    movement: MovementType.STRAIGHT,
                    active: true,
                });
            }
        }
        spawnFloatingText(startX + totalWidth/2, 100, "WAVE!", '#ffffff', 20);

    } else {
        const spawnCount = Math.floor(Math.random() * currentLevelRef.current) + 1;
        for(let i=0; i<spawnCount; i++) {
             const word = wordList[Math.floor(Math.random() * wordList.length)];
             const width = word.text.length * 15 + 20; 
             const x = Math.random() * (CANVAS_WIDTH - width - 20) + 10;
             let movementType = MovementType.STRAIGHT;
             if (currentLevelRef.current >= 2 && Math.random() > 0.7) movementType = MovementType.SINE;
             if (currentLevelRef.current >= 3 && Math.random() > 0.8) movementType = MovementType.CHASER;

             wordsRef.current.push({
                id: Math.random().toString(36).substr(2, 9),
                text: word.text,
                lang: word.lang,
                x: x,
                y: -50 - (i * 80),
                initialX: x,
                width: width,
                height: 40,
                speed: baseSpeed * (Math.random() * 0.4 + 0.8), 
                movement: movementType,
                active: true,
            });
        }
    }
  };

  const spawnBoss = () => {
    if (bossRef.current.active) return;
    
    // Clear screen
    wordsRef.current.forEach(w => {
        spawnExplosion(w.x + w.width/2, w.y + w.height/2, w.lang === Language.EN ? COLORS.EN : COLORS.ES, 5);
    });
    wordsRef.current = [];

    const level = currentLevelRef.current;
    let name = "BOSS";
    let width = 140;
    let height = 140;
    let hp = 400 * level; // Escalate HP

    if (level === 1) { name = "THE BOOK"; width = 160; height = 200; }
    else if (level === 2) { name = "CLOUD MIND"; width = 180; height = 140; }
    else if (level === 3) { name = "CHAOS FACES"; width = 160; height = 160; }
    else if (level === 4) { name = "THE KING"; width = 140; height = 220; hp = 2500; }

    bossRef.current = {
      active: true,
      name: name, 
      level: level,
      phase: 1,
      x: CANVAS_WIDTH / 2,
      y: -250, 
      width, height,
      hp: hp,
      maxHp: hp,
      direction: 1,
      attackTimer: 0,
      shake: 0
    };
    
    spawnFloatingText(CANVAS_WIDTH/2, 250, `${name} APPROACHES!`, '#ff0000', 35);
  };

  const spawnPowerUp = (x: number, y: number, guaranteed: boolean = false) => {
    // INCREASED DROP RATE: 10% chance
    if (guaranteed || Math.random() < 0.10) {
        powerUpsRef.current.push({
            id: Math.random().toString(),
            x, y, type: PowerUpType.SHIELD, active: true
        });
    }
  };

  const triggerBomb = () => {
    if (bombCountRef.current <= 0) return;
    bombCountRef.current -= 1;
    bombEffectRef.current = { active: true, radius: 10, maxRadius: CANVAS_HEIGHT * 1.5 };
    
    let destroyedCount = 0;
    wordsRef.current.forEach(word => {
        if (word.lang === Language.ES) {
            word.active = false;
            destroyedCount++;
            spawnExplosion(word.x + word.width/2, word.y, COLORS.ES, 10);
        }
    });
    
    if (bossRef.current.active) {
        bossRef.current.hp -= 100;
        bossRef.current.shake = 30;
        spawnFloatingText(bossRef.current.x, bossRef.current.y, "-100", '#facc15', 30);
    }

    spawnFloatingText(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, "BOOM!!!", '#facc15', 60);
  };

  const fire = () => {
    const now = Date.now();
    const fireRate = Math.max(80, 180 - (comboRef.current * 2));
    if (now - lastShotTimeRef.current < fireRate) return; 

    const createBullet = (vx: number, vy: number, angleOffset: number = 0) => ({
      id: Math.random().toString(),
      x: playerXRef.current + (angleOffset * 10),
      y: CANVAS_HEIGHT - 60,
      vx, vy,
      width: 6, height: 20,
      color: COLORS.ACCENT,
      speed: 12,
      active: true,
      isEnemy: false
    });

    const combo = comboRef.current;
    if (combo < 10) {
        bulletsRef.current.push(createBullet(0, 14));
    } else if (combo < 30) {
        bulletsRef.current.push(createBullet(-1, 14, -1));
        bulletsRef.current.push(createBullet(1, 14, 1));
    } else {
        bulletsRef.current.push(createBullet(0, 14));
        bulletsRef.current.push(createBullet(-2, 13, -1));
        bulletsRef.current.push(createBullet(2, 13, 1));
        bulletsRef.current.push(createBullet(-4, 12, -2));
        bulletsRef.current.push(createBullet(4, 12, 2));
    }
    lastShotTimeRef.current = now;
  };

  const bossShoot = () => {
    if (!bossRef.current.active) return;
    const boss = bossRef.current;
    const dx = playerXRef.current - boss.x;
    const dy = (CANVAS_HEIGHT - 50) - boss.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    
    let speed = 6 + boss.level; // Faster bullets on higher levels
    if (boss.phase > 1) speed += 2;
    if (boss.phase > 2) speed += 2;

    const spawnBullet = (offsetX: number = 0, angleOffset: number = 0) => {
        let vx = (dx / dist) * speed;
        let vy = (dy / dist) * speed;
        
        if (angleOffset !== 0) {
            // Simple rotation logic if needed, or just offset position
        }

        bulletsRef.current.push({
            id: Math.random().toString(),
            x: boss.x + offsetX,
            y: boss.y + boss.height/2,
            vx: vx,
            vy: vy,
            width: 20, height: 20,
            color: '#ff0000',
            active: true,
            isEnemy: true
        });
    };
    
    spawnBullet();
    
    // Pattern variation based on boss level
    if (boss.level >= 2 && boss.phase >= 2) {
        spawnBullet(-40);
        spawnBullet(40);
    }
    if (boss.level === 4 && boss.phase === 3) {
        // King Boss Chaos Mode
        spawnBullet(-80);
        spawnBullet(80);
        spawnBullet(0);
    }
  };

  const spawnExplosion = (x: number, y: number, color: string, count: number = 15) => {
    if (assets.explosion) {
        explosionsRef.current.push({
            id: Math.random().toString(),
            x, y,
            life: 0,
            maxLife: assets.explosion.frames * assets.explosion.loopSpeed,
            size: 80 
        });
    }

    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        id: Math.random().toString(),
        x, y,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 12,
        life: 1.0,
        color,
        size: Math.random() * 6 + 2,
      });
    }
  };

  const spawnFloatingText = (x: number, y: number, text: string, color: string, size: number = 20) => {
      particlesRef.current.push({
        id: Math.random().toString(),
        x, y,
        vx: 0, vy: -2,
        life: 2.5, 
        color,
        size: size,
        text: text
      });
  };

  // --- Physics ---

  const updatePhysics = (deltaTime: number) => {
    gameTimeRef.current += deltaTime;
    if (playerPowerUpsRef.current.shield > 0) playerPowerUpsRef.current.shield -= deltaTime;

    // Movement 
    let moveDir = 0;
    if (keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA']) moveDir = -1;
    if (keysPressed.current['ArrowRight'] || keysPressed.current['KeyD']) moveDir = 1;
    
    if (moveDir !== 0) {
      playerXRef.current += moveDir * 10; 
      targetXRef.current = playerXRef.current;
    }
    playerXRef.current = Math.max(40, Math.min(CANVAS_WIDTH - 40, playerXRef.current));

    if (keysPressed.current['Space'] || isPointerDownRef.current) fire();
    if (keysPressed.current['KeyB'] && bombCountRef.current > 0) {
        keysPressed.current['KeyB'] = false; 
        triggerBomb();
    }

    // Spawn Logic: Only spawn if no boss
    const now = Date.now();
    if (!bossRef.current.active && now - lastSpawnTimeRef.current > spawnRateRef.current) {
      spawnWave();
      lastSpawnTimeRef.current = now;
      spawnRateRef.current = Math.max(900, 1200 - (gameTimeRef.current / 50)); 
    }

    // TRIGGER BOSS: Check score threshold for current level
    const wordsPerLevel = 20; // Need to clear approx 20 words to trigger boss
    const triggerScore = currentLevelRef.current * 2500; // 2500, 5000, 7500...
    
    if (!bossRef.current.active && scoreRef.current > triggerScore && scoreRef.current > (currentLevelRef.current -1) * 2500) {
        // Simple check: If score is high enough for the current level, trigger boss
        // To prevent instant re-trigger, we rely on the level increment logic in damageBoss
        spawnBoss();
    }

    // --- Entity Updates ---
    wordsRef.current.forEach(word => {
      word.y += word.speed;
      if (word.movement === MovementType.SINE) word.x = word.initialX + Math.sin(word.y * 0.03) * 50;
      else if (word.movement === MovementType.CHASER) {
          if (word.x < playerXRef.current) word.x += 0.8;
          if (word.x > playerXRef.current) word.x -= 0.8;
      }

      const px = playerXRef.current;
      const py = CANVAS_HEIGHT - 60;
      // Hitbox
      if (
          word.active &&
          Math.abs(word.x + word.width/2 - px) < (word.width/2 + 20) &&
          Math.abs(word.y + word.height/2 - py) < (word.height/2 + 20)
      ) {
          word.active = false;
          takeDamage();
          spawnExplosion(px, py, '#ff0000');
          spawnFloatingText(px, py - 50, "CRASH!", '#fff');
      }
      if (word.y > CANVAS_HEIGHT) word.active = false;
    });

    if (bossRef.current.active) {
      const boss = bossRef.current;
      if (boss.y < 150) boss.y += 2; // Entrance
      
      const hpPercent = boss.hp / boss.maxHp;
      if (hpPercent < 0.3 && boss.phase < 3) {
          boss.phase = 3;
          spawnFloatingText(boss.x, boss.y, "MAX RAGE!", '#ef4444', 40);
      } else if (hpPercent < 0.6 && boss.phase < 2) {
          boss.phase = 2;
          spawnFloatingText(boss.x, boss.y, "PHASE 2", '#facc15', 30);
      }

      let moveSpeed = 2 + boss.level;
      if (boss.phase === 2) moveSpeed += 2;
      if (boss.phase === 3) moveSpeed += 3;

      boss.x += boss.direction * moveSpeed;
      if (boss.x < 80 || boss.x > CANVAS_WIDTH - 80) boss.direction *= -1;
      
      let attackCooldown = 800 - (boss.level * 100);
      if (boss.phase === 2) attackCooldown -= 100;
      if (boss.phase === 3) attackCooldown -= 100;
      attackCooldown = Math.max(200, attackCooldown);

      boss.attackTimer += deltaTime;
      if (boss.attackTimer > attackCooldown) { bossShoot(); boss.attackTimer = 0; }
      
      if (boss.shake > 0) boss.shake *= 0.8;

      const px = playerXRef.current;
      const py = CANVAS_HEIGHT - 60;
       if (Math.abs(boss.x - px) < (boss.width/2 + 20) && Math.abs(boss.y - py) < (boss.height/2 + 20)) {
          takeDamage(); boss.y -= 30;
      }
    }

    bulletsRef.current.forEach(bullet => {
      if (bullet.isEnemy) {
          bullet.x += bullet.vx;
          bullet.y += bullet.vy;
          const px = playerXRef.current;
          const py = CANVAS_HEIGHT - 60;
          if (bullet.active && Math.abs(bullet.x - px) < 25 && Math.abs(bullet.y - py) < 25) {
              bullet.active = false; takeDamage(); spawnExplosion(px, py, '#ff0000');
          }
      } else {
          bullet.y -= bullet.vy; bullet.x += bullet.vx;
      }
      if (bullet.y < -50 || bullet.y > CANVAS_HEIGHT + 50 || bullet.x < -50 || bullet.x > CANVAS_WIDTH + 50) bullet.active = false;
    });

    if (bombEffectRef.current.active) {
        bombEffectRef.current.radius += 40;
        if (bombEffectRef.current.radius > bombEffectRef.current.maxRadius) bombEffectRef.current.active = false;
    }

    powerUpsRef.current.forEach(p => {
      p.y += 4;
      const dx = p.x - playerXRef.current;
      const dy = p.y - (CANVAS_HEIGHT - 60);
      if (Math.sqrt(dx*dx + dy*dy) < 50) { 
        p.active = false; activatePowerUp(p.type);
      }
      if (p.y > CANVAS_HEIGHT) p.active = false;
    });

    particlesRef.current.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.life -= 0.02;
      if (!p.text) p.size *= 0.90; 
      else p.y -= 1; 
    });

    explosionsRef.current.forEach(e => {
        e.life += deltaTime;
    });

    // Collision Bullets
    bulletsRef.current.filter(b => b.active && !b.isEnemy).forEach(bullet => {
      if (bossRef.current.active) {
        const boss = bossRef.current;
        if (bullet.x > boss.x - boss.width/2 && bullet.x < boss.x + boss.width/2 && bullet.y > boss.y - boss.height/2 && bullet.y < boss.y + boss.height/2) {
          bullet.active = false; damageBoss();
        }
      }
      wordsRef.current.filter(w => w.active).forEach(word => {
        if (bullet.x < word.x + word.width && bullet.x + bullet.width > word.x && bullet.y < word.y + word.height && bullet.y + bullet.height > word.y) {
          bullet.active = false; word.active = false; handleWordHit(word);
        }
      });
    });

    cleanup();
    if (livesRef.current <= 0) onGameOver(scoreRef.current, false);
  };

  const cleanup = () => {
    wordsRef.current = wordsRef.current.filter(w => w.active);
    bulletsRef.current = bulletsRef.current.filter(b => b.active);
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    explosionsRef.current = explosionsRef.current.filter(e => e.life < e.maxLife);
    powerUpsRef.current = powerUpsRef.current.filter(p => p.active);
    if (bossRef.current.active && bossRef.current.hp <= 0) bossRef.current.active = false;
  };

  const takeDamage = () => {
    if (playerPowerUpsRef.current.shield > 0) return; 
    livesRef.current -= 1; 
    comboRef.current = Math.floor(comboRef.current * 0.7); 
    onLivesUpdate(livesRef.current); onScoreUpdate(scoreRef.current, comboRef.current);
    spawnExplosion(playerXRef.current, CANVAS_HEIGHT-60, '#ff0000', 25);
  };

  const activatePowerUp = (type: PowerUpType) => {
    if (type === PowerUpType.SHIELD) {
        playerPowerUpsRef.current.shield = 10000;
        spawnFloatingText(playerXRef.current, CANVAS_HEIGHT - 100, "SHIELD UP!", '#3b82f6', 20);
    }
  };

  const damageBoss = () => {
    const boss = bossRef.current;
    boss.hp -= 5;
    boss.shake = 10;
    
    spawnExplosion(boss.x + (Math.random()-0.5)*100, boss.y + (Math.random()-0.5)*100, '#ffaa00', 2);
    if (boss.hp <= 0) {
      boss.active = false; 
      scoreRef.current += 5000;
      spawnExplosion(boss.x, boss.y, '#ffffff', 80); 
      spawnPowerUp(boss.x, boss.y, true);
      
      // LEVEL UP LOGIC
      if (currentLevelRef.current < 4) {
          currentLevelRef.current += 1;
          spawnFloatingText(CANVAS_WIDTH/2, CANVAS_HEIGHT/2, `LEVEL ${currentLevelRef.current}`, '#facc15', 50);
      } else {
          // VICTORY
          onGameOver(scoreRef.current, true);
      }
      onScoreUpdate(scoreRef.current, comboRef.current);
    }
  };

  const handleWordHit = (word: WordEntity) => {
    let correct = false;
    if (mode === GameMode.ENGLISH_ONLY && word.lang === Language.EN) correct = true;

    if (correct) {
      comboRef.current += 1;
      
      if (comboRef.current > 0 && comboRef.current % 10 === 0) {
          bombCountRef.current++;
          spawnFloatingText(playerXRef.current, CANVAS_HEIGHT-100, "+1 BOMB", '#facc15', 25);
      }

      spawnPowerUp(word.x, word.y);

      const multiplier = Math.floor(comboRef.current / 10) + 1;
      scoreRef.current += 100 * multiplier;
      spawnExplosion(word.x + word.width / 2, word.y + word.height / 2, COLORS.EN);
    } else {
      comboRef.current = Math.max(0, comboRef.current - 5);
      scoreRef.current = Math.max(0, scoreRef.current - 500);
      spawnExplosion(word.x + word.width / 2, word.y + word.height / 2, COLORS.ES);
      spawnFloatingText(word.x, word.y, "MISS!", '#ef4444', 20);
    }
    onScoreUpdate(scoreRef.current, comboRef.current);
  };

  // --- Rendering Helpers ---

  const drawSprite = (
    ctx: CanvasRenderingContext2D, 
    sprite: SpriteData | null, 
    x: number, 
    y: number, 
    width: number, 
    height: number,
    rotation: number = 0,
    overrideFrameIndex?: number
  ) => {
    if (!sprite) return;

    let frameIndex = 0;
    if (overrideFrameIndex !== undefined) {
        frameIndex = overrideFrameIndex % sprite.frames;
    } else if (sprite.frames > 1 && sprite.loopSpeed > 0) {
        const totalDuration = sprite.frames * sprite.loopSpeed;
        const timeInCycle = gameTimeRef.current % totalDuration;
        frameIndex = Math.floor(timeInCycle / sprite.loopSpeed);
    }

    const sx = frameIndex * sprite.frameWidth;
    
    ctx.save();
    ctx.translate(x, y);
    if (rotation !== 0) ctx.rotate(rotation);
    
    ctx.drawImage(
        sprite.img,
        sx, 0, sprite.frameWidth, sprite.img.height,
        -width/2, -height/2, width, height
    );
    
    ctx.restore();
  };

  const drawBossHUD = (ctx: CanvasRenderingContext2D, boss: BossEntity) => {
      if (!boss.active) return;

      const barWidth = CANVAS_WIDTH * 0.8;
      const barHeight = 25;
      const x = (CANVAS_WIDTH - barWidth) / 2;
      const y = 60; 
      const hpPercent = Math.max(0, boss.hp / boss.maxHp);
      
      // Bar
      ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.roundRect(x, y, barWidth, barHeight, 8); ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.stroke();
      let hpColor = '#22c55e'; if (hpPercent < 0.5) hpColor = '#eab308'; if (hpPercent < 0.25) hpColor = '#ef4444';
      ctx.fillStyle = hpColor; ctx.beginPath(); ctx.roundRect(x, y, barWidth * hpPercent, barHeight, 8); ctx.fill();

      // Shake
      const shakeX = (Math.random() - 0.5) * boss.shake;
      const shakeY = (Math.random() - 0.5) * boss.shake;

      // Icon Box
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.rect(x - 20 + shakeX, y - 10 + shakeY, 60, 60); ctx.fill();
      ctx.lineWidth = 3; ctx.stroke(); 
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x - 20 + shakeX, y - 10 + shakeY, 60, 60);

      // Draw Icon based on Boss Level
      let bossSprite = assets.boss1;
      if (boss.level === 2) bossSprite = assets.boss2;
      if (boss.level === 3) bossSprite = assets.boss3;
      if (boss.level === 4) bossSprite = assets.boss4;

      if (bossSprite) {
          drawSprite(ctx, bossSprite, x + 10 + shakeX, y + 20 + shakeY, 50, 50);
      } else {
          ctx.fillStyle = '#ef4444'; ctx.fillText("👹", x + 10 + shakeX, y + 25 + shakeY);
      }

      // Text
      ctx.font = 'bold 20px "Orbitron"'; ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.shadowColor = '#000'; ctx.shadowBlur = 4;
      ctx.fillText(boss.name, x + 50, y - 10);
      ctx.font = 'bold 14px "Orbitron"'; ctx.fillStyle = '#facc15';
      ctx.fillText(`LEVEL ${boss.level}`, x + barWidth - 70, y - 10);
      ctx.shadowBlur = 0;
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    backgroundYRef.current += 4; 
    const bgOffset = backgroundYRef.current % 40;
    
    ctx.fillStyle = COLORS.BG; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1; ctx.beginPath();
    for(let x=0; x<CANVAS_WIDTH; x+=40) { ctx.moveTo(x,0); ctx.lineTo(x, CANVAS_HEIGHT); }
    for(let y=bgOffset; y<CANVAS_HEIGHT; y+=40) { ctx.moveTo(0,y); ctx.lineTo(CANVAS_WIDTH, y); }
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    for(let i=0; i<60; i++) {
        const speed = (i % 5) + 2;
        const starX = (Math.sin(i * 132.1) * 43758.5453 * 100) % CANVAS_WIDTH;
        const starY = ((gameTimeRef.current * (0.2 * speed) + i * 40) % CANVAS_HEIGHT);
        ctx.globalAlpha = Math.random() * 0.5 + 0.3; ctx.fillRect(Math.abs(starX), starY, 2, speed * 4);
    }
    ctx.globalAlpha = 1.0;

    // PowerUps
    powerUpsRef.current.forEach(p => {
      if (assets.iconShield && p.type === PowerUpType.SHIELD) {
          drawSprite(ctx, assets.iconShield, p.x, p.y, 40, 40);
      } else {
          ctx.fillStyle = '#3b82f6'; ctx.beginPath(); ctx.arc(p.x, p.y, 18, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText("🛡️", p.x, p.y+6);
      }
    });

    // Bomb Effect
    if (bombEffectRef.current.active) {
        const { radius } = bombEffectRef.current;
        ctx.beginPath(); ctx.arc(playerXRef.current, CANVAS_HEIGHT - 60, radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 15; ctx.globalAlpha = 1 - (radius / bombEffectRef.current.maxRadius); ctx.stroke();
        ctx.globalAlpha = 1.0;
    }

    // Boss Drawing
    if (bossRef.current.active) {
      const boss = bossRef.current;
      const shakeX = (Math.random() - 0.5) * boss.shake;
      const shakeY = (Math.random() - 0.5) * boss.shake;
      
      let bossSprite = assets.boss1;
      if (boss.level === 2) bossSprite = assets.boss2;
      if (boss.level === 3) bossSprite = assets.boss3;
      if (boss.level === 4) bossSprite = assets.boss4;

      if (bossSprite) {
         drawSprite(ctx, bossSprite, boss.x + shakeX, boss.y + shakeY, boss.width, boss.height);
      } else {
         ctx.fillStyle = '#ef4444'; ctx.fillRect(boss.x - boss.width/2 + shakeX, boss.y - boss.height/2 + shakeY, boss.width, boss.height);
         ctx.fillStyle = '#fff'; ctx.fillText("BOSS", boss.x + shakeX, boss.y + shakeY);
      }
    }

    // Words Drawing - REVERTED TO BOXES (NEON STYLE)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = FONTS.WORD;
    wordsRef.current.forEach(word => {
      const color = word.lang === Language.EN ? COLORS.EN : COLORS.ES;
      
      // Box Background
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)'; 
      ctx.fillRect(word.x, word.y, word.width, word.height);
      
      // Neon Border
      ctx.shadowBlur = 10; ctx.shadowColor = color;
      ctx.strokeStyle = color; ctx.lineWidth = 2; 
      ctx.strokeRect(word.x, word.y, word.width, word.height);
      ctx.shadowBlur = 0;
      
      // Text
      ctx.fillStyle = color; 
      ctx.fillText(word.text, word.x + word.width / 2, word.y + word.height / 2);
    });

    // Sprite Explosions
    explosionsRef.current.forEach(e => {
        if (assets.explosion) {
            const frameCount = assets.explosion.frames;
            const currentFrame = Math.floor((e.life / e.maxLife) * frameCount);
            if (currentFrame < frameCount) {
                drawSprite(ctx, assets.explosion, e.x, e.y, e.size, e.size, 0, currentFrame);
            }
        }
    });

    particlesRef.current.forEach(p => {
      ctx.globalAlpha = p.life;
      if (p.text) {
          ctx.font = 'bold 24px "Orbitron"'; ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y);
      } else {
          ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.globalAlpha = 1.0;

    // Bullets
    bulletsRef.current.forEach(bullet => {
      if (bullet.isEnemy) {
          if (assets.bulletBoss) {
              drawSprite(ctx, assets.bulletBoss, bullet.x, bullet.y, 20, 20);
          } else {
              ctx.font = 'bold 24px monospace'; ctx.fillStyle = '#ff4444'; ctx.fillText("Ж", bullet.x, bullet.y);
          }
      } else {
          if (assets.bulletPlayer) {
              const angle = Math.atan2(bullet.vy, bullet.vx) + Math.PI/2;
              drawSprite(ctx, assets.bulletPlayer, bullet.x, bullet.y, 10, 20, angle);
          } else {
              ctx.fillStyle = bullet.color; ctx.shadowBlur = 15; ctx.shadowColor = bullet.color;
              ctx.fillRect(bullet.x - bullet.width/2, bullet.y, bullet.width, bullet.height); ctx.shadowBlur = 0;
          }
      }
    });

    // Player
    const px = playerXRef.current;
    const py = CANVAS_HEIGHT - 60;
    
    if (playerPowerUpsRef.current.shield > 0) {
      ctx.save(); ctx.translate(px, py);
      ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI*2); ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 4;
      ctx.globalAlpha = 0.6 + Math.sin(gameTimeRef.current/80)*0.3; ctx.stroke(); ctx.globalAlpha = 1.0;
      ctx.restore();
    }

    if (assets.player) {
       drawSprite(ctx, assets.player, px, py, 75, 90); 
    } else {
       ctx.save(); ctx.translate(px, py);
       ctx.fillStyle = COLORS.ACCENT; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(-20, 20); ctx.lineTo(20, 20); ctx.fill();
       ctx.restore();
    }
    
    // HUD Bomb Icon
    if (bombCountRef.current > 0) {
        if (assets.iconBomb) {
            drawSprite(ctx, assets.iconBomb, 20, 45, 40, 40);
            ctx.font = 'bold 20px "Orbitron"'; ctx.fillStyle = '#facc15'; ctx.textAlign = 'left'; ctx.fillText(`x${bombCountRef.current}`, 45, 52);
        } else {
            ctx.font = 'bold 16px "Orbitron"'; ctx.fillStyle = '#facc15'; ctx.textAlign = 'left'; ctx.fillText(`[B] BOMB x${bombCountRef.current}`, 10, 45);
        }
    }

    drawBossHUD(ctx, bossRef.current);
  };

  const gameLoop = (time: number) => {
    if (!isPlaying) return;
    updatePhysics(16.67);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
    frameIdRef.current = requestAnimationFrame(gameLoop);
  };
  const handlePointerMove = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    targetXRef.current = (e.clientX - rect.left) * scaleX;
    playerXRef.current += (targetXRef.current - playerXRef.current) * 0.4;
  };
  const handleContextMenu = (e: React.MouseEvent) => { e.preventDefault(); triggerBomb(); };

  return (
    <div className="relative w-full h-full flex justify-center items-center bg-gray-900 focus:outline-none" tabIndex={0}>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="w-full h-full max-w-[600px] max-h-[800px] object-contain cursor-crosshair touch-none"
        onPointerMove={handlePointerMove}
        onPointerDown={(e) => { isPointerDownRef.current = true; handlePointerMove(e); }}
        onPointerUp={() => isPointerDownRef.current = false}
        onContextMenu={handleContextMenu}
      />
    </div>
  );
};

export default GameCanvas;