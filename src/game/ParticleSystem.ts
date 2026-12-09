export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'spark' | 'leaf' | 'ring';
  angle: number;
  spin: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SlashArc {
  x: number;
  y: number;
  facing: 'left' | 'right';
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  type: 'katana' | 'dash';
  dashLength?: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private texts: FloatingText[] = [];
  private slashArcs: SlashArc[] = [];

  public emit(
    x: number,
    y: number,
    color: string,
    count: number = 8,
    speed: number = 4,
    options?: {
      gravity?: number;
      size?: number;
      shape?: Particle['shape'];
      spreadAngle?: number;
      baseAngle?: number;
      life?: number;
    }
  ) {
    const grav = options?.gravity ?? 0.22;
    const baseSize = options?.size ?? 3.5;
    const shape = options?.shape ?? 'circle';
    const spread = options?.spreadAngle ?? Math.PI * 2;
    const baseAngle = options?.baseAngle ?? 0;
    const baseLife = options?.life ?? 26;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      const life = baseLife * (0.6 + Math.random() * 0.6);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - (grav > 0 ? 1.2 : 0),
        color,
        size: baseSize * (0.65 + Math.random() * 0.7),
        life,
        maxLife: life,
        gravity: grav,
        shape,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.25,
      });
    }
  }

  public emitRing(x: number, y: number, color: string, size: number = 40) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      color,
      size,
      life: 18,
      maxLife: 18,
      gravity: 0,
      shape: 'ring',
      angle: 0,
      spin: 0,
    });
  }

  public emitSlash(
    x: number,
    y: number,
    facing: 'left' | 'right',
    radius: number,
    color: string = '#f8fafc',
    type: 'katana' | 'dash' = 'katana',
    dashLength: number = 140
  ) {
    this.slashArcs.push({
      x,
      y,
      facing,
      radius,
      life: type === 'dash' ? 16 : 10,
      maxLife: type === 'dash' ? 16 : 10,
      color,
      type,
      dashLength,
    });
  }

  public emitText(x: number, y: number, text: string, color: string = '#fbbf24') {
    this.texts.push({
      x,
      y,
      text,
      color,
      life: 45,
      maxLife: 45,
    });
  }

  public update(dtScale: number = 1) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dtScale;
      p.y += p.vy * dtScale;
      p.vy += p.gravity * dtScale;
      p.angle += p.spin * dtScale;
      p.life -= dtScale;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y -= 0.8 * dtScale;
      t.life -= dtScale;
      if (t.life <= 0) {
        this.texts.splice(i, 1);
      }
    }

    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      const s = this.slashArcs[i];
      s.life -= dtScale;
      if (s.life <= 0) {
        this.slashArcs.splice(i, 1);
      }
    }
  }

  public draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      const sx = p.x - cameraX;
      const sy = p.y - cameraY;

      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.shape === 'ring') {
        const progress = 1 - alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3 * alpha;
        ctx.beginPath();
        ctx.arc(sx, sy, 8 + progress * p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'spark') {
        ctx.fillStyle = p.color;
        ctx.translate(sx, sy);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.size * 1.8, -p.size * 0.35, p.size * 3.6, p.size * 0.7);
      } else if (p.shape === 'leaf') {
        ctx.fillStyle = p.color;
        ctx.translate(sx, sy);
        ctx.rotate(p.angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Draw crisp glowing slash arcs
    for (const s of this.slashArcs) {
      const alpha = Math.max(0, s.life / s.maxLife);
      const sx = s.x - cameraX;
      const sy = s.y - cameraY;
      ctx.save();
      ctx.globalAlpha = alpha;

      if (s.type === 'katana') {
        ctx.translate(sx, sy);
        if (s.facing === 'left') ctx.scale(-1, 1);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5 * alpha;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#ef4444';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, -Math.PI * 0.42, Math.PI * 0.35);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5 * alpha;
        ctx.beginPath();
        ctx.arc(2, 0, s.radius * 0.92, -Math.PI * 0.35, Math.PI * 0.28);
        ctx.stroke();
      } else {
        // Shadow Dash slash streak
        const dir = s.facing === 'right' ? 1 : -1;
        const len = s.dashLength || 140;
        const grad = ctx.createLinearGradient(sx - dir * len, sy, sx + dir * 24, sy);
        grad.addColorStop(0, 'rgba(220, 38, 38, 0)');
        grad.addColorStop(0.6, 'rgba(239, 68, 68, 0.9)');
        grad.addColorStop(1, '#ffffff');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 10 * alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(sx - dir * len, sy);
        ctx.lineTo(sx + dir * 24, sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Draw floating texts
    for (const t of this.texts) {
      const alpha = Math.max(0, t.life / t.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(t.text, t.x - cameraX + 1, t.y - cameraY + 1);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x - cameraX, t.y - cameraY);
      ctx.restore();
    }
  }
}
