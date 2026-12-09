import { WorldTheme, PlatformConfig } from '../types/game';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface ThemePalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  moonColor: string;
  moonGlow: string;
  mountainFar: string;
  mountainMid: string;
  mountainNear: string;
  fogColor: string;
  terrainFill: string;
  terrainRim: string;
  iceRim: string;
  moteColor: string;
}

const PALETTES: Record<WorldTheme, ThemePalette> = {
  bamboo: {
    skyTop: '#061a1c',
    skyMid: '#0f3936',
    skyBottom: '#2d6854',
    moonColor: '#fef3c7',
    moonGlow: 'rgba(253, 230, 138, 0.22)',
    mountainFar: '#0a2927',
    mountainMid: '#071d1d',
    mountainNear: '#041213',
    fogColor: 'rgba(110, 231, 183, 0.08)',
    terrainFill: '#05080a',
    terrainRim: '#1e4e44',
    iceRim: '#38bdf8',
    moteColor: 'rgba(167, 243, 208, 0.7)',
  },
  village: {
    skyTop: '#160912',
    skyMid: '#4c1622',
    skyBottom: '#9f2c27',
    moonColor: '#fde68a',
    moonGlow: 'rgba(248, 113, 113, 0.28)',
    mountainFar: '#2e0f18',
    mountainMid: '#1d0a11',
    mountainNear: '#110509',
    fogColor: 'rgba(251, 146, 60, 0.09)',
    terrainFill: '#060507',
    terrainRim: '#5c261d',
    iceRim: '#38bdf8',
    moteColor: 'rgba(253, 186, 116, 0.75)',
  },
  snow: {
    skyTop: '#071124',
    skyMid: '#112a46',
    skyBottom: '#28527a',
    moonColor: '#e0f2fe',
    moonGlow: 'rgba(125, 211, 252, 0.24)',
    mountainFar: '#0d2138',
    mountainMid: '#081526',
    mountainNear: '#040c17',
    fogColor: 'rgba(186, 230, 253, 0.1)',
    terrainFill: '#05080e',
    terrainRim: '#284a6e',
    iceRim: '#bae6fd',
    moteColor: 'rgba(224, 242, 254, 0.85)',
  },
  lava: {
    skyTop: '#140606',
    skyMid: '#430f0c',
    skyBottom: '#8c2210',
    moonColor: '#fb923c',
    moonGlow: 'rgba(239, 68, 68, 0.3)',
    mountainFar: '#2c0b09',
    mountainMid: '#1b0706',
    mountainNear: '#0f0404',
    fogColor: 'rgba(239, 68, 68, 0.12)',
    terrainFill: '#070404',
    terrainRim: '#7c2d12',
    iceRim: '#38bdf8',
    moteColor: 'rgba(251, 146, 60, 0.85)',
  },
  castle: {
    skyTop: '#080514',
    skyMid: '#24103a',
    skyBottom: '#581c5c',
    moonColor: '#f43f5e',
    moonGlow: 'rgba(225, 29, 72, 0.28)',
    mountainFar: '#190a29',
    mountainMid: '#10061c',
    mountainNear: '#090310',
    fogColor: 'rgba(192, 132, 252, 0.08)',
    terrainFill: '#050308',
    terrainRim: '#581c87',
    iceRim: '#38bdf8',
    moteColor: 'rgba(216, 180, 254, 0.65)',
  },
};

export class Renderer {
  private motes: AmbientMote[] = [];
  private time: number = 0;

  constructor() {
    for (let i = 0; i < 48; i++) {
      this.motes.push({
        x: Math.random() * 1600,
        y: Math.random() * 900,
        vx: -0.4 - Math.random() * 0.8,
        vy: 0.3 + Math.random() * 0.7,
        size: 1.5 + Math.random() * 3,
        alpha: 0.3 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public update(
    dtScale: number,
    theme: WorldTheme,
    width: number,
    height: number
  ) {
    this.time += 0.02 * dtScale;
    const isRising = theme === 'lava';
    for (const m of this.motes) {
      m.phase += 0.04 * dtScale;
      m.x += (m.vx + Math.sin(m.phase) * 0.35) * dtScale;
      m.y += (isRising ? -Math.abs(m.vy) * 1.3 : m.vy) * dtScale;
      if (m.x < -20) m.x = width + 20;
      if (m.x > width + 20) m.x = -20;
      if (m.y > height + 20) m.y = -20;
      if (m.y < -20) m.y = height + 20;
    }
  }

  public drawBackdrop(
    ctx: CanvasRenderingContext2D,
    theme: WorldTheme,
    camX: number,
    camY: number,
    width: number,
    height: number
  ) {
    const pal = PALETTES[theme];

    // 1. Atmospheric Sky Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(0.55, pal.skyMid);
    grad.addColorStop(1, pal.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // 2. Giant Silhouette Moon / Eclipse Disc
    const moonX = width * 0.72 - (camX * 0.02) % 120;
    const moonY = height * 0.24 - (camY * 0.02);
    const moonRadius = Math.min(width, height) * 0.16;

    const halo = ctx.createRadialGradient(moonX, moonY, moonRadius * 0.6, moonX, moonY, moonRadius * 2.8);
    halo.addColorStop(0, pal.moonGlow);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius * 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.moonColor;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonRadius, 0, Math.PI * 2);
    ctx.fill();

    if (theme === 'castle') {
      // Eclipse inner void
      ctx.fillStyle = '#0a0414';
      ctx.beginPath();
      ctx.arc(moonX - moonRadius * 0.08, moonY - moonRadius * 0.05, moonRadius * 0.86, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Far Mountain Ridge Silhouette (parallax 0.1)
    this.drawMountainLayer(ctx, camX * 0.1, width, height, height * 0.56, 95, pal.mountainFar, 1);

    // 4. Mid Silhouette Layer: Mountains + Biomes (Pagodas / Bamboo / Spires) (parallax 0.25)
    this.drawMountainLayer(ctx, camX * 0.24, width, height, height * 0.68, 75, pal.mountainMid, 2.3);
    this.drawBiomeSilhouettes(ctx, theme, camX * 0.35, width, height, pal.mountainNear);

    // 5. Drifting Horizon Mist Band
    const mistGrad = ctx.createLinearGradient(0, height * 0.55, 0, height);
    mistGrad.addColorStop(0, 'rgba(0,0,0,0)');
    mistGrad.addColorStop(0.5, pal.fogColor);
    mistGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);
  }

  private drawMountainLayer(
    ctx: CanvasRenderingContext2D,
    scrollX: number,
    width: number,
    height: number,
    baseY: number,
    amp: number,
    color: string,
    seed: number
  ) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    const step = 48;
    for (let sx = -step; sx <= width + step; sx += step) {
      const wx = sx + scrollX;
      const ridge =
        Math.sin(wx * 0.003 * seed) * amp * 0.6 +
        Math.cos(wx * 0.007 * seed + 1.4) * amp * 0.4;
      ctx.lineTo(sx, baseY - Math.abs(ridge));
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
  }

  private drawBiomeSilhouettes(
    ctx: CanvasRenderingContext2D,
    theme: WorldTheme,
    scrollX: number,
    width: number,
    height: number,
    color: string
  ) {
    ctx.fillStyle = color;
    const spacing = theme === 'bamboo' ? 110 : 280;
    const startIdx = Math.floor(scrollX / spacing) - 1;
    const endIdx = startIdx + Math.ceil(width / spacing) + 3;

    for (let i = startIdx; i < endIdx; i++) {
      const sx = i * spacing - scrollX;
      const hRand = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;

      if (theme === 'bamboo') {
        // Tall slender segmented bamboo stalks with leaf clusters
        const stalkX = sx + hRand * 40;
        const stalkW = 6 + (i % 3) * 2;
        const lean = Math.sin(this.time + i) * 6;
        ctx.strokeStyle = color;
        ctx.lineWidth = stalkW;
        ctx.beginPath();
        ctx.moveTo(stalkX, height);
        ctx.quadraticCurveTo(stalkX + lean * 0.5, height * 0.5, stalkX + lean, 30 + hRand * 120);
        ctx.stroke();

        // Bamboo leaf tufts
        ctx.fillStyle = color;
        for (let l = 0; l < 3; l++) {
          const ly = 110 + l * 90 + hRand * 40;
          ctx.beginPath();
          ctx.ellipse(stalkX + lean * 0.7 + 16, ly, 18, 4, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(stalkX + lean * 0.7 - 14, ly + 12, 16, 4, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (theme === 'village') {
        // Traditional Japanese Pagoda & Torii silhouettes
        const baseY = height - 40;
        if (i % 2 === 0) {
          // Pagoda tower
          const px = sx + 40;
          for (let tier = 0; tier < 3; tier++) {
            const tw = 90 - tier * 18;
            const ty = baseY - 120 - tier * 52;
            ctx.fillRect(px - tw * 0.35, ty, tw * 0.7, 48);
            // Curved eaves
            ctx.beginPath();
            ctx.moveTo(px - tw * 0.65, ty + 6);
            ctx.quadraticCurveTo(px, ty - 14, px + tw * 0.65, ty + 6);
            ctx.lineTo(px + tw * 0.5, ty + 14);
            ctx.lineTo(px - tw * 0.5, ty + 14);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillRect(sx + 38, baseY - 295, 4, 30);
        } else {
          // Pine tree silhouette
          ctx.fillRect(sx + 80, baseY - 110, 10, 110);
          ctx.beginPath();
          ctx.ellipse(sx + 85, baseY - 115, 42, 14, 0, 0, Math.PI * 2);
          ctx.ellipse(sx + 65, baseY - 95, 30, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (theme === 'snow') {
        // Jagged frosted pine trees
        const px = sx + hRand * 70;
        const treeH = 140 + hRand * 90;
        ctx.beginPath();
        ctx.moveTo(px, height - treeH);
        ctx.lineTo(px - 38, height);
        ctx.lineTo(px + 38, height);
        ctx.closePath();
        ctx.fill();
      } else if (theme === 'lava') {
        // Volcanic obsidian jagged spires
        const px = sx + 20;
        const spireH = 150 + hRand * 120;
        ctx.beginPath();
        ctx.moveTo(px, height);
        ctx.lineTo(px + 25, height - spireH);
        ctx.lineTo(px + 55, height);
        ctx.closePath();
        ctx.fill();
      } else {
        // Dark Castle battlements & towers
        const px = sx + 20;
        const towerH = 180 + (i % 2) * 70;
        ctx.fillRect(px, height - towerH, 68, towerH);
        ctx.beginPath();
        ctx.moveTo(px - 14, height - towerH);
        ctx.lineTo(px + 34, height - towerH - 42);
        ctx.lineTo(px + 82, height - towerH);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  public drawPlatforms(
    ctx: CanvasRenderingContext2D,
    platforms: { x: number; y: number; width: number; height: number; type: PlatformConfig['type']; visible: boolean; shakeX?: number }[],
    theme: WorldTheme,
    camX: number,
    camY: number,
    viewWidth: number
  ) {
    const pal = PALETTES[theme];

    for (const plat of platforms) {
      if (!plat.visible) continue;
      const rx = Math.floor(plat.x + (plat.shakeX || 0) - camX);
      const ry = Math.floor(plat.y - camY);
      if (rx + plat.width < -20 || rx > viewWidth + 20) continue;

      if (plat.type === 'bridge') {
        // Wooden bridge planks
        ctx.fillStyle = '#18100c';
        ctx.fillRect(rx, ry, plat.width, 10);
        ctx.fillStyle = '#5c3a21';
        for (let px = 0; px < plat.width; px += 18) {
          ctx.fillRect(rx + px + 1, ry + 1, 14, 5);
        }
        // Rope posts at ends
        ctx.fillStyle = '#0c0806';
        ctx.fillRect(rx + 2, ry - 18, 5, 18);
        ctx.fillRect(rx + plat.width - 7, ry - 18, 5, 18);
        continue;
      }

      // Main jet-black silhouette body
      ctx.fillStyle = plat.type === 'falling' ? '#1c1210' : plat.type === 'disappearing' ? '#1e1b2e' : pal.terrainFill;
      ctx.fillRect(rx, ry, plat.width, plat.height);

      // Subtle stone / rim highlight along top & edges
      const rimColor = plat.type === 'ice' ? pal.iceRim : plat.type === 'moving' ? '#f59e0b' : pal.terrainRim;
      ctx.fillStyle = rimColor;
      ctx.fillRect(rx, ry, plat.width, plat.type === 'ice' ? 4 : 2.5);

      // Wall vertical rim indicator for wall-jump walls
      if (plat.type === 'wall') {
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        ctx.fillRect(rx, ry, 2, plat.height);
        ctx.fillRect(rx + plat.width - 2, ry, 2, plat.height);
      }

      // Silhouette grass tufts / details on solid ground
      if (plat.type === 'solid' && plat.width >= 60) {
        ctx.fillStyle = pal.terrainFill;
        for (let gx = 12; gx < plat.width - 14; gx += 26) {
          const gh = 5 + ((gx * 7) % 5);
          ctx.beginPath();
          ctx.moveTo(rx + gx, ry);
          ctx.lineTo(rx + gx + 3, ry - gh);
          ctx.lineTo(rx + gx + 6, ry);
          ctx.fill();
        }
      }
    }
  }

  public drawCheckpoint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    activated: boolean,
    camX: number,
    camY: number
  ) {
    const rx = Math.floor(x - camX);
    const ry = Math.floor(y - camY);

    // Stone lantern silhouette (Toro)
    ctx.fillStyle = '#09090b';
    ctx.fillRect(rx + 8, ry + 14, 8, 38); // Pillar
    ctx.fillRect(rx + 2, ry + 48, 20, 6); // Base
    ctx.fillRect(rx + 4, ry + 4, 16, 12); // Lantern housing

    // Pagoda stone cap
    ctx.beginPath();
    ctx.moveTo(rx - 2, ry + 5);
    ctx.lineTo(rx + 12, ry - 6);
    ctx.lineTo(rx + 26, ry + 5);
    ctx.closePath();
    ctx.fill();

    if (activated) {
      // Warm glowing spirit flame inside lantern
      const flicker = 0.85 + Math.sin(this.time * 5) * 0.15;
      const glow = ctx.createRadialGradient(rx + 12, ry + 10, 2, rx + 12, ry + 10, 38 * flicker);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.9)');
      glow.addColorStop(0.4, 'rgba(249, 115, 22, 0.35)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 10, 38 * flicker, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(rx + 8, ry + 7, 8, 7);
    } else {
      ctx.fillStyle = '#27272a';
      ctx.fillRect(rx + 8, ry + 7, 8, 7);
    }
  }

  public drawExitTorii(
    ctx: CanvasRenderingContext2D,
    door: { x: number; y: number; width: number; height: number },
    locked: boolean,
    camX: number,
    camY: number
  ) {
    const rx = Math.floor(door.x - camX);
    const ry = Math.floor(door.y - camY);

    // Portal Aura
    if (!locked) {
      const pulse = 0.9 + Math.sin(this.time * 3) * 0.1;
      const portalGrad = ctx.createRadialGradient(
        rx + door.width / 2,
        ry + door.height / 2,
        4,
        rx + door.width / 2,
        ry + door.height / 2,
        door.width * 1.1 * pulse
      );
      portalGrad.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
      portalGrad.addColorStop(0.5, 'rgba(234, 88, 12, 0.45)');
      portalGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = portalGrad;
      ctx.beginPath();
      ctx.arc(rx + door.width / 2, ry + door.height / 2, door.width * 1.1 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // Torii Gate silhouette
    ctx.fillStyle = locked ? '#1f2937' : '#09090b';
    // Left and right pillars
    ctx.fillRect(rx + 4, ry + 12, 9, door.height - 12);
    ctx.fillRect(rx + door.width - 13, ry + 12, 9, door.height - 12);
    // Lower crossbeam (Nuki)
    ctx.fillRect(rx - 4, ry + 26, door.width + 8, 7);
    // Upper curved lintel (Kasagi)
    ctx.fillStyle = locked ? '#374151' : '#991b1b';
    ctx.beginPath();
    ctx.moveTo(rx - 14, ry + 6);
    ctx.quadraticCurveTo(rx + door.width / 2, ry + 14, rx + door.width + 14, ry + 6);
    ctx.lineTo(rx + door.width + 10, ry + 15);
    ctx.quadraticCurveTo(rx + door.width / 2, ry + 20, rx - 10, ry + 15);
    ctx.closePath();
    ctx.fill();
  }

  public drawForegroundMotes(
    ctx: CanvasRenderingContext2D,
    theme: WorldTheme,
    quality: 'low' | 'medium' | 'high' = 'high'
  ) {
    const pal = PALETTES[theme];
    const limit = quality === 'low' ? 12 : quality === 'medium' ? 26 : this.motes.length;
    ctx.fillStyle = pal.moteColor;
    for (let i = 0; i < limit; i++) {
      const m = this.motes[i];
      ctx.save();
      ctx.globalAlpha = m.alpha;
      if (theme === 'bamboo') {
        ctx.translate(m.x, m.y);
        ctx.rotate(m.phase);
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 1.6, m.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
