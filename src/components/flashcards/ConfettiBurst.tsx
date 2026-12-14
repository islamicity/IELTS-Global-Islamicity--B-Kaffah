import React, { useEffect, useRef } from 'react';

interface ConfettiBurstProps {
  triggerKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  shape: 'ribbon' | 'diamond' | 'circle';
  opacity: number;
  drag: number;
}

const CONFETTI_COLORS = [
  '#f59e0b', // warm amber gold
  '#fbbf24', // bright gold
  '#059669', // emerald
  '#10b981', // bright emerald
  '#0d9488', // teal
  '#fde68a', // champagne gold
  '#d97706'  // deep amber
];

export const ConfettiBurst: React.FC<ConfettiBurstProps> = ({ triggerKey }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (triggerKey <= 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];
    const shapes: Particle['shape'][] = ['ribbon', 'diamond', 'circle'];

    const spawnWave = (originX: number, originY: number, angleCenter: number, spread: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = angleCenter + (Math.random() - 0.5) * spread;
        const speed = 7 + Math.random() * 11;
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 6 + Math.random() * 6,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.16,
          tiltAngle: Math.random() * Math.PI * 2,
          tiltSpeed: 0.08 + Math.random() * 0.1,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          opacity: 1,
          drag: 0.985
        });
      }
    };

    const w = window.innerWidth;
    const h = window.innerHeight;

    // Twin celebratory launches + center crown shower
    spawnWave(w * 0.2, h * 0.65, -Math.PI * 0.36, Math.PI * 0.38, 55);
    spawnWave(w * 0.8, h * 0.65, -Math.PI * 0.64, Math.PI * 0.38, 55);
    spawnWave(w * 0.5, h * 0.18, Math.PI * 0.5, Math.PI * 0.9, 45);

    const startTime = performance.now();
    const maxDurationMs = 4200;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + 0.24; // gravity
        p.x += p.vx + Math.sin(p.tiltAngle) * 0.65;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.tiltAngle += p.tiltSpeed;

        if (elapsed > 2600) {
          p.opacity = Math.max(0, p.opacity - 0.025);
        }

        if (p.opacity <= 0.01 || p.y > window.innerHeight + 40) {
          continue;
        }

        aliveCount++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tiltAngle))));
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;

        if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.3, p.size * 1.2, p.size * 0.55);
        } else if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.65);
          ctx.lineTo(p.size * 0.5, 0);
          ctx.lineTo(0, p.size * 0.65);
          ctx.lineTo(-p.size * 0.5, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.restore();

      if (aliveCount > 0 && elapsed < maxDurationMs) {
        animId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [triggerKey]);

  if (triggerKey <= 0) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-50"
    />
  );
};
