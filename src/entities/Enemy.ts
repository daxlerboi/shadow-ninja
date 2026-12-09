import { EnemyConfig } from '../types/game';
import { AABB, Physics } from '../game/Physics';

export class Enemy {
  public id: string;
  public type: EnemyConfig['type'];
  public x: number;
  public y: number;
  public width: number = 32;
  public height: number = 32;
  public vx: number = 1.5;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public health: number = 2;
  public maxHealth: number = 2;
  public startX: number;
  public patrolDistance: number = 100;
  public isAlive: boolean = true;

  constructor(config: EnemyConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.startX = config.x;
    this.patrolDistance = config.patrolDistance || 100;

    if (this.type === 'samurai' || this.type === 'warrior') {
      this.width = 36;
      this.height = 42;
      this.health = 4;
      this.maxHealth = 4;
      this.vx = 1.0;
    } else if (this.type === 'bat' || this.type === 'fire') {
      this.width = 28;
      this.height = 28;
      this.health = 1;
      this.maxHealth = 1;
      this.vx = 2.0;
    }
  }

  public update(platforms: AABB[], playerX: number, playerY: number) {
    if (!this.isAlive) return;

    if (this.type === 'bat' || this.type === 'fire') {
      // Flying behavior towards player or hovering
      const angle = Math.atan2(playerY - this.y, playerX - this.x);
      this.x += Math.cos(angle) * this.vx;
      this.y += Math.sin(angle) * this.vx;
    } else {
      // Patrol behavior
      this.x += this.vx;
      if (this.x < this.startX - this.patrolDistance || this.x > this.startX + this.patrolDistance) {
        this.vx *= -1;
      }
      this.vy += 0.5;
      Physics.resolveCollisions(this, platforms);
    }
  }

  public takeDamage(amount: number): boolean {
    this.health -= amount;
    if (this.health <= 0) {
      this.isAlive = false;
      return true; // enemy died
    }
    return false;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (!this.isAlive) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    if (this.type === 'slime') {
      ctx.fillStyle = '#10b981'; // green slime
      ctx.fillRect(rx + 2, ry + 10, 28, 20);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx + 8, ry + 14, 4, 4);
      ctx.fillRect(rx + 20, ry + 14, 4, 4);
    } else if (this.type === 'ninja') {
      ctx.fillStyle = '#7c2d12'; // dark red rogue ninja
      ctx.fillRect(rx + 4, ry + 8, 24, 24);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(rx + 8, ry + 4, 16, 8);
    } else if (this.type === 'samurai' || this.type === 'warrior') {
      ctx.fillStyle = '#b91c1c'; // armored samurai
      ctx.fillRect(rx + 4, ry + 6, 28, 36);
      ctx.fillStyle = '#fcd34d'; // golden helmet
      ctx.fillRect(rx + 8, ry + 2, 20, 10);
    } else if (this.type === 'bat') {
      ctx.fillStyle = '#64748b'; // bat
      ctx.fillRect(rx + 4, ry + 10, 20, 12);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(rx, ry + 6, 10, 8);
      ctx.fillRect(rx + 18, ry + 6, 10, 8);
    } else if (this.type === 'fire') {
      ctx.fillStyle = '#f59e0b'; // fire spirit
      ctx.fillRect(rx + 6, ry + 4, 16, 22);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(rx + 10, ry + 10, 8, 16);
    } else {
      ctx.fillStyle = '#475569';
      ctx.fillRect(rx + 4, ry + 4, 24, 24);
    }
  }
}
