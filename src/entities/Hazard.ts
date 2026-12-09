import { HazardConfig } from '../types/game';

export class Hazard {
  public id: string;
  public type: HazardConfig['type'];
  public x: number;
  public y: number;
  public width: number;
  public height: number;

  constructor(config: HazardConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.width = config.width;
    this.height = config.height;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    if (this.type === 'spikes') {
      ctx.fillStyle = '#94a3b8';
      const spikeWidth = 16;
      const count = Math.ceil(this.width / spikeWidth);
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(rx + i * spikeWidth, ry + this.height);
        ctx.lineTo(rx + i * spikeWidth + spikeWidth / 2, ry);
        ctx.lineTo(rx + (i + 1) * spikeWidth, ry + this.height);
        ctx.closePath();
        ctx.fill();
      }
    } else if (this.type === 'lava') {
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(rx, ry, this.width, this.height);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(rx, ry, this.width, 6);
    }
  }
}
