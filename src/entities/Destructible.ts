import { DestructibleConfig } from '../types/game';

export class Destructible {
  public id: string;
  public type: DestructibleConfig['type'];
  public x: number;
  public y: number;
  public width: number = 30;
  public height: number = 32;
  public drop: DestructibleConfig['drop'];
  public isBroken: boolean = false;

  constructor(config: DestructibleConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.drop = config.drop;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (this.isBroken) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    ctx.save();
    if (this.type === 'crate') {
      ctx.fillStyle = '#1c120d';
      ctx.fillRect(rx, ry, this.width, this.height);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.strokeRect(rx + 1, ry + 1, this.width - 2, this.height - 2);
      ctx.beginPath();
      ctx.moveTo(rx + 2, ry + 2);
      ctx.lineTo(rx + this.width - 2, ry + this.height - 2);
      ctx.moveTo(rx + this.width - 2, ry + 2);
      ctx.lineTo(rx + 2, ry + this.height - 2);
      ctx.stroke();
    } else {
      // Ceramic sake jar
      ctx.fillStyle = '#291512';
      ctx.beginPath();
      ctx.ellipse(rx + 15, ry + 18, 12, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#1c100d';
      ctx.fillRect(rx + 9, ry + 2, 12, 5);
    }
    ctx.restore();
  }
}
