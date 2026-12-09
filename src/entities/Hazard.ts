import { HazardConfig } from '../types/game';

export class Hazard {
  public id: string;
  public type: HazardConfig['type'];
  public x: number;
  public y: number;
  public baseX: number;
  public baseY: number;
  public width: number;
  public height: number;
  public moveRange?: HazardConfig['moveRange'];
  private phase: number = 0;
  private spin: number = 0;
  private icicleTriggered: boolean = false;
  private icicleVy: number = 0;
  public isActive: boolean = true;

  constructor(config: HazardConfig) {
    this.id = config.id;
    this.type = config.type;
    this.x = config.x;
    this.y = config.y;
    this.baseX = config.x;
    this.baseY = config.y;
    this.width = config.width;
    this.height = config.height;
    this.moveRange = config.moveRange;
  }

  public reset() {
    this.x = this.baseX;
    this.y = this.baseY;
    this.icicleTriggered = false;
    this.icicleVy = 0;
    this.isActive = true;
  }

  public update(playerX: number, playerY: number, dtScale: number = 1) {
    if (this.type === 'saw') {
      this.spin += 0.22 * dtScale;
      if (this.moveRange) {
        this.phase += 0.03 * this.moveRange.speed * dtScale;
        this.x = this.baseX + Math.sin(this.phase) * this.moveRange.dx;
        this.y = this.baseY + Math.sin(this.phase) * this.moveRange.dy;
      }
    } else if (this.type === 'icicle' && this.isActive) {
      if (!this.icicleTriggered && Math.abs(playerX - this.x) < 65 && playerY > this.y) {
        this.icicleTriggered = true;
      }
      if (this.icicleTriggered) {
        this.icicleVy += 0.42 * dtScale;
        this.y += this.icicleVy * dtScale;
        if (this.y > this.baseY + 520) {
          this.isActive = false;
        }
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (!this.isActive) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    ctx.save();
    if (this.type === 'spikes') {
      const spikeW = 14;
      const count = Math.max(1, Math.floor(this.width / spikeW));
      ctx.fillStyle = '#09090b';
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        ctx.moveTo(rx + i * spikeW, ry + this.height);
        ctx.lineTo(rx + i * spikeW + spikeW / 2, ry);
        ctx.lineTo(rx + (i + 1) * spikeW, ry + this.height);
        ctx.closePath();
        ctx.fill();

        // Crimson metallic tip glint
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx + i * spikeW + spikeW * 0.3, ry + 7);
        ctx.lineTo(rx + i * spikeW + spikeW / 2, ry);
        ctx.lineTo(rx + i * spikeW + spikeW * 0.7, ry + 7);
        ctx.stroke();
      }
    } else if (this.type === 'lava') {
      const glow = ctx.createLinearGradient(rx, ry - 14, rx, ry + this.height);
      glow.addColorStop(0, 'rgba(249, 115, 22, 0)');
      glow.addColorStop(0.35, '#f97316');
      glow.addColorStop(1, '#991b1b');
      ctx.fillStyle = glow;
      ctx.fillRect(rx, ry - 14, this.width, this.height + 14);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(rx, ry, this.width, 3);
    } else if (this.type === 'poison') {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.fillRect(rx, ry, this.width, this.height);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(rx, ry, this.width, 3);
    } else if (this.type === 'saw') {
      const cx = rx + this.width / 2;
      const cy = ry + this.height / 2;
      const radius = this.width / 2;
      ctx.translate(cx, cy);
      ctx.rotate(this.spin);
      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const teeth = 8;
      for (let i = 0; i < teeth * 2; i++) {
        const r = i % 2 === 0 ? radius : radius * 0.62;
        const a = (i * Math.PI) / teeth;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'icicle') {
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + this.width, ry);
      ctx.lineTo(rx + this.width / 2, ry + this.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}
