import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  opacity: number;
  warm: boolean;
}

/**
 * Layered atmospheric background: a deep vertical fade, soft radial
 * dawn lighting, two slow-drifting ambient shapes, and a sparse field
 * of rising light motes. No grids, no networks.
 */
export default function Atmosphere() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Base vertical fade — forest charcoal into black */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #0a0b08 0%, #070806 34%, #050604 70%, #040503 100%)',
        }}
      />

      {/* Dawn glow — high and center, the light source of the whole page */}
      <div
        className="absolute -top-[30%] left-1/2 -translate-x-1/2 w-[140vw] h-[90vh]"
        style={{
          background:
            'radial-gradient(ellipse 50% 55% at 50% 45%, rgba(148, 180, 135, 0.07) 0%, rgba(146, 167, 184, 0.03) 45%, transparent 72%)',
        }}
      />

      {/* Drifting sage mass — upper right */}
      <div
        className="drift-a absolute top-[6%] right-[-12%] w-[55vw] h-[55vw] max-w-[820px] max-h-[820px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 40% 40%, rgba(148, 180, 135, 0.04) 0%, transparent 65%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Drifting steel mass — lower left, the cool counterweight */}
      <div
        className="drift-b absolute bottom-[-10%] left-[-14%] w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 55% 45%, rgba(146, 167, 184, 0.035) 0%, transparent 62%)',
          filter: 'blur(70px)',
        }}
      />

      <MoteField />
    </div>
  );
}

function MoteField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    // On phones the motes are imperceptible at these alphas — skip the paint cost entirely.
    if (reduced || !fine || window.innerWidth < 768) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationId = 0;
    let motes: Mote[] = [];
    let running = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    };

    const spawn = () => {
      const count = window.innerWidth < 768 ? 10 : 22;
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vy: -(Math.random() * 0.12 + 0.03),
        vx: (Math.random() - 0.5) * 0.06,
        size: Math.random() * 1.1 + 0.4,
        opacity: Math.random() * 0.1 + 0.04,
        warm: Math.random() > 0.45,
      }));
    };

    let frame = 0;
    const draw = () => {
      if (!running) {
        animationId = requestAnimationFrame(draw);
        return;
      }
      frame++;
      if (frame % 2 !== 0) {
        animationId = requestAnimationFrame(draw);
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -8) { m.y = h + 8; m.x = Math.random() * w; }
        if (m.x < -8) m.x = w + 8;
        if (m.x > w + 8) m.x = -8;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(179, 211, 164, ${m.opacity})`
          : `rgba(180, 198, 212, ${m.opacity * 0.8})`;
        ctx.fill();
      }

      animationId = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      running = document.visibilityState === 'visible';
    };

    resize();
    spawn();
    draw();

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0" style={{ opacity: 0.5 }} />;
}
