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
    if (this.type === 'guardian') {
      this.width = 34;
      this.height = 42;
    }
  }

  public update(dtScale: number = 1) {
    this.floatOffset += 0.07 * dtScale;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (this.isCollected) return;
    const rx = Math.floor(this.x - cameraX);
    const bob = this.type === 'guardian' ? 0 : Math.sin(this.floatOffset) * 4;
    const ry = Math.floor(this.y - cameraY + bob);

    ctx.save();
    if (this.type === 'coin') {
      ctx.shadowColor = '#fbbf24';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx + 10, ry + 10, 4, 4); // Classic square coin hole (Ryo)
    } else if (this.type === 'gem') {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(rx + 12, ry + 1);
      ctx.lineTo(rx + 22, ry + 12);
      ctx.lineTo(rx + 12, ry + 23);
      ctx.lineTo(rx + 2, ry + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(rx + 10, ry + 8, 4, 6);
    } else if (this.type === 'scroll') {
      // Hidden Ninja Scroll
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(rx + 3, ry + 6, 18, 12);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(rx + 1, ry + 4, 4, 16);
      ctx.fillRect(rx + 19, ry + 4, 4, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(rx + 10, ry + 6, 4, 12);
    } else if (this.type === 'crystal') {
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.moveTo(rx + 12, ry - 4);
      ctx.lineTo(rx + 24, ry + 11);
      ctx.lineTo(rx + 18, ry + 26);
      ctx.lineTo(rx + 6, ry + 26);
      ctx.lineTo(rx, ry + 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(rx + 10, ry + 7, 4, 10);
    } else if (this.type === 'heart') {
      ctx.shadowColor = '#ef4444';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(rx + 8, ry + 9, 5.5, 0, Math.PI * 2);
      ctx.arc(rx + 16, ry + 9, 5.5, 0, Math.PI * 2);
      ctx.moveTo(rx + 3, ry + 11);
      ctx.lineTo(rx + 12, ry + 21);
      ctx.lineTo(rx + 21, ry + 11);
      ctx.fill();
    } else if (this.type === 'life') {
      // Jade Ninja Mask Extra Life
      ctx.shadowColor = '#10b981';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#052e16';
      ctx.fillRect(rx + 6, ry + 10, 12, 4);
    } else if (this.type === 'guardian') {
      // Bamboo Cage with Village Guardian spirit inside
      ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.beginPath();
      ctx.arc(rx + 17, ry + 22, 18, 0, Math.PI * 2);
      ctx.fill();
      // Spirit silhouette
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(rx + 17, ry + 16, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(rx + 11, ry + 22, 12, 16);
      // Cage bars
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 3;
      ctx.strokeRect(rx + 2, ry + 2, 30, 38);
      ctx.beginPath();
      ctx.moveTo(rx + 11, ry + 2);
      ctx.lineTo(rx + 11, ry + 40);
      ctx.moveTo(rx + 23, ry + 2);
      ctx.lineTo(rx + 23, ry + 40);
      ctx.stroke();
    }
    ctx.restore();
  }
}
