'use client';

import React, { useEffect, useRef } from 'react';

interface StarParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  baseAlpha: number;
  pulseSpeed: number;
  pulsePhase: number;
  twinkleEnergy: number;
  color: string;
}

const STAR_PALETTE = ['#FFE699', '#D4AF37', '#e2e8f0'];

export const CosmicBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    const SCALE = 0.75;
    let width = (canvas.width = Math.max(480, Math.floor(window.innerWidth * SCALE)));
    let height = (canvas.height = Math.max(360, Math.floor(window.innerHeight * SCALE)));

    let resizeTimer: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (!canvas) return;
        const prevW = width;
        const prevH = height;
        width = canvas.width = Math.max(480, Math.floor(window.innerWidth * SCALE));
        height = canvas.height = Math.max(360, Math.floor(window.innerHeight * SCALE));
        const sx = width / Math.max(1, prevW);
        const sy = height / Math.max(1, prevH);
        for (let i = 0; i < particles.length; i++) {
          particles[i].x *= sx;
          particles[i].y *= sy;
        }
      }, 200);
    };
    window.addEventListener('resize', handleResize);

    // 75 hafif gece yıldızı (etkileşimli kıpraşma, O(N^2) çizgi hesabı yok)
    const particleCount = 75;
    const particles: StarParticle[] = Array.from({ length: particleCount }, (_, i) => {
      const baseVx = (Math.random() - 0.5) * 0.16;
      const baseVy = (Math.random() - 0.5) * 0.16;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: baseVx,
        vy: baseVy,
        baseVx,
        baseVy,
        radius: Math.random() * 1.35 + 0.55,
        baseAlpha: Math.random() * 0.35 + 0.18,
        pulseSpeed: Math.random() * 0.025 + 0.01,
        pulsePhase: Math.random() * Math.PI * 2,
        twinkleEnergy: 0,
        color: STAR_PALETTE[i % STAR_PALETTE.length],
      };
    });

    const mouse = { x: -9999, y: -9999, active: false, speed: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * width;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * height;
      if (mouse.active) {
        const dist = Math.hypot(nx - mouse.x, ny - mouse.y);
        mouse.speed = Math.min(20, dist);
      } else {
        mouse.speed = 4;
      }
      mouse.x = nx;
      mouse.y = ny;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      mouse.speed = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('blur', handlePointerLeave, { passive: true });

    const interactRadius = 125;
    const interactRadiusSq = interactRadius * interactRadius;
    let lastTime = performance.now();

    const render = (time: number) => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // ~35fps: fare tepkisi akıcı kalırken GPU/CPU yükünü düşük tutar
      if (time - lastTime < 28) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < interactRadiusSq) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / interactRadius;

            p.twinkleEnergy = Math.min(
              1,
              p.twinkleEnergy + falloff * (0.14 + mouse.speed * 0.022)
            );

            if (dist > 0.5) {
              const flutter = falloff * (0.06 + mouse.speed * 0.016);
              p.vx += (dx / dist) * flutter + (Math.random() - 0.5) * 0.05;
              p.vy += (dy / dist) * flutter + (Math.random() - 0.5) * 0.05;
            }
          }
        }

        // Hızı yavaşça doğal sakin akışa geri sönümle
        p.vx += (p.baseVx - p.vx) * 0.06;
        p.vy += (p.baseVy - p.vy) * 0.06;

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        p.pulsePhase += p.pulseSpeed * (1 + p.twinkleEnergy * 5.5);
        const shimmer = Math.sin(p.pulsePhase);
        const drawAlpha = Math.max(
          0.08,
          Math.min(0.95, p.baseAlpha + shimmer * (0.12 + p.twinkleEnergy * 0.25) + p.twinkleEnergy * 0.45)
        );
        const drawRadius = p.radius * (1 + p.twinkleEnergy * 0.65);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = drawAlpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, drawRadius, 0, Math.PI * 2);
        ctx.fill();

        // Kıpraşan yıldızlar için zarif 4 uçlu yıldız ışıltısı (+)
        if (p.twinkleEnergy > 0.12) {
          const glintLen = drawRadius * (2.6 + p.twinkleEnergy * 3.8);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 0.75;
          ctx.globalAlpha = Math.min(0.85, drawAlpha * 0.75 * p.twinkleEnergy);
          ctx.beginPath();
          ctx.moveTo(p.x - glintLen, p.y);
          ctx.lineTo(p.x + glintLen, p.y);
          ctx.moveTo(p.x, p.y - glintLen);
          ctx.lineTo(p.x, p.y + glintLen);
          ctx.stroke();
        }

        if (p.twinkleEnergy > 0) {
          p.twinkleEnergy *= 0.93;
          if (p.twinkleEnergy < 0.005) p.twinkleEnergy = 0;
        }
      }

      mouse.speed *= 0.88;
      ctx.globalAlpha = 1.0;
      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        background: 'radial-gradient(ellipse at 50% 0%, #15131a 0%, #0c0b10 55%, #070609 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
};
