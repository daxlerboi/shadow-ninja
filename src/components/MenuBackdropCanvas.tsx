import React, { useEffect, useRef } from 'react';

export const MenuBackdropCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let time = 0;

    const leaves = Array.from({ length: 28 }, () => ({
      x: Math.random() * 1400,
      y: Math.random() * 800,
      vx: -0.6 - Math.random() * 1.1,
      vy: 0.25 + Math.random() * 0.6,
      size: 3 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    }));

    const scarf = Array.from({ length: 9 }, () => ({ x: 0, y: 0 }));

    const render = () => {
      if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
      const w = canvas.width;
      const h = canvas.height;
      time += 0.03;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#09040a');
      sky.addColorStop(0.48, '#300b15');
      sky.addColorStop(1, '#7f1d1d');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Massive Crimson Blood Moon
      const moonX = w * 0.72;
      const moonY = h * 0.42;
      const moonR = Math.min(w, h) * 0.28;

      const glow = ctx.createRadialGradient(moonX, moonY, moonR * 0.65, moonX, moonY, moonR * 2.2);
      glow.addColorStop(0, 'rgba(239, 68, 68, 0.35)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Distant misty mountains
      ctx.fillStyle = '#1b070e';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        const y = h * 0.72 - Math.abs(Math.sin(x * 0.004) * 75 + Math.cos(x * 0.009) * 35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Pagoda silhouette on right cliff
      const pagX = w * 0.84;
      const pagY = h * 0.66;
      ctx.fillStyle = '#090306';
      for (let tier = 0; tier < 3; tier++) {
        const tw = 74 - tier * 16;
        const ty = pagY - tier * 38;
        ctx.fillRect(pagX - tw * 0.3, ty, tw * 0.6, 36);
        ctx.beginPath();
        ctx.moveTo(pagX - tw * 0.6, ty + 4);
        ctx.quadraticCurveTo(pagX, ty - 12, pagX + tw * 0.6, ty + 4);
        ctx.lineTo(pagX + tw * 0.45, ty + 11);
        ctx.lineTo(pagX - tw * 0.45, ty + 11);
        ctx.closePath();
        ctx.fill();
      }

      // Foreground cliff where Kai stands
      const cliffX = w * 0.7;
      const cliffY = h * 0.68;
      ctx.fillStyle = '#050305';
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h);
      ctx.lineTo(w * 0.58, cliffY + 12);
      ctx.lineTo(w, cliffY);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Kai Silhouette crouching on cliff edge facing left
      const kx = cliffX;
      const ky = cliffY - 4;
      const breathe = Math.sin(time * 1.4) * 1.5;

      // Flowing crimson scarf blowing in wind
      scarf[0] = { x: kx + 4, y: ky - 34 + breathe };
      for (let i = 1; i < scarf.length; i++) {
        const prev = scarf[i - 1];
        const targetX = prev.x + 11;
        const targetY = prev.y - 1.5 + Math.sin(time * 2.8 - i * 0.7) * (2.5 + i * 0.4);
        scarf[i].x += (targetX - scarf[i].x) * 0.35;
        scarf[i].y += (targetY - scarf[i].y) * 0.35;
      }
      ctx.strokeStyle = '#dc2626';
      ctx.lineCap = 'round';
      for (let i = 0; i < scarf.length - 1; i++) {
        ctx.lineWidth = Math.max(2, 7 - i * 0.65);
        ctx.beginPath();
        ctx.moveTo(scarf[i].x, scarf[i].y);
        ctx.lineTo(scarf[i + 1].x, scarf[i + 1].y);
        ctx.stroke();
      }

      // Katana on back
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(kx + 18, ky - 46 + breathe);
      ctx.lineTo(kx - 14, ky - 8 + breathe);
      ctx.stroke();

      // Ninja crouched body silhouette
      ctx.fillStyle = '#050305';
      ctx.beginPath();
      ctx.ellipse(kx, ky - 22 + breathe, 11, 14, -0.25, 0, Math.PI * 2);
      ctx.fill();
      // Legs
      ctx.lineWidth = 6.5;
      ctx.strokeStyle = '#050305';
      ctx.beginPath();
      ctx.moveTo(kx - 4, ky - 14);
      ctx.lineTo(kx - 14, ky - 2);
      ctx.moveTo(kx + 5, ky - 12);
      ctx.lineTo(kx + 14, ky + 2);
      ctx.stroke();
      // Head
      ctx.beginPath();
      ctx.arc(kx - 2, ky - 40 + breathe, 10, 0, Math.PI * 2);
      ctx.fill();
      // Glowing eye
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(kx - 9, ky - 42 + breathe, 5, 2.5);

      // Drifting Bamboo Leaves
      ctx.fillStyle = 'rgba(15, 5, 10, 0.7)';
      for (const l of leaves) {
        l.phase += 0.04;
        l.x += l.vx;
        l.y += l.vy + Math.sin(l.phase) * 0.4;
        if (l.x < -20) l.x = w + 20;
        if (l.y > h + 20) l.y = -20;

        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.phase);
        ctx.beginPath();
        ctx.ellipse(0, 0, l.size * 1.8, l.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block pointer-events-none" />;
};
