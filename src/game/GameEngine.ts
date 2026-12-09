import { LevelData, PlayerStats } from '../types/game';
import { InputManager } from '../game/InputManager';
import { Camera } from '../game/Camera';
import { ParticleSystem } from '../game/ParticleSystem';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { Collectible } from '../entities/Collectible';
import { Hazard } from '../entities/Hazard';
import { Projectile } from '../entities/Projectile';
import { Physics, AABB } from '../game/Physics';
import { audioManager } from '../game/AudioManager';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private levelData: LevelData;
  private inputManager: InputManager;
  private camera: Camera;
  private particleSystem: ParticleSystem;
  private player: Player;
  private enemies: Enemy[] = [];
  private boss: Boss | null = null;
  private collectibles: Collectible[] = [];
  private hazards: Hazard[] = [];
  private projectiles: Projectile[] = [];
  private stats: PlayerStats;
  private animationFrameId: number = 0;
  private isRunning: boolean = false;
  private onGameOver: () => void;
  private onVictory: () => void;
  private onStatsUpdate: (stats: PlayerStats, bossHealth?: { current: number; max: number; name: string }) => void;

  constructor(
    canvas: HTMLCanvasElement,
    levelData: LevelData,
    inputManager: InputManager,
    onGameOver: () => void,
    onVictory: () => void,
    onStatsUpdate: (stats: PlayerStats, bossHealth?: { current: number; max: number; name: string }) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.levelData = levelData;
    this.inputManager = inputManager;
    this.onGameOver = onGameOver;
    this.onVictory = onVictory;
    this.onStatsUpdate = onStatsUpdate;

    this.camera = new Camera(canvas.width, canvas.height);
    this.particleSystem = new ParticleSystem();

    this.player = new Player(levelData.playerStart.x, levelData.playerStart.y);

    this.stats = {
      health: 3,
      maxHealth: 3,
      lives: 3,
      score: 0,
      coins: 0,
      crystalsCollected: 0,
    };

    // Initialize entities from levelData
    this.enemies = levelData.enemies.map((e) => new Enemy(e));
    if (levelData.boss) {
      this.boss = new Boss(levelData.boss);
    }
    this.collectibles = levelData.collectibles.map((c) => new Collectible(c));
    this.hazards = levelData.hazards.map((h) => new Hazard(h));
  }

  public start() {
    this.isRunning = true;
    this.loop();
  }

  public stop() {
    this.isRunning = false;
    cancelAnimationFrame(this.animationFrameId);
  }

  private loop = () => {
    if (!this.isRunning) return;

    this.update();
    this.render();

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  private update() {
    this.inputManager.update();
    const input = this.inputManager.getState();

    // Resize canvas dynamically if needed
    if (this.canvas.width !== window.innerWidth || this.canvas.height !== window.innerHeight) {
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
      this.camera.width = this.canvas.width;
      this.camera.height = this.canvas.height;
    }

    const platformAABBs: AABB[] = this.levelData.platforms.map((p) => ({
      x: p.x,
      y: p.y,
      width: p.width,
      height: p.height,
    }));

    // Update Player
    this.player.update(input, platformAABBs);

    // Shuriken throwing
    if (input.shurikenPressed) {
      this.projectiles.push(
        new Projectile(
          this.player.facing === 'right' ? this.player.x + 28 : this.player.x - 16,
          this.player.y + 12,
          this.player.facing
        )
      );
      audioManager.playShuriken();
    }

    // Camera follow player
    this.camera.follow(
      this.player.x + this.player.width / 2,
      this.player.y + this.player.height / 2,
      this.levelData.width,
      this.levelData.height
    );

    // Update Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.update();
      // Check collision with enemies / boss
      for (const enemy of this.enemies) {
        if (enemy.isAlive && Physics.checkCollision(proj, enemy)) {
          proj.isAlive = false;
          const died = enemy.takeDamage(2);
          this.particleSystem.emit(enemy.x + 16, enemy.y + 16, '#f59e0b', 8);
          if (died) this.stats.score += 200;
        }
      }
      if (this.boss && this.boss.isAlive && Physics.checkCollision(proj, this.boss)) {
        proj.isAlive = false;
        const died = this.boss.takeDamage(2);
        this.camera.shake(10, 4);
        this.particleSystem.emit(this.boss.x + 32, this.boss.y + 32, '#ef4444', 12);
        if (died) {
          this.stats.score += 1000;
          audioManager.playCrystal();
        }
      }
      if (!proj.isAlive || proj.x < 0 || proj.x > this.levelData.width) {
        this.projectiles.splice(i, 1);
      }
    }

    // Update Enemies
    for (const enemy of this.enemies) {
      enemy.update(platformAABBs, this.player.x, this.player.y);
      if (enemy.isAlive && Physics.checkCollision(this.player, enemy)) {
        // Check if player is falling on top
        if (this.player.vy > 0 && this.player.y + this.player.height - 12 < enemy.y + 10) {
          enemy.takeDamage(4);
          this.player.vy = -8; // bounce
          this.stats.score += 150;
          audioManager.playHit();
          this.particleSystem.emit(enemy.x + 16, enemy.y + 16, '#10b981', 6);
        } else {
          const hurt = this.player.hit();
          if (hurt) {
            this.stats.health--;
            if (this.stats.health <= 0) {
              this.onGameOver();
            }
          }
        }
      }
    }

    // Update Boss
    if (this.boss && this.boss.isAlive) {
      this.boss.update(platformAABBs, this.player.x);
      if (Physics.checkCollision(this.player, this.boss)) {
        const hurt = this.player.hit();
        if (hurt) {
          this.stats.health--;
          if (this.stats.health <= 0) {
            this.onGameOver();
          }
        }
      }
    }

    // Update Collectibles
    for (const col of this.collectibles) {
      col.update();
      if (!col.isCollected && Physics.checkCollision(this.player, col)) {
        col.isCollected = true;
        if (col.type === 'coin') {
          this.stats.coins += 1;
          this.stats.score += 50;
          audioManager.playCoin();
        } else if (col.type === 'gem') {
          this.stats.coins += 5;
          this.stats.score += 200;
          audioManager.playGem();
        } else if (col.type === 'crystal') {
          this.stats.crystalsCollected += 1;
          this.stats.score += 1000;
          audioManager.playCrystal();
        } else if (col.type === 'heart') {
          if (this.stats.health < this.stats.maxHealth) {
            this.stats.health++;
          }
          audioManager.playGem();
        }
        this.particleSystem.emit(col.x + 12, col.y + 12, '#fbbf24', 8);
      }
    }

    // Update Hazards
    for (const haz of this.hazards) {
      if (Physics.checkCollision(this.player, haz)) {
        const hurt = this.player.hit();
        if (hurt) {
          this.stats.health--;
          if (this.stats.health <= 0) {
            this.onGameOver();
          }
        }
      }
    }

    // Check level exit door or boss defeat victory
    const door = this.levelData.exitDoor;
    const bossDefeated = !this.boss || !this.boss.isAlive;
    if (Physics.checkCollision(this.player, door) && bossDefeated) {
      this.stop();
      this.onVictory();
    }

    // Check if player falls off the world bottom
    if (this.player.y > this.levelData.height + 100) {
      this.stats.health = 0;
      this.onGameOver();
    }

    // Update particles
    this.particleSystem.update();

    // Callback HUD stats update
    const bossInfo = this.boss ? { current: this.boss.health, max: this.boss.maxHealth, name: this.boss.type.replace('_', ' ') } : undefined;
    this.onStatsUpdate(this.stats, bossInfo);
  }

  private render() {
    const ctx = this.ctx;
    const camX = this.camera.x;
    const camY = this.camera.y;

    // Clear background with theme sky gradient
    const theme = this.levelData.theme;
    const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
    if (theme === 'bamboo') {
      gradient.addColorStop(0, '#064e3b');
      gradient.addColorStop(1, '#022c22');
    } else if (theme === 'village') {
      gradient.addColorStop(0, '#78350f');
      gradient.addColorStop(1, '#451a03');
    } else if (theme === 'snow') {
      gradient.addColorStop(0, '#164e63');
      gradient.addColorStop(1, '#082f49');
    } else if (theme === 'lava') {
      gradient.addColorStop(0, '#7f1d1d');
      gradient.addColorStop(1, '#450a0a');
    } else {
      gradient.addColorStop(0, '#31105c');
      gradient.addColorStop(1, '#0f051d');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Parallax background elements (mountains / trees)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fillRect((0 - camX * 0.3) % this.canvas.width, this.canvas.height - 300, 300, 300);
    ctx.fillRect((400 - camX * 0.3) % this.canvas.width, this.canvas.height - 350, 350, 350);

    // Draw Platforms
    for (const plat of this.levelData.platforms) {
      const rx = Math.floor(plat.x - camX);
      const ry = Math.floor(plat.y - camY);

      if (rx + plat.width < 0 || rx > this.canvas.width) continue;

      if (theme === 'bamboo') {
        ctx.fillStyle = '#047857';
        ctx.fillRect(rx, ry, plat.width, plat.height);
        ctx.fillStyle = '#065f46';
        ctx.fillRect(rx, ry, plat.width, 6);
      } else if (theme === 'village') {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(rx, ry, plat.width, plat.height);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(rx, ry, plat.width, 6);
      } else if (theme === 'snow') {
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(rx, ry, plat.width, plat.height);
        ctx.fillStyle = '#e0f2fe'; // snow top
        ctx.fillRect(rx, ry, plat.width, 6);
      } else if (theme === 'lava') {
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(rx, ry, plat.width, plat.height);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(rx, ry, plat.width, 6);
      } else {
        ctx.fillStyle = '#581c87';
        ctx.fillRect(rx, ry, plat.width, plat.height);
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(rx, ry, plat.width, 6);
      }
    }

    // Draw Exit Door / Portal
    const door = this.levelData.exitDoor;
    const drx = Math.floor(door.x - camX);
    const dry = Math.floor(door.y - camY);
    const bossAlive = this.boss && this.boss.isAlive;
    ctx.fillStyle = bossAlive ? '#334155' : '#f59e0b';
    ctx.fillRect(drx, dry, door.width, door.height);
    ctx.fillStyle = bossAlive ? '#1e293b' : '#fbbf24';
    ctx.fillRect(drx + 6, dry + 6, door.width - 12, door.height - 12);

    // Draw Hazards
    for (const haz of this.hazards) {
      haz.draw(ctx, camX, camY);
    }

    // Draw Collectibles
    for (const col of this.collectibles) {
      col.draw(ctx, camX, camY);
    }

    // Draw Enemies
    for (const enemy of this.enemies) {
      enemy.draw(ctx, camX, camY);
    }

    // Draw Boss
    if (this.boss) {
      this.boss.draw(ctx, camX, camY);
    }

    // Draw Projectiles
    for (const proj of this.projectiles) {
      proj.draw(ctx, camX, camY);
    }

    // Draw Player
    this.player.draw(ctx, camX, camY);

    // Draw Particles
    this.particleSystem.draw(ctx, camX, camY);
  }
}
