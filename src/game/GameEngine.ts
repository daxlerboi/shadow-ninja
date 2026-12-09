import { LevelData, PlayerStats, UpgradeLevels, GameSettings } from '../types/game';
import { InputManager } from '../game/InputManager';
import { Camera } from '../game/Camera';
import { ParticleSystem } from '../game/ParticleSystem';
import { Renderer } from '../game/Renderer';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Boss } from '../entities/Boss';
import { Collectible } from '../entities/Collectible';
import { Hazard } from '../entities/Hazard';
import { Destructible } from '../entities/Destructible';
import { Projectile } from '../entities/Projectile';
import { Physics, PlatformInstance } from '../game/Physics';
import { audioManager } from '../game/AudioManager';

interface CheckpointState {
  x: number;
  y: number;
  activated: boolean;
}

const VIRTUAL_HEIGHT = 540;

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private levelData: LevelData;
  private inputManager: InputManager;
  private camera: Camera;
  private particleSystem: ParticleSystem;
  private renderer: Renderer;
  private player: Player;
  private platforms: PlatformInstance[] = [];
  private enemies: Enemy[] = [];
  private boss: Boss | null = null;
  private collectibles: Collectible[] = [];
  private hazards: Hazard[] = [];
  private destructibles: Destructible[] = [];
  private projectiles: Projectile[] = [];
  private checkpoints: CheckpointState[] = [];
  private activeRespawn: { x: number; y: number };

  private viewWidth: number = 960;
  private viewHeight: number = VIRTUAL_HEIGHT;
  private renderScale: number = 1;
  private graphicsQuality: GameSettings['graphicsQuality'] = 'high';

  private stats: PlayerStats;
  private upgrades: UpgradeLevels;
  private animationFrameId: number = 0;
  private isRunning: boolean = false;
  private lastTimestamp: number = 0;
  private hitstopTimer: number = 0;
  private comboResetTimer: number = 0;
  private respawnDelayTimer: number = 0;
  private hudSyncCounter: number = 0;

  private handleResize = () => {
    this.resizeCanvas();
    if (!this.isRunning) this.render();
  };

  private onPauseRequested: () => void;
  private onGameOver: () => void;
  private onVictory: (finalStats: PlayerStats) => void;
  private onStatsUpdate: (stats: PlayerStats, bossHealth?: { current: number; max: number; name: string }) => void;

  constructor(
    canvas: HTMLCanvasElement,
    levelData: LevelData,
    inputManager: InputManager,
    upgrades: UpgradeLevels,
    graphicsQuality: GameSettings['graphicsQuality'],
    onPauseRequested: () => void,
    onGameOver: () => void,
    onVictory: (finalStats: PlayerStats) => void,
    onStatsUpdate: (stats: PlayerStats, bossHealth?: { current: number; max: number; name: string }) => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.levelData = levelData;
    this.inputManager = inputManager;
    this.upgrades = upgrades;
    this.graphicsQuality = graphicsQuality;
    this.onPauseRequested = onPauseRequested;
    this.onGameOver = onGameOver;
    this.onVictory = onVictory;
    this.onStatsUpdate = onStatsUpdate;

    this.resizeCanvas();
    this.camera = new Camera(this.viewWidth, this.viewHeight);
    this.particleSystem = new ParticleSystem();
    this.renderer = new Renderer();

    this.player = new Player(levelData.playerStart.x, levelData.playerStart.y, upgrades);
    this.activeRespawn = { x: levelData.playerStart.x, y: levelData.playerStart.y };
    this.camera.snapTo(this.player.x, this.player.y, levelData.width, levelData.height);

    const maxHealth = 2 + upgrades.vitalityLevel;
    const totalScrolls = levelData.collectibles.filter((c) => c.type === 'scroll').length;

    this.stats = {
      health: maxHealth,
      maxHealth,
      lives: 3,
      score: 0,
      coins: 0,
      scrollsFound: 0,
      totalScrolls,
      crystalsCollected: 0,
      guardiansRescued: 0,
      dashCooldownRatio: 0,
      shurikenCooldownRatio: 0,
      comboCount: 0,
    };

    this.platforms = levelData.platforms.map((p) => ({
      x: p.x,
      y: p.y,
      width: p.width,
      height: p.height,
      type: p.type,
      baseX: p.x,
      baseY: p.y,
      dx: 0,
      dy: 0,
      moveRange: p.moveRange,
      phase: 0,
      visible: true,
      fallingState: 'idle',
      fallTimer: 0,
      shakeX: 0,
      cycleTimer: p.cycleOffset ?? 0,
    }));

    this.enemies = levelData.enemies.map((e) => new Enemy(e));
    if (levelData.boss) {
      this.boss = new Boss(levelData.boss);
    }
    this.collectibles = levelData.collectibles.map((c) => new Collectible(c));
    this.hazards = levelData.hazards.map((h) => new Hazard(h));
    this.destructibles = levelData.destructibles.map((d) => new Destructible(d));
    this.checkpoints = levelData.checkpoints.map((cp) => ({ x: cp.x, y: cp.y, activated: false }));

    this.pushHudStats();
  }

  public setGraphicsQuality(quality: GameSettings['graphicsQuality']) {
    if (this.graphicsQuality === quality) return;
    this.graphicsQuality = quality;
    this.resizeCanvas();
    if (!this.isRunning) this.render();
  }

  private resizeCanvas() {
    const canvasRect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(320, canvasRect.width || window.innerWidth);
    const cssH = Math.max(240, canvasRect.height || window.innerHeight);
    const rawDpr = window.devicePixelRatio || 1;
    const dprCap = this.graphicsQuality === 'low' ? 1 : this.graphicsQuality === 'medium' ? 1.35 : 2;
    const dpr = Math.min(rawDpr, dprCap);

    const targetPixelW = Math.floor(cssW * dpr);
    const targetPixelH = Math.floor(cssH * dpr);

    if (this.canvas.width !== targetPixelW || this.canvas.height !== targetPixelH) {
      this.canvas.width = targetPixelW;
      this.canvas.height = targetPixelH;
    }

    // Virtual height keeps vertical world framing consistent across Android phones & 1440p desktops
    this.viewHeight = VIRTUAL_HEIGHT;
    this.viewWidth = Math.max(480, Math.round((cssW / cssH) * VIRTUAL_HEIGHT));
    this.renderScale = targetPixelH / VIRTUAL_HEIGHT;

    if (this.camera) {
      this.camera.width = this.viewWidth;
      this.camera.height = this.viewHeight;
    }
  }

  public start() {
    if (this.isRunning) return;
    this.resizeCanvas();
    window.addEventListener('resize', this.handleResize);
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  public stop() {
    this.isRunning = false;
    window.removeEventListener('resize', this.handleResize);
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = 0;
    }
  }

  /** Fully release browser resources when this engine will never be resumed. */
  public dispose() {
    this.stop();
  }

  private loop = (timestamp: number) => {
    if (!this.isRunning) return;

    const rawDt = Math.max(0, timestamp - this.lastTimestamp);
    this.lastTimestamp = timestamp;
    // Normalized to 60fps, safely clamped so 30fps works smoothly and tab switches never jump
    const dtScale = Math.min(2.2, Math.max(0.25, rawDt / 16.667));

    this.update(dtScale);
    this.render();

    if (this.isRunning) {
      this.animationFrameId = requestAnimationFrame(this.loop);
    }
  };

  private updatePlatforms(dtScale: number) {
    for (const plat of this.platforms) {
      plat.dx = 0;
      plat.dy = 0;

      if (plat.type === 'moving' && plat.moveRange) {
        const prevX = plat.x;
        const prevY = plat.y;
        plat.phase += 0.028 * plat.moveRange.speed * dtScale;
        plat.x = plat.baseX + Math.sin(plat.phase) * plat.moveRange.dx;
        plat.y = plat.baseY + Math.sin(plat.phase) * plat.moveRange.dy;
        plat.dx = plat.x - prevX;
        plat.dy = plat.y - prevY;
      } else if (plat.type === 'falling') {
        if (plat.fallingState === 'shaking') {
          plat.fallTimer -= dtScale;
          plat.shakeX = (Math.random() - 0.5) * 4;
          if (plat.fallTimer <= 0) {
            plat.fallingState = 'fallen';
            plat.shakeX = 0;
            plat.fallTimer = 140;
          }
        } else if (plat.fallingState === 'fallen') {
          plat.y += 6.5 * dtScale;
          plat.fallTimer -= dtScale;
          if (plat.y > this.levelData.height + 80 || plat.fallTimer <= 0) {
            plat.visible = false;
            if (plat.fallTimer <= 0) {
              plat.y = plat.baseY;
              plat.visible = true;
              plat.fallingState = 'idle';
            }
          }
        }
      } else if (plat.type === 'disappearing') {
        plat.cycleTimer = (plat.cycleTimer + dtScale) % 180;
        plat.visible = plat.cycleTimer < 115;
      }
    }
  }

  private resetTransientWorldOnRespawn() {
    for (const plat of this.platforms) {
      if (plat.type === 'falling') {
        plat.y = plat.baseY;
        plat.visible = true;
        plat.fallingState = 'idle';
        plat.fallTimer = 0;
        plat.shakeX = 0;
      }
    }
    for (const haz of this.hazards) {
      if (haz.type === 'icicle') {
        haz.reset();
      }
    }
    if (this.boss && this.boss.isAlive) {
      this.boss.resetPosition();
    }
    // Clear hostile projectiles on respawn
    this.projectiles = this.projectiles.filter((p) => !p.isEnemy);
  }

  private damagePlayer(knockbackDir: number = 0) {
    if (!this.player.hit(knockbackDir)) return;
    this.stats.health = Math.max(0, this.stats.health - 1);
    this.stats.comboCount = 0;
    this.camera.shake(12, 6);
    this.particleSystem.emit(this.player.x + 14, this.player.y + 22, '#ef4444', 14, 5);

    if (this.stats.health <= 0) {
      this.handlePlayerDeath();
    }
  }

  private handlePlayerDeath() {
    if (this.player.isDead) return;
    this.player.isDead = true;
    this.stats.lives -= 1;
    this.particleSystem.emit(this.player.x + 14, this.player.y + 22, '#dc2626', 24, 6);
    this.camera.shake(16, 8);
    audioManager.playHit();
    this.respawnDelayTimer = this.stats.lives <= 0 ? 40 : 46;
  }

  private registerHitOnEnemy(enemy: Enemy, dmg: number, knockDir: number) {
    const died = enemy.takeDamage(dmg, knockDir);
    this.hitstopTimer = 2.5;
    this.camera.shake(6, 3.5);
    this.stats.comboCount += 1;
    this.comboResetTimer = 150;
    audioManager.playHit();
    this.particleSystem.emit(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#dc2626', 10, 4.5, {
      shape: 'spark',
    });

    if (died) {
      const pts = (enemy.type === 'samurai' || enemy.type === 'warrior' ? 250 : 120) + this.stats.comboCount * 20;
      this.stats.score += pts;
      this.stats.coins += 2;
      this.particleSystem.emitText(enemy.x + enemy.width / 2, enemy.y, `+${pts}`, '#fbbf24');
      this.particleSystem.emit(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#ef4444', 18, 5.5);
    }
  }

  private registerHitOnBoss(dmg: number) {
    if (!this.boss || !this.boss.isAlive) return;
    const died = this.boss.takeDamage(dmg);
    this.hitstopTimer = 3;
    this.camera.shake(8, 4.5);
    this.stats.comboCount += 1;
    this.comboResetTimer = 150;
    audioManager.playHit();
    this.particleSystem.emit(this.boss.x + this.boss.width / 2, this.boss.y + this.boss.height / 2, '#ef4444', 12, 5, {
      shape: 'spark',
    });
    if (died) {
      this.stats.score += 1500;
      this.stats.coins += 25;
      this.camera.shake(22, 9);
      this.particleSystem.emitRing(this.boss.x + this.boss.width / 2, this.boss.y + this.boss.height / 2, '#f59e0b', 110);
      this.particleSystem.emitText(this.boss.x + 28, this.boss.y, 'BOSS DEFEATED!', '#fbbf24');
      audioManager.playCrystal();
    }
  }

  private breakDestructible(dest: Destructible) {
    if (dest.isBroken) return;
    dest.isBroken = true;
    audioManager.playHit();
    this.particleSystem.emit(dest.x + 15, dest.y + 16, '#78350f', 12, 4.5);
    if (dest.drop !== 'none') {
      this.collectibles.push(
        new Collectible({
          id: `drop_${dest.id}`,
          type: dest.drop,
          x: dest.x + 4,
          y: dest.y + 4,
        })
      );
    }
  }

  private update(dtScale: number) {
    const input = this.inputManager.getState();

    if (input.pausePressed) {
      this.inputManager.commitFrame();
      this.onPauseRequested();
      return;
    }

    this.renderer.update(dtScale, this.levelData.theme, this.viewWidth, this.viewHeight);

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dtScale;
      this.particleSystem.update(dtScale * 0.4);
      this.inputManager.commitFrame();
      return;
    }

    if (this.player.isDead) {
      this.respawnDelayTimer -= dtScale;
      this.particleSystem.update(dtScale);
      if (this.respawnDelayTimer <= 0) {
        if (this.stats.lives <= 0) {
          this.stop();
          this.onGameOver();
          return;
        } else {
          this.stats.health = this.stats.maxHealth;
          this.resetTransientWorldOnRespawn();
          this.player.respawnAt(this.activeRespawn.x, this.activeRespawn.y);
          this.camera.snapTo(this.player.x, this.player.y, this.levelData.width, this.levelData.height);
        }
      }
      this.pushHudStats();
      this.inputManager.commitFrame();
      return;
    }

    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dtScale;
      if (this.comboResetTimer <= 0) this.stats.comboCount = 0;
    }

    this.updatePlatforms(dtScale);

    const { spawnedShuriken } = this.player.update(input, this.platforms, this.particleSystem, dtScale);
    if (spawnedShuriken) {
      const dir = this.player.facing === 'right' ? 1 : -1;
      const shurikenDamage = 1 + Math.floor((this.upgrades.shurikenLevel - 1) / 2);
      this.projectiles.push(
        new Projectile(
          this.player.x + (dir > 0 ? this.player.width : -16),
          this.player.y + 14,
          dir * 11.5,
          0,
          { isEnemy: false, damage: shurikenDamage, kind: 'shuriken' }
        )
      );
    }

    this.camera.follow(
      this.player.x + this.player.width / 2,
      this.player.y + this.player.height / 2,
      this.player.facing,
      this.levelData.width,
      this.levelData.height,
      dtScale
    );

    const meleeBox = this.player.getMeleeHitbox();
    const knockDir = this.player.facing === 'right' ? 1 : -1;

    if (meleeBox) {
      for (const enemy of this.enemies) {
        if (enemy.isAlive && Physics.checkCollision(meleeBox, enemy) && this.player.canHitInCurrentSwing(enemy.id)) {
          this.registerHitOnEnemy(enemy, this.player.katanaDamage, knockDir);
        }
      }
      if (this.boss && this.boss.isAlive && Physics.checkCollision(meleeBox, this.boss) && this.player.canHitInCurrentSwing('boss')) {
        this.registerHitOnBoss(this.player.katanaDamage);
      }
      for (const dest of this.destructibles) {
        if (!dest.isBroken && Physics.checkCollision(meleeBox, dest)) {
          this.breakDestructible(dest);
        }
      }
      for (const proj of this.projectiles) {
        if (proj.isAlive && proj.isEnemy && Physics.checkCollision(meleeBox, proj)) {
          proj.isEnemy = false;
          proj.vx = -proj.vx * 1.4;
          this.particleSystem.emit(proj.x + 8, proj.y + 8, '#fde047', 6, 3);
        }
      }
    }

    if (this.player.isDashing) {
      for (const enemy of this.enemies) {
        if (enemy.isAlive && Physics.checkCollision(this.player, enemy) && this.player.canHitInCurrentDash(enemy.id)) {
          this.registerHitOnEnemy(enemy, this.player.dashDamage, knockDir);
        }
      }
      if (this.boss && this.boss.isAlive && Physics.checkCollision(this.player, this.boss) && this.player.canHitInCurrentDash('boss')) {
        this.registerHitOnBoss(this.player.dashDamage);
      }
      for (const dest of this.destructibles) {
        if (!dest.isBroken && Physics.checkCollision(this.player, dest)) {
          this.breakDestructible(dest);
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.update(dtScale);

      if (!proj.isEnemy) {
        for (const enemy of this.enemies) {
          if (enemy.isAlive && Physics.checkCollision(proj, enemy)) {
            proj.isAlive = false;
            if (enemy.canBlockFrontProjectile(proj.vx)) {
              this.particleSystem.emit(proj.x, proj.y, '#fef08a', 6, 3.5, { shape: 'spark' });
              this.particleSystem.emitText(enemy.x + 16, enemy.y - 6, 'BLOCKED', '#94a3b8');
              audioManager.playShuriken();
            } else {
              this.registerHitOnEnemy(enemy, proj.damage, proj.vx >= 0 ? 1 : -1);
            }
            break;
          }
        }
        if (proj.isAlive && this.boss && this.boss.isAlive && Physics.checkCollision(proj, this.boss)) {
          proj.isAlive = false;
          if (this.boss.canBlockFrontProjectile(proj.vx)) {
            this.particleSystem.emit(proj.x, proj.y, '#38bdf8', 7, 3.5, { shape: 'spark' });
            this.particleSystem.emitText(this.boss.x + 28, this.boss.y - 6, 'GUARDED', '#bae6fd');
            audioManager.playShuriken();
          } else {
            this.registerHitOnBoss(proj.damage);
          }
        }
        for (const dest of this.destructibles) {
          if (proj.isAlive && !dest.isBroken && Physics.checkCollision(proj, dest)) {
            proj.isAlive = false;
            this.breakDestructible(dest);
          }
        }
      } else {
        if (Physics.checkCollision(proj, this.player)) {
          proj.isAlive = false;
          this.damagePlayer(proj.vx >= 0 ? 1 : -1);
        }
      }

      if (
        !proj.isAlive ||
        proj.x < -100 ||
        proj.x > this.levelData.width + 100 ||
        proj.y < -250 ||
        proj.y > this.levelData.height + 120
      ) {
        this.projectiles.splice(i, 1);
      }
    }

    for (const enemy of this.enemies) {
      const eProj = enemy.update(this.platforms, this.player.x, this.player.y, dtScale);
      if (eProj) this.projectiles.push(eProj);

      if (enemy.isAlive && !this.player.isDashing && Physics.checkCollision(this.player, enemy)) {
        if (this.player.vy > 1 && this.player.y + this.player.height - 14 < enemy.y + enemy.height * 0.45) {
          this.player.vy = -8.5;
          this.registerHitOnEnemy(enemy, 2, 0);
        } else {
          const pushDir = this.player.x < enemy.x ? -1 : 1;
          this.damagePlayer(pushDir);
        }
      }
    }

    if (this.boss && this.boss.isAlive) {
      const bossProjs = this.boss.update(this.platforms, this.player.x, this.particleSystem, dtScale);
      this.projectiles.push(...bossProjs);
      if (!this.player.isDashing && Physics.checkCollision(this.player, this.boss)) {
        const pushDir = this.player.x < this.boss.x ? -1 : 1;
        this.damagePlayer(pushDir);
      }
    }

    for (const col of this.collectibles) {
      col.update(dtScale);
      if (!col.isCollected && Physics.checkCollision(this.player, col)) {
        col.isCollected = true;
        if (col.type === 'coin') {
          this.stats.coins += 1;
          this.stats.score += 50;
          audioManager.playCoin();
          this.particleSystem.emitText(col.x + 12, col.y, '+1', '#fbbf24');
        } else if (col.type === 'gem') {
          this.stats.coins += 5;
          this.stats.score += 200;
          audioManager.playGem();
          this.particleSystem.emitText(col.x + 12, col.y, '+5', '#38bdf8');
        } else if (col.type === 'scroll') {
          this.stats.scrollsFound += 1;
          this.stats.score += 400;
          audioManager.playGem();
          this.particleSystem.emitText(col.x + 12, col.y, 'SCROLL!', '#fde68a');
        } else if (col.type === 'crystal') {
          this.stats.crystalsCollected += 1;
          this.stats.score += 1000;
          audioManager.playCrystal();
          this.particleSystem.emitText(col.x + 12, col.y, 'SACRED CRYSTAL', '#c084fc');
        } else if (col.type === 'heart') {
          if (this.stats.health < this.stats.maxHealth) {
            this.stats.health += 1;
          }
          audioManager.playGem();
          this.particleSystem.emitText(col.x + 12, col.y, '+1 HP', '#ef4444');
        } else if (col.type === 'life') {
          this.stats.lives += 1;
          audioManager.playCrystal();
          this.particleSystem.emitText(col.x + 12, col.y, '+1 LIFE', '#10b981');
        } else if (col.type === 'guardian') {
          this.stats.guardiansRescued += 1;
          this.stats.score += 500;
          audioManager.playCrystal();
          this.particleSystem.emitText(col.x + 17, col.y, 'GUARDIAN SAVED!', '#fef3c7');
        }
        this.particleSystem.emit(col.x + 12, col.y + 12, '#fbbf24', 10, 3.5);
      }
    }

    for (const cp of this.checkpoints) {
      if (!cp.activated && Physics.checkCollision(this.player, { x: cp.x - 16, y: cp.y - 20, width: 56, height: 74 })) {
        cp.activated = true;
        this.activeRespawn = { x: cp.x, y: cp.y - 8 };
        audioManager.playCheckpoint();
        this.particleSystem.emit(cp.x + 12, cp.y + 10, '#fbbf24', 14, 3.5);
        this.particleSystem.emitText(cp.x + 12, cp.y - 12, 'CHECKPOINT', '#fde68a');
      }
    }

    for (const haz of this.hazards) {
      haz.update(this.player.x, this.player.y, dtScale);
      if (haz.isActive && Physics.checkCollision(this.player, haz)) {
        if (haz.type === 'lava') {
          this.stats.health = 0;
          this.handlePlayerDeath();
          break;
        } else {
          this.damagePlayer(this.player.vx >= 0 ? -1 : 1);
        }
      }
    }

    if (this.player.y > this.levelData.height + 60) {
      this.stats.health = 0;
      this.handlePlayerDeath();
    }

    const door = this.levelData.exitDoor;
    const bossDefeated = !this.boss || !this.boss.isAlive;
    if (bossDefeated && Physics.checkCollision(this.player, door)) {
      this.stop();
      audioManager.playCrystal();
      this.onVictory({ ...this.stats });
      return;
    }

    this.particleSystem.update(dtScale);

    this.hudSyncCounter += dtScale;
    if (this.hudSyncCounter >= 3) {
      this.hudSyncCounter = 0;
      this.pushHudStats();
    }

    this.inputManager.commitFrame();
  }

  private pushHudStats() {
    this.stats.dashCooldownRatio = this.player.dashCooldown / this.player.dashMaxCooldown;
    this.stats.shurikenCooldownRatio = this.player.shurikenCooldown / this.player.shurikenMaxCooldown;

    const showBossHud =
      this.boss &&
      this.boss.isAlive &&
      Math.abs(this.player.x - this.boss.x) < 900;

    const bossInfo = showBossHud
      ? { current: this.boss!.health, max: this.boss!.maxHealth, name: this.boss!.name }
      : undefined;

    this.onStatsUpdate({ ...this.stats }, bossInfo);
  }

  private render() {
    const ctx = this.ctx;
    const { x: camX, y: camY } = this.camera.getRenderOffset();
    const w = this.viewWidth;
    const h = this.viewHeight;
    const enableGlow = this.graphicsQuality !== 'low';

    ctx.save();
    ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);

    this.renderer.drawBackdrop(ctx, this.levelData.theme, camX, camY, w, h);

    for (const cp of this.checkpoints) {
      this.renderer.drawCheckpoint(ctx, cp.x, cp.y, cp.activated, camX, camY);
    }
    const bossLocked = Boolean(this.boss && this.boss.isAlive);
    this.renderer.drawExitTorii(ctx, this.levelData.exitDoor, bossLocked, camX, camY);

    this.renderer.drawPlatforms(ctx, this.platforms, this.levelData.theme, camX, camY, w);

    for (const dest of this.destructibles) {
      dest.draw(ctx, camX, camY);
    }
    for (const col of this.collectibles) {
      col.draw(ctx, camX, camY);
    }
    for (const haz of this.hazards) {
      haz.draw(ctx, camX, camY);
    }
    for (const enemy of this.enemies) {
      enemy.draw(ctx, camX, camY);
    }
    if (this.boss) {
      this.boss.draw(ctx, camX, camY, enableGlow);
    }
    for (const proj of this.projectiles) {
      proj.draw(ctx, camX, camY);
    }

    this.player.draw(ctx, camX, camY);
    this.particleSystem.draw(ctx, camX, camY);
    this.renderer.drawForegroundMotes(ctx, this.levelData.theme, this.graphicsQuality);

    ctx.restore();
  }
}
