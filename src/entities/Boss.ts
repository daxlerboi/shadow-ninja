import { BossConfig } from '../types/game';
import { PlatformInstance, Physics, PhysicsBody } from '../game/Physics';
import { Projectile } from './Projectile';
import { ParticleSystem } from '../game/ParticleSystem';

export class Boss implements PhysicsBody {
  public type: BossConfig['type'];
  public name: string;
  public x: number;
  public y: number;
  public width: number = 58;
  public height: number = 74;
  public vx: number = 0;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public health: number;
  public maxHealth: number;
  public isAlive: boolean = true;
  public facing: 'left' | 'right' = 'left';

  private arenaMinX: number;
  private arenaMaxX: number;
  private state: 'idle' | 'telegraph_dash' | 'dashing' | 'telegraph_volley' | 'jump_slam' = 'idle';
  private stateTimer: number = 50;
  private hitFlashTimer: number = 0;
  private patternIndex: number = 0;

  constructor(config: BossConfig) {
    this.type = config.type;
    this.name = config.name;
    this.x = config.x;
    this.y = config.y;
    this.arenaMinX = config.arenaMinX;
    this.arenaMaxX = config.arenaMaxX;
    this.health = config.health;
    this.maxHealth = config.maxHealth;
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
    const speedMult = isPhase2 ? 1.32 : 1;

    this.stateTimer -= dtScale;

    if (this.state === 'idle') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      const dir = this.facing === 'right' ? 1 : -1;
      this.vx = dir * 1.6 * speedMult;

      if (this.stateTimer <= 0) {
        this.patternIndex = (this.patternIndex + 1) % 3;
        if (this.patternIndex === 0) {
          this.state = 'telegraph_dash';
          this.stateTimer = isPhase2 ? 26 : 36;
          this.vx = 0;
        } else if (this.patternIndex === 1) {
          this.state = 'telegraph_volley';
          this.stateTimer = 28;
          this.vx = 0;
        } else {
          this.state = 'jump_slam';
          this.stateTimer = 55;
          this.vy = -12.5;
          this.vx = dir * 5.2 * speedMult;
        }
      }
    } else if (this.state === 'telegraph_dash') {
      this.facing = playerX >= this.x ? 'right' : 'left';
      this.vx = 0;
      if (this.stateTimer <= 0) {
        this.state = 'dashing';
        this.stateTimer = 24;
        this.vx = (this.facing === 'right' ? 1 : -1) * 9.5 * speedMult;
        particles.emit(this.x + this.width / 2, this.y + this.height / 2, '#ef4444', 10, 4);
      }
    } else if (this.state === 'dashing') {
      if (this.stateTimer <= 0) {
        this.state = 'idle';
        this.stateTimer = isPhase2 ? 32 : 48;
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
        for (let i = 0; i < count; i++) {
          spawned.push(
            new Projectile(this.x + this.width / 2, this.y + 24, dir * (5.5 + i * 1.1), (i - 0.5) * 0.8, {
              isEnemy: true,
              damage: 1,
              kind,
            })
          );
        }
        this.state = 'idle';
        this.stateTimer = isPhase2 ? 36 : 52;
      }
    } else if (this.state === 'jump_slam') {
      if (this.isGrounded && this.vy >= 0 && this.stateTimer < 42) {
        particles.emitRing(this.x + this.width / 2, this.y + this.height, '#ef4444', 65);
        this.state = 'idle';
        this.stateTimer = isPhase2 ? 34 : 50;
        this.vx = 0;
      }
    }

    this.vy += 0.52 * dtScale;
    if (this.vy > 13) this.vy = 13;
    Physics.resolveCollisions(this, platforms, dtScale);

    // Clamp inside boss arena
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

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (!this.isAlive) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);
    const cx = rx + this.width / 2;
    const dir = this.facing === 'right' ? 1 : -1;
    const isPhase2 = this.health <= this.maxHealth * 0.5;

    ctx.save();

    // Rage aura in Phase 2 or during telegraph
    if (isPhase2 || this.state.startsWith('telegraph')) {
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

    // Shoulder armor pauldrons
    ctx.fillRect(cx - 28, ry + 18, 16, 12);
    ctx.fillRect(cx + 12, ry + 18, 16, 12);

    // Head
    ctx.beginPath();
    ctx.arc(cx, ry + 14, 12, 0, Math.PI * 2);
    ctx.fill();

    // Crown / Demon Horns depending on boss
    ctx.fillStyle = this.type === 'ice_demon' ? '#38bdf8' : this.type === 'forest_guardian' ? '#10b981' : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(cx - 8, ry + 6);
    ctx.lineTo(cx - 18, ry - 12);
    ctx.lineTo(cx - 2, ry + 4);
    ctx.moveTo(cx + 8, ry + 6);
    ctx.lineTo(cx + 18, ry - 12);
    ctx.lineTo(cx + 2, ry + 4);
    ctx.fill();

    // Glowing Eyes
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + dir * 3 - 5, ry + 11, 10, 3.5);

    // Massive Boss Weapon
    ctx.strokeStyle = this.state === 'telegraph_dash' ? '#ef4444' : '#e2e8f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx + dir * 10, ry + 36);
    ctx.lineTo(cx + dir * 42, ry + (this.state === 'telegraph_dash' ? 10 : 38));
    ctx.stroke();

    ctx.restore();
  }
}
