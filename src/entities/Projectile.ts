export class Projectile {
  public x: number;
  public y: number;
  public vx: number;
  public vy: number = 0;
  public width: number = 16;
  public height: number = 16;
  public isAlive: boolean = true;
  private rotation: number = 0;

  constructor(x: number, y: number, direction: 'left' | 'right') {
    this.x = x;
    this.y = y;
    this.vx = direction === 'right' ? 10 : -10;
  }

  public update() {
    this.x += this.vx;
    this.rotation += 0.4;
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    if (!this.isAlive) return;
    const rx = Math.floor(this.x - cameraX);
    const ry = Math.floor(this.y - cameraY);

    ctx.save();
    ctx.translate(rx + 8, ry + 8);
    ctx.rotate(this.rotation);

    // Shuriken star shape
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.lineTo(0, -8);
      ctx.lineTo(3, -3);
    }
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }
}
