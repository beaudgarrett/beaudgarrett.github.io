import { animate } from 'motion/mini';

/** A drop lands at the selected item and sends a short wave of dots outward.
 * Effects stay in a clipped overlay outside the controls' accessible names. */
export function attachRipples(group: HTMLElement): void {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const host = document.createElement('span');
  host.className = 'impact';
  host.setAttribute('aria-hidden', 'true');
  const drop = document.createElement('span');
  const ripple = document.createElement('span');
  host.append(drop, ripple);
  group.append(host);

  let last: HTMLElement | undefined;
  let previous = -Infinity;
  let running: ReturnType<typeof animate>[] = [];
  function stop(): void {
    for (const animation of running) animation.cancel();
    running = [];
  }
  reduced.addEventListener('change', stop);

  function play(target: HTMLElement): void {
    if (reduced.matches || (last === target && performance.now() - previous < 400)) return;
    const bounds = host.getBoundingClientRect();
    const item = (target.querySelector('img, .model') || target).getBoundingClientRect();
    const x = item.left + item.width / 2 - bounds.left;
    const y = item.bottom - bounds.top - 4;
    const distance = last && performance.now() - previous < 1400 ? drop.offsetLeft - x : -24;
    const dx = Math.max(-130, Math.min(130, distance));
    const flight = .14 + Math.abs(dx) / 960;
    previous = performance.now();
    last = target;
    stop();
    for (const part of [drop, ripple]) {
      part.style.left = x + 'px';
      part.style.top = y + 'px';
    }
    running = [
      animate(drop, {
        transform: [
          'translate(' + dx + 'px, -2px) scale(.3)',
          'translate(' + dx / 2 + 'px, -30px) rotate(' + Math.sign(dx) * 35 + 'deg) scale(1.55,.75)',
          'translate(0, 0) scale(.85,1.25)',
          'translate(0, 0) scale(1.9,.35)',
        ],
        opacity: [0, 1, 1, 0],
      }, { duration: flight, times: [0, .43, .9, 1], ease: 'linear' }),
      animate(ripple, {
        transform: ['scale(.05)', 'scale(.65)', 'scale(1)'],
        opacity: [0, 1, 0],
      }, { delay: flight * .8, duration: .52, times: [0, .32, 1], ease: 'easeOut' }),
    ];
  }

  for (const item of group.querySelectorAll<HTMLElement>('a, button')) {
    item.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') play(item);
    });
    item.addEventListener('pointerdown', () => play(item));
    item.addEventListener('focus', () => {
      if (item.matches(':focus-visible')) play(item);
    });
  }
}
