import { EnemyConfig } from '../types/game';
import { PlatformInstance, Physics, PhysicsBody } from '../game/Physics';
import { Projectile } from './Projectile';

export class Enemy implements PhysicsBody {
  public id: string;
  public type: EnemyConfig['type'];
  public x: number;
  public y: number;
  public width: number = 30;
  public height: number = 36;
  public vx: number = 1.4;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public health: number = 2;
  public maxHealth: number = 2;
  public startX: number;
  public patrolDistance: number = 100;
  public isAlive: boolean = true;
  public facing: 'left' | 'right' = 'left';

  public hitFlashTimer: number = 0;
  public attackCooldown: number = 0;
  public telegraphTimer: number = 0;
  public isAttacking: boolean = false;
  private animPhase: number = Math.random() * Math.PI * 2;
  private baseY: number;

  constructor(config: EnemyConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.baseY = config.y;
    this.startX = config.x;
    this.patrolDistance = config.patrolDistance ?? 110;

    if (this.type === 'slime') {
      this.width = 30;
      this.height = 24;
      this.health = 2;
      this.maxHealth = 2;
      this.vx = 1.3;
    } else if (this.type === 'ninja') {
      this.width = 28;
      this.height = 42;
      this.health = 3;
      this.maxHealth = 3;
      this.vx = 2.1;
    } else if (this.type === 'samurai') {
      this.width = 34;
      this.height = 46;
      this.health = 5;
      this.maxHealth = 5;
      this.vx = 1.1;
    } else if (this.type === 'bat') {
      this.width = 30;
      this.height = 24;
      this.health = 2;
      this.maxHealth = 2;
      this.vx = 2.0;
    } else if (this.type === 'fire') {
      this.width = 28;
      this.height = 38;
      this.health = 3;
      this.maxHealth = 3;
      this.vx = 0.8;
    } else if (this.type === 'ice') {
      this.width = 32;
      this.height = 34;
      this.health = 3;
      this.maxHealth = 3;
      this.vx = 2.4;
    } else if (this.type === 'warrior') {
      this.width = 34;
      this.height = 46;
      this.health = 6;
      this.maxHealth = 6;
      this.vx = 2.2;
    }
  }

  public update(
    platforms: PlatformInstance[],
    playerX: number,
    playerY: number,
    dtScale: number = 1
  ): Projectile | null {
    if (!this.isAlive) return null;
    let spawnedProj: Projectile | null = null;
    this.animPhase += 0.1 * dtScale;
    if (this.hitFlashTimer > 0) this.hitFlashTimer -= dtScale;
    if (this.attackCooldown > 0) this.attackCooldown -= dtScale;

    const dx = playerX - this.x;
    const dy = playerY - this.y;
    const dist = Math.hypot(dx, dy);

    if (this.type === 'bat') {
      // Hover & dive toward player when near
      if (dist < 280) {
        const angle = Math.atan2(dy, dx);
        this.vx = Math.cos(angle) * 2.5;
        this.vy = Math.sin(angle) * 2.1;
      } else {
        this.vx = Math.cos(this.animPhase * 0.4) * 1.4;
        this.vy = Math.sin(this.animPhase) * 0.9;
        if (this.y > this.baseY + 40) this.vy -= 0.5;
      }
      this.facing = this.vx >= 0 ? 'right' : 'left';
      this.x += this.vx * dtScale;
      this.y += this.vy * dtScale;
      return null;
    }

    if (this.type === 'fire') {
      // Ranged Oni Archer / Fire Spirit: faces player and fires orb after telegraph
      this.facing = dx >= 0 ? 'right' : 'left';
      if (dist < 380 && this.attackCooldown <= 0 && this.telegraphTimer <= 0) {
        this.telegraphTimer = 28;
      }
      if (this.telegraphTimer > 0) {
        this.telegraphTimer -= dtScale;
        if (this.telegraphTimer <= 0) {
          this.attackCooldown = 110;
          const speed = 5.4;
          const dir = this.facing === 'right' ? 1 : -1;
          spawnedProj = new Projectile(this.x + this.width / 2, this.y + 14, dir * speed, 0, {
            isEnemy: true,
            damage: 1,
            kind: 'fireball',
          });
        }
      }
      this.vy += 0.5 * dtScale;
      Physics.resolveCollisions(this, platforms, dtScale);
      return spawnedProj;
    }

    // Grounded enemies
    if (this.type === 'ninja' || this.type === 'warrior') {
      if (dist < 260 && Math.abs(dy) < 90) {
        this.facing = dx >= 0 ? 'right' : 'left';
        const speed = this.type === 'warrior' ? 2.8 : 2.5;
        this.vx = (this.facing === 'right' ? 1 : -1) * speed;
        if (this.type === 'ninja' && this.isGrounded && dist < 130 && this.attackCooldown <= 0) {
          this.vy = -7.5;
          this.attackCooldown = 85;
        }
      } else {
        this.patrol();
      }
    } else if (this.type === 'samurai') {
      if (dist < 130 && Math.abs(dy) < 60 && this.attackCooldown <= 0 && this.telegraphTimer <= 0) {
        this.facing = dx >= 0 ? 'right' : 'left';
        this.telegraphTimer = 24;
        this.vx = 0;
      }
      if (this.telegraphTimer > 0) {
        this.telegraphTimer -= dtScale;
        this.vx = 0;
        if (this.telegraphTimer <= 0) {
          this.isAttacking = true;
          this.attackCooldown = 65;
          this.vx = (this.facing === 'right' ? 1 : -1) * 4.5;
        }
      } else {
        if (this.attackCooldown < 50) this.isAttacking = false;
        this.patrol();
      }
    } else {
      this.patrol();
    }

    this.vy += 0.52 * dtScale;
    if (this.vy > 12) this.vy = 12;
    const prevX = this.x;
    Physics.resolveCollisions(this, platforms, dtScale);
    if (Math.abs(this.x - prevX) < 0.05 && Math.abs(this.vx) > 0.2) {
      this.vx *= -1;
    }
    if (Math.abs(this.vx) > 0.1) {
      this.facing = this.vx > 0 ? 'right' : 'left';
    }

    return spawnedProj;
  }

  private patrol() {
    if (this.x < this.startX - this.patrolDistance) {
      this.vx = Math.abs(this.vx) || 1.4;
    } else if (this.x > this.startX + this.patrolDistance) {
      this.vx = -(Math.abs(this.vx) || 1.4);
    }
  }

  public canBlockFrontProjectile(projVx: number): boolean {
    if (this.type !== 'samurai') return false;
    // Samurai blocks shurikens coming from the direction he is facing
    return (this.facing === 'right' && projVx < 0) || (this.facing === 'left' && projVx > 0);
  }

  public takeDamage(amount: number, knockbackDir: number = 0): boolean {
    this.health -= amount;
    this.hitFlashTimer = 8;
    if (knockbackDir !== 0 && this.type !== 'bat') {
      this.x += knockbackDir * 10;
    }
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
    const dir = this.facing === 'right' ? 1 : -1;
    const cx = rx + this.width / 2;

    ctx.save();
    const fill = this.hitFlashTimer > 0 ? '#fca5a5' : '#060609';

    if (this.type === 'slime') {
      // Forest Oni Crawler silhouette
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(cx, ry + 16, 13, Math.PI, 0);
      ctx.lineTo(rx + this.width, ry + this.height);
      ctx.lineTo(rx, ry + this.height);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.fillRect(cx + dir * 3 - 2, ry + 12, 5, 3);
    } else if (this.type === 'bat') {
      // Shadow Tengu Crow / Bat
      const flap = Math.sin(this.animPhase * 2) * 8;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(cx, ry + 12, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, ry + 12);
      ctx.lineTo(cx - 16, ry + 6 + flap);
      ctx.lineTo(cx - 8, ry + 16);
      ctx.moveTo(cx, ry + 12);
      ctx.lineTo(cx + 16, ry + 6 + flap);
      ctx.lineTo(cx + 8, ry + 16);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx + dir * 2 - 2, ry + 10, 4, 3);
    } else if (this.type === 'samurai' || this.type === 'warrior') {
      // Conical Hat / Horned Helmet Samurai Silhouette
      ctx.fillStyle = fill;
      ctx.fillRect(cx - 9, ry + 14, 18, 30);
      ctx.beginPath();
      ctx.arc(cx, ry + 10, 7, 0, Math.PI * 2);
      ctx.fill();
      if (this.type === 'samurai') {
        // Traditional wide Kasa straw hat silhouette
        ctx.beginPath();
        ctx.moveTo(cx - 18, ry + 9);
        ctx.lineTo(cx, ry - 2);
        ctx.lineTo(cx + 18, ry + 9);
        ctx.closePath();
        ctx.fill();
      } else {
        // Shadow Warrior Oni horns
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(cx - 5, ry + 5);
        ctx.lineTo(cx - 9, ry - 4);
        ctx.lineTo(cx - 1, ry + 4);
        ctx.moveTo(cx + 5, ry + 5);
        ctx.lineTo(cx + 9, ry - 4);
        ctx.lineTo(cx + 1, ry + 4);
        ctx.fill();
      }
      // Glowing crimson eyes
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(cx + dir * 2 - 2, ry + 9, 5, 2.5);
      // Katana blade
      ctx.strokeStyle = this.telegraphTimer > 0 ? '#ef4444' : '#cbd5e1';
      ctx.lineWidth = this.telegraphTimer > 0 ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + dir * 6, ry + 24);
      if (this.telegraphTimer > 0) {
        ctx.lineTo(cx - dir * 6, ry + 2); // raised telegraph
      } else {
        ctx.lineTo(cx + dir * 24, ry + (this.isAttacking ? 26 : 16));
      }
      ctx.stroke();
    } else if (this.type === 'fire') {
      // Ember Oni Spirit
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(cx, ry);
      ctx.lineTo(cx + 12, ry + 28);
      ctx.lineTo(cx - 12, ry + 28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = this.telegraphTimer > 0 ? '#fde047' : '#f97316';
      ctx.shadowColor = '#f97316';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx + dir * 3, ry + 13, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Rogue Ninja / Ice Creature
      ctx.fillStyle = fill;
      ctx.fillRect(cx - 7, ry + 12, 14, 28);
      ctx.beginPath();
      ctx.arc(cx, ry + 8, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.type === 'ice' ? '#38bdf8' : '#ef4444';
      ctx.fillRect(cx + dir * 2 - 2, ry + 6, 4, 2.5);
    }

    // Attack warning indicator "!" before cleave or shot
    if (this.telegraphTimer > 0) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', cx, ry - 12);
    }

    // Mini health bar above wounded enemy
    if (this.health < this.maxHealth) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(rx, ry - 9, this.width, 4);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rx, ry - 9, (this.width * Math.max(0, this.health)) / this.maxHealth, 4);
    }

    ctx.restore();
  }
}
