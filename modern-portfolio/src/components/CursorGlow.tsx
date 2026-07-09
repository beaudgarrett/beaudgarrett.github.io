import { useEffect, useRef } from 'react';

/**
 * Warm cursor system: a small ember dot with a wide, faint light field.
 * The dot swells gently over interactive elements.
 */
export default function CursorGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const glow = glowRef.current;
    const dot = dotRef.current;
    if (!glow || !dot) return;

    const pos = { x: -100, y: -100 };
    let hoveringInteractive = false;
    let ticking = false;

    const onMove = (e: MouseEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const t = e.target as Element | null;
      hoveringInteractive = !!t?.closest?.('a, button, [role="button"]');

      if (!ticking) {
        rafRef.current = requestAnimationFrame(() => {
          glow.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
          dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${hoveringInteractive ? 2.4 : 1})`;
          dot.style.background = hoveringInteractive
            ? 'rgba(240, 149, 108, 0.28)'
            : 'rgba(240, 149, 108, 0.85)';
          dot.style.border = hoveringInteractive
            ? '1px solid rgba(240, 149, 108, 0.7)'
            : '1px solid transparent';
          ticking = false;
        });
        ticking = true;
      }
    };

    const onLeave = () => {
      glow.style.opacity = '0';
      dot.style.opacity = '0';
    };
    const onEnter = () => {
      glow.style.opacity = '1';
      dot.style.opacity = '1';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.body.addEventListener('mouseleave', onLeave);
    document.body.addEventListener('mouseenter', onEnter);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.body.removeEventListener('mouseleave', onLeave);
      document.body.removeEventListener('mouseenter', onEnter);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
    return null;
  }

  return (
    <>
      <div
        ref={glowRef}
        className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full will-change-transform"
        style={{
          width: 340,
          height: 340,
          background:
            'radial-gradient(circle, rgba(224,118,79,0.05) 0%, rgba(217,144,131,0.02) 45%, transparent 70%)',
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          opacity: 0,
          transition: 'opacity 0.25s',
        }}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full will-change-transform"
        style={{
          width: 6,
          height: 6,
          background: 'rgba(240, 149, 108, 0.85)',
          boxShadow: '0 0 12px 2px rgba(224, 118, 79, 0.35)',
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          opacity: 0,
          transition: 'opacity 0.25s, transform 0.18s ease-out, background 0.2s, border 0.2s',
        }}
      />
    </>
  );
}
