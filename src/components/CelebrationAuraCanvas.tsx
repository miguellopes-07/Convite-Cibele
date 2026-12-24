import { useEffect, useRef } from 'react';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  phase: number;
  kind: 'orb' | 'ember' | 'burst';
  life: number;
  maxLife: number;
}

const PALETTE = ['#E11D48', '#F43F5E', '#EC4899', '#F472B6', '#FDA4AF'];

export function CelebrationAuraCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const particles: SparkParticle[] = [];

    // Initial celebratory radial burst in crimson & pink
    const burstCount = width < 640 ? 45 : 75;
    for (let i = 0; i < burstCount; i++) {
      const angle = (Math.PI * 2 * i) / burstCount + (Math.random() - 0.5) * 0.2;
      const speed = 2.2 + Math.random() * 5.8;
      particles.push({
        x: width * 0.5,
        y: height * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.8 + Math.random() * 3.4,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: 0.95,
        phase: Math.random() * Math.PI * 2,
        kind: 'burst',
        life: 0,
        maxLife: 65 + Math.random() * 45,
      });
    }

    // Continuous floating cinema bokeh orbs & rising glowing embers
    const ambientCount = width < 640 ? 34 : 58;
    for (let i = 0; i < ambientCount; i++) {
      const isOrb = i % 3 === 0;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: isOrb ? -(0.25 + Math.random() * 0.45) : -(0.7 + Math.random() * 1.15),
        radius: isOrb ? 14 + Math.random() * 24 : 1.4 + Math.random() * 2.4,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        alpha: isOrb ? 0.08 + Math.random() * 0.1 : 0.45 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        kind: isOrb ? 'orb' : 'ember',
        life: 0,
        maxLife: Infinity,
      });
    }

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        if (p.kind === 'burst') {
          p.life += 1;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.965;
          p.vy = p.vy * 0.965 + 0.03;
          const progress = p.life / p.maxLife;
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = (1 - progress) * p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          continue;
        }

        p.phase += 0.02;
        p.x += p.vx + Math.sin(p.phase) * 0.3;
        p.y += p.vy;

        if (p.y < -40) {
          p.y = height + 35;
          p.x = Math.random() * width;
        }
        if (p.x > width + 40) p.x = -35;
        if (p.x < -40) p.x = width + 35;

        ctx.save();
        if (p.kind === 'orb') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'transparent');
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 1.6));
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}
