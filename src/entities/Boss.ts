import { BossConfig } from '../types/game';
import { AABB, Physics } from '../game/Physics';

export class Boss {
  public type: BossConfig['type'];
  public x: number;
  public y: number;
  public width: number = 64;
  public height: number = 72;
  public vx: number = 2;
  public vy: number = 0;
  public isGrounded: boolean = false;
  public health: number;
  public maxHealth: number;
  public isAlive: boolean = true;
  public attackTimer: number = 0;

  constructor(config: BossConfig) {
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.health = config.health;
    this.maxHealth = config.maxHealth;
  }

  public update(platforms: AABB[], playerX: number) {
    if (!this.isAlive) return;

    // Boss patrol and attack tracking towards player
    if (playerX < this.x) {
      this.vx = -1.5;
    } else {
      this.vx = 1.5;
    }

    this.x += this.vx;
    this.vy += 0.5;
    Physics.resolveCollisions(this, platforms);
  }

  public takeDamage(amount: number): boolean {
    this.health -= amount;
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

    // Large menacing boss design
    ctx.fillStyle = '#7f1d1d'; // dark red armor / boss body
    ctx.fillRect(rx + 8, ry + 12, 48, 56);

    // Horns / Crown
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(rx + 16, ry + 12);
    ctx.lineTo(rx + 8, ry - 4);
    ctx.lineTo(rx + 24, ry + 8);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(rx + 48, ry + 12);
    ctx.lineTo(rx + 56, ry - 4);
    ctx.lineTo(rx + 40, ry + 8);
    ctx.fill();

    // Glowing red eyes
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(rx + 16, ry + 22, 10, 6);
    ctx.fillRect(rx + 38, ry + 22, 10, 6);
  }
}
