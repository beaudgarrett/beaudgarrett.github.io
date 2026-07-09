import { useEffect, useRef, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  /** Max tilt in degrees. Keep small — this should feel like weight, not a gimmick. */
  maxTilt?: number;
}

/**
 * Mouse-reactive card. Rotation and the cursor-following light are
 * lerped every frame toward the pointer, so movement is damped and
 * settles softly instead of snapping.
 */
export default function TiltCard({
  children,
  className = '',
  glowColor = 'rgba(148, 180, 135, 0.09)',
  maxTilt = 3,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const target = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const current = useRef({ rx: 0, ry: 0, gx: 50, gy: 50, active: 0 });
  const rafRef = useRef(0);
  const runningRef = useRef(false);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;

    const card = cardRef.current;
    const glow = glowRef.current;
    if (!card || !glow) return;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = () => {
      const c = current.current;
      const t = target.current;
      c.rx = lerp(c.rx, t.rx, 0.09);
      c.ry = lerp(c.ry, t.ry, 0.09);
      c.gx = lerp(c.gx, t.gx, 0.12);
      c.gy = lerp(c.gy, t.gy, 0.12);
      c.active = lerp(c.active, t.active, 0.1);

      card.style.transform = `perspective(1100px) rotateX(${c.rx.toFixed(3)}deg) rotateY(${c.ry.toFixed(3)}deg) translateZ(0)`;
      glow.style.background = `radial-gradient(560px circle at ${c.gx.toFixed(2)}% ${c.gy.toFixed(2)}%, ${glowColor}, transparent 42%)`;
      glow.style.opacity = c.active.toFixed(3);

      const settled =
        Math.abs(c.rx - t.rx) < 0.01 &&
        Math.abs(c.ry - t.ry) < 0.01 &&
        Math.abs(c.active - t.active) < 0.01;

      if (settled && t.active === 0) {
        runningRef.current = false;
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!runningRef.current) {
        runningRef.current = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      target.current = {
        rx: (0.5 - y) * maxTilt * 2,
        ry: (x - 0.5) * maxTilt * 2,
        gx: x * 100,
        gy: y * 100,
        active: 1,
      };
      ensureLoop();
    };

    const onLeave = () => {
      target.current = { ...target.current, rx: 0, ry: 0, active: 0 };
      ensureLoop();
    };

    card.addEventListener('mousemove', onMove, { passive: true });
    card.addEventListener('mouseleave', onLeave);

    return () => {
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafRef.current);
    };
  }, [glowColor, maxTilt]);

  return (
    <div
      ref={cardRef}
      className={`relative will-change-transform ${className}`}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        ref={glowRef}
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-10 opacity-0"
      />
      {children}
    </div>
  );
}
