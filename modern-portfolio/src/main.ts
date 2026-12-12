import { DEFAULT_SEPARATION } from './diagram.ts';

const stacked = window.matchMedia('(max-width: 900px)');

/* Smooth anchor scrolling starts after the first paint (see styles.css). */
window.addEventListener('load', () => {
  requestAnimationFrame(() => document.documentElement.classList.add('is-ready'));
});

/* ---------- Bultron diagram: layers separate as the page scrolls ---------- */

const entry = document.querySelector<HTMLElement>('.entry-diagram');
const pin = entry?.querySelector<HTMLElement>('.entry-pin');
const spacer = entry?.querySelector<HTMLElement>('.scroll-spacer');
const diagram = pin?.querySelector<SVGSVGElement>('.diagram');
const hint = entry?.querySelector<HTMLElement>('.scroll-hint');

if (entry && pin && spacer && diagram) {
  /** Fully exploded separation, as drawn when the page does not scroll-animate. */
  const full = DEFAULT_SEPARATION / 100;

  /**
   * How far the pinned entry has travelled through its scroll distance, 0–1.
   * The spacer only exists when styles.css enables the pinned layout; without
   * it (reduced motion) the diagram stays exploded.
   */
  const progress = (): number => {
    const travel = spacer.offsetHeight;
    if (travel <= 0) return 1;
    const start =
      entry.getBoundingClientRect().top + Number.parseFloat(getComputedStyle(entry).paddingTop);
    const travelled = pin.getBoundingClientRect().top - start;
    // Finish a little early so the exploded drawing holds before it unpins.
    return Math.min(1, Math.max(0, travelled / (travel * 0.8)));
  };

  let queued = false;
  const update = (): void => {
    queued = false;
    const p = progress();
    // styles.css positions the layers and fades the labels from `--t`.
    diagram.style.setProperty('--t', (p * full).toFixed(4));
    diagram.dataset.progress = p.toFixed(3);
    if (hint) hint.style.opacity = Math.max(0, 1 - p * 3).toFixed(3);
  };
  const schedule = (): void => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  // On phones, crop the drawing tighter and enlarge its labels (see CSS).
  const frame = (): void => {
    diagram.setAttribute('viewBox', stacked.matches ? '30 0 845 820' : '-6 0 832 820');
    diagram.classList.toggle('is-compact', stacked.matches);
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  stacked.addEventListener('change', frame);
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', schedule);
  frame();
  update();
}
