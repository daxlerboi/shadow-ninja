export class Projectile {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number;
  public width: number = 16;
  public height: number = 16;
  public isAlive: boolean = true;
  public isEnemy: boolean;
  public damage: number;
  public kind: 'shuriken' | 'fireball' | 'ice' | 'shadow';
  private rotation: number = 0;

  constructor(
    x: number,
    y: number,
    vx: number,
    vy: number = 0,
    options?: {
      isEnemy?: boolean;
      damage?: number;
      kind?: 'shuriken' | 'fireball' | 'ice' | 'shadow';
    }
  ) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.isEnemy = options?.isEnemy ?? false;
    this.damage = options?.damage ?? 1;
    this.kind = options?.kind ?? 'shuriken';
  }

  public update(dtScale: number = 1) {
    this.x += this.vx * dtScale;
    this.y += this.vy * dtScale;
    this.rotation += 0.45 * dtScale;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (!this.isAlive) return;
    const rx = this.x - cameraX;
    const ry = this.y - cameraY;

    ctx.save();
    ctx.translate(rx + 8, ry + 8);

    if (this.kind === 'shuriken') {
      ctx.rotate(this.rotation);
      ctx.fillStyle = '#e2e8f0';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.moveTo(0, 0);
        ctx.lineTo(2.5, -2.5);
        ctx.lineTo(0, -9);
        ctx.lineTo(-2.5, -2.5);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const color =
        this.kind === 'fireball' ? '#f97316' : this.kind === 'ice' ? '#38bdf8' : '#e11d48';
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
