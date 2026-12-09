import { CollectibleConfig } from '../types/game';

export class Collectible {
  public id: string;
  public type: CollectibleConfig['type'];
  public x: number;
  public y: number;
  public width: number = 24;
  public height: number = 24;
  public isCollected: boolean = false;
  private floatOffset: number = Math.random() * Math.PI * 2;

  constructor(config: CollectibleConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
  }

  public update() {
    this.floatOffset += 0.08;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (this.isCollected) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY + Math.sin(this.floatOffset) * 4);

    if (this.type === 'coin') {
      ctx.fillStyle = '#fbbf24'; // Gold coin
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 12, 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'gem') {
      ctx.fillStyle = '#38bdf8'; // Blue gem
      ctx.beginPath();
      ctx.moveTo(rx + 12, ry + 2);
      ctx.lineTo(rx + 22, ry + 12);
      ctx.lineTo(rx + 12, ry + 22);
      ctx.lineTo(rx + 2, ry + 12);
      ctx.closePath();
      ctx.fill();
    } else if (this.type === 'crystal') {
      ctx.fillStyle = '#c084fc'; // Sacred crystal
      ctx.beginPath();
      ctx.moveTo(rx + 12, ry);
      ctx.lineTo(rx + 24, ry + 10);
      ctx.lineTo(rx + 18, ry + 24);
      ctx.lineTo(rx + 6, ry + 24);
      ctx.lineTo(rx, ry + 10);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(rx + 10, ry + 8, 4, 8);
    } else if (this.type === 'heart') {
      ctx.fillStyle = '#ef4444'; // Health heart
      ctx.fillRect(rx + 4, ry + 8, 16, 12);
      ctx.beginPath();
      ctx.arc(rx + 8, ry + 8, 6, 0, Math.PI * 2);
      ctx.arc(rx + 16, ry + 8, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
