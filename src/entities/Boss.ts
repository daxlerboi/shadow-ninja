import { BossConfig } from '../types/game';
import { PlatformInstance, Physics, PhysicsBody } from '../game/Physics';
import { Projectile } from './Projectile';
import { ParticleSystem } from '../game/ParticleSystem';

type BossState =
  | 'idle'
  | 'guard'
  | 'telegraph_dash'
  | 'dashing'
  | 'telegraph_volley'
  | 'jump_slam'
  | 'telegraph_teleport';

export class Boss implements PhysicsBody {
  public type: BossConfig['type'];
  public name: string;
  public x: number;
  public y: number;
  public spawnX: number;
  public spawnY: number;
  public width: number = 58;
  public height: number = 74;
  public vx: number = 0;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public health: number;
  public maxHealth: number;
  public isAlive: boolean = true;
  public facing: 'left' | 'right' = 'left';

  public arenaMinX: number;
  public arenaMaxX: number;
  private state: BossState = 'idle';
  private stateTimer: number = 48;
  private hitFlashTimer: number = 0;
  private patternIndex: number = 0;

  constructor(config: BossConfig) {
    this.type = config.type;
    this.name = config.name;
    this.x = config.x;
    this.y = config.y;
    this.spawnX = config.x;
    this.spawnY = config.y;
    this.arenaMinX = config.arenaMinX;
    this.arenaMaxX = config.arenaMaxX;
    this.health = config.health;
    this.maxHealth = config.maxHealth;
  }

  public resetPosition() {
    if (!this.isAlive) return;
    this.x = this.spawnX;
    this.y = this.spawnY;
    this.vx = 0;
    this.vy = 0;
    this.state = 'idle';
    this.stateTimer = 48;
  }

  public canBlockFrontProjectile(projVx: number): boolean {
    if (this.type !== 'rogue_samurai' || this.state !== 'guard') return false;
    return (this.facing === 'right' && projVx < 0) || (this.facing === 'left' && projVx > 0);
  }

  public update(
    platforms: PlatformInstance[],
    playerX: number,
    particles: ParticleSystem,
    dtScale: number = 1
  ): Projectile[] {
    const spawned: Projectile[] = [];
    if (!this.isAlive) return spawned;

    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dtScale;
    const isPhase2 = this.health <= this.maxHealth * 0.5;
    const speedMult = isPhase2 ? 1.3 : 1;

    this.stateTimer -= dtScale;

    if (this.state === 'idle') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      const dir = this.facing === 'right' ? 1 : -1;
      this.vx = dir * 1.7 * speedMult;

      if (this.stateTimer <= 0) {
        this.patternIndex = (this.patternIndex + 1) % 3;

        if (this.type === 'rogue_samurai' && this.patternIndex === 1) {
          this.state = 'guard';
          this.stateTimer = 42;
          this.vx = 0;
        } else if (this.type === 'shadow_lord' && this.patternIndex === 2) {
          this.state = 'telegraph_teleport';
          this.stateTimer = isPhase2 ? 22 : 30;
          this.vx = 0;
          particles.emit(this.x + this.width / 2, this.y + this.height / 2, '#a855f7', 12, 3);
        } else if (this.patternIndex === 0) {
          this.state = 'telegraph_dash';
          this.stateTimer = isPhase2 ? 24 : 34;
          this.vx = 0;
        } else if (this.patternIndex === 1) {
          this.state = 'telegraph_volley';
          this.stateTimer = 26;
          this.vx = 0;
        } else {
          this.state = 'jump_slam';
          this.stateTimer = 55;
          this.vy = -12.8;
          this.vx = dir * 5.2 * speedMult;
        }
      }
    } else if (this.state === 'guard') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      this.vx = 0;
      if (this.stateTimer <= 0) {
        this.state = 'telegraph_dash';
        this.stateTimer = 20;
      }
    } else if (this.state === 'telegraph_dash') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      this.vx = 0;
      if (this.stateTimer <= 0) {
        this.state = 'dashing';
        this.stateTimer = 22;
        const dashSpeed = this.type === 'rogue_samurai' ? 11.5 : 9.5;
        this.vx = (this.facing === 'right' ? 1 : -1) * dashSpeed * speedMult;
        particles.emit(this.x + this.width / 2, this.y + this.height / 2, '#ef4444', 10, 4);
      }
    } else if (this.state === 'dashing') {
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.stateTimer = isPhase2 ? 30 : 46;
        this.vx = 0;
      }
    } else if (this.state === 'telegraph_volley') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      this.vx = 0;
      if (this.stateTimer <= 0) {
        const dir = this.facing === 'right' ? 1 : -1;
        const kind =
          this.type === 'ice_demon' ? 'ice' : this.type === 'flame_warrior' ? 'fireball' : 'shadow';
        const count = isPhase2 ? 3 : 2;

        if (this.type === 'forest_guardian') {
          // Lobbed arching spores
          for (let i = 0; i < count; i++) {
            spawned.push(
              new Projectile(this.x + this.width / 2, this.y + 18, dir * (4.5 + i * 1.4), -2.2 - i * 0.6, {
                isEnemy: true,
                damage: 1,
                kind: 'shadow',
              })
            );
          }
        } else {
          for (let i = 0; i < count; i++) {
            spawned.push(
              new Projectile(this.x + this.width / 2, this.y + 24, dir * (5.6 + i * 1.1), (i - 0.5) * 0.85, {
                isEnemy: true,
                damage: 1,
                kind,
              })
            );
          }
        }
        this.state = 'idle';
        this.stateTimer = isPhase2 ? 34 : 50;
      }
    } else if (this.state === 'jump_slam') {
      if (this.isGrounded && this.vy >= 0 && this.stateTimer < 42) {
        particles.emitRing(this.x + this.width / 2, this.y + this.height, '#ef4444', 65);

        if (this.type === 'flame_warrior') {
          // Dual sweeping ground fireballs on impact!
          spawned.push(
            new Projectile(this.x + this.width / 2, this.y + this.height - 20, -6.2, 0, {
              isEnemy: true,
              damage: 1,
              kind: 'fireball',
            }),
            new Projectile(this.x + this.width / 2, this.y + this.height - 20, 6.2, 0, {
              isEnemy: true,
              damage: 1,
              kind: 'fireball',
            })
          );
        } else if (this.type === 'ice_demon') {
          // Rain 3 ice shards from above the player
          for (let i = -1; i <= 1; i++) {
            spawned.push(
              new Projectile(playerX + i * 70, this.y - 170, 0, 5.5, {
                isEnemy: true,
                damage: 1,
                kind: 'ice',
              })
            );
          }
        }

        this.state = 'idle';
        this.stateTimer = isPhase2 ? 32 : 48;
        this.vx = 0;
      }
    } else if (this.state === 'telegraph_teleport') {
      this.vx = 0;
      if (this.stateTimer <= 0) {
        // Shadow Lord blinks behind Kai within arena bounds
        const behindX = playerX + (playerX > (this.arenaMinX + this.arenaMaxX) / 2 ? -110 : 110);
        this.x = Math.max(this.arenaMinX + 20, Math.min(this.arenaMaxX - this.width - 20, behindX));
        this.facing = playerX >= this.x ? 'right' : 'left';
        particles.emit(this.x + this.width / 2, this.y + this.height / 2, '#c084fc', 16, 4);
        this.state = 'telegraph_dash';
        this.stateTimer = 18;
      }
    }

    this.vy += 0.52 * dtScale;
    if (this.vy > 13) this.vy = 13;
    Physics.resolveCollisions(this, platforms, dtScale);

    if (this.x < this.arenaMinX) {
      this.x = this.arenaMinX;
      this.vx = Math.abs(this.vx);
    } else if (this.x + this.width > this.arenaMaxX) {
      this.x = this.arenaMaxX - this.width;
      this.vx = -Math.abs(this.vx);
    }

    return spawned;
  }

  public takeDamage(amount: number): boolean {
    this.health -= amount;
    this.hitFlashTimer = 8;
    if (this.health <= 0) {
      this.isAlive = false;
      return true;
    }
    return false;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number, enableGlow: boolean = true) {
    if (!this.isAlive) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);
    const cx = rx + this.width / 2;
    const dir = this.facing === 'right' ? 1 : -1;
    const isPhase2 = this.health <= this.maxHealth * 0.5;
    const isTelegraphing = this.state.startsWith('telegraph');

    ctx.save();

    if (this.state === 'telegraph_teleport') {
      ctx.globalAlpha = 0.45;
    }

    if (enableGlow && (isPhase2 || isTelegraphing)) {
      ctx.shadowColor = this.type === 'ice_demon' ? '#38bdf8' : '#ef4444';
      ctx.shadowBlur = 18;
    }

    const bodyColor = this.hitFlashTimer > 0 ? '#fca5a5' : '#050508';
    ctx.fillStyle = bodyColor;

    // Cloaked Boss Silhouette & Armor Shoulders
    ctx.beginPath();
    ctx.moveTo(cx - 26, ry + this.height);
    ctx.lineTo(cx - 20, ry + 20);
    ctx.lineTo(cx + 20, ry + 20);
    ctx.lineTo(cx + 26, ry + this.height);
    ctx.closePath();
    ctx.fill();

    ctx.fillRect(cx - 28, ry + 18, 16, 12);
    ctx.fillRect(cx + 12, ry + 18, 16, 12);

    ctx.beginPath();
    ctx.arc(cx, ry + 14, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle =
      this.type === 'ice_demon'
        ? '#38bdf8'
        : this.type === 'forest_guardian'
        ? '#10b981'
        : this.type === 'flame_warrior'
        ? '#f97316'
        : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(cx - 8, ry + 6);
    ctx.lineTo(cx - 18, ry - 12);
    ctx.lineTo(cx - 2, ry + 4);
    ctx.moveTo(cx + 8, ry + 6);
    ctx.lineTo(cx + 18, ry - 12);
    ctx.lineTo(cx + 2, ry + 4);
    ctx.fill();

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + dir * 3 - 5, ry + 11, 10, 3.5);

    // Guard / Telegraph Weapon Pose
    ctx.strokeStyle =
      this.state === 'guard'
        ? '#38bdf8'
        : isTelegraphing
        ? '#ef4444'
        : '#e2e8f0';
    ctx.lineWidth = this.state === 'guard' ? 5 : 4;
    ctx.beginPath();
    if (this.state === 'guard') {
      ctx.moveTo(cx + dir * 18, ry + 10);
      ctx.lineTo(cx + dir * 18, ry + 54);
    } else {
      ctx.moveTo(cx + dir * 10, ry + 36);
      ctx.lineTo(cx + dir * 42, ry + (isTelegraphing ? 8 : 38));
    }
    ctx.stroke();

    // Attack warning indicator "!"
    if (isTelegraphing) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', cx, ry - 18);
    }

    ctx.restore();
  }
}
