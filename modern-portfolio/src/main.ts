import { DEFAULT_SEPARATION, signalPaths } from './diagram.ts';
import { revealPortrait } from './portrait.ts';
import { streamIntro } from './intro.ts';
import { attachRipples } from './ripple.ts';

for (const group of document.querySelectorAll<HTMLElement>('.nav, .catalog, .map-tabs')) {
  attachRipples(group);
}

const stacked = window.matchMedia('(max-width: 900px)');

/* Smooth anchor scrolling starts after the first paint (see styles.css). */
window.addEventListener('load', () => {
  requestAnimationFrame(() => document.documentElement.classList.add('is-ready'));
});

/* ---------- Entrances: marks and icons animate in when first seen ---------- */

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  // styles.css only hides and animates things under `.has-motion`, so nothing
  // is ever hidden unless this script is running.
  document.documentElement.classList.add('has-motion');
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        seen.unobserve(entry.target);
      }
    },
    { threshold: 0.05, rootMargin: '0px 0px -8% 0px' },
  );
  for (const block of document.querySelectorAll('[data-reveal]')) seen.observe(block);
}

/* ---------- Introduction: written out token by token ---------- */

{
  // As with the portrait below, an inline script in <head> holds the text back
  // (`intro-wait`) so it never flashes before it is generated.
  const root = document.documentElement;
  const release = (): void => root.classList.remove('intro-wait');
  const blocks = [...document.querySelectorAll('#about .prose p')];
  if (blocks.length && root.classList.contains('intro-wait')) streamIntro(blocks, release);
  else release();
}

/* Animate the two ribbons only while the portrait is visible. */
{
  const signal = document.querySelector<SVGSVGElement>('.signal');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (signal && 'IntersectionObserver' in window) {
    const [left, right] = signal.querySelectorAll('path');
    let visible = false;
    let frame = 0;
    let phase = 0;
    let previous = 0;
    const paint = (): void => {
      const [a, b] = signalPaths(phase);
      left.setAttribute('d', a);
      right.setAttribute('d', b);
    };
    const tick = (now: number): void => {
      const elapsed = now - previous;
      if (elapsed >= 1000 / 32) {
        phase += Math.min(elapsed, 80) * 2 * Math.PI / 6800;
        previous = now;
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    const sync = (): void => {
      cancelAnimationFrame(frame);
      if (reduced.matches) {
        phase = 0;
        paint();
      } else if (visible && !document.hidden) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(signal);
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
  }
}

/* ---------- Portrait: resolves out of noise ---------- */

{
  // An inline script in <head> holds the photo back (`portrait-wait`) so it
  // never flashes before the animation; this releases it either way.
  const root = document.documentElement;
  const release = (): void => root.classList.remove('portrait-wait');
  const frame = document.querySelector<HTMLElement>('.portrait');
  const photo = frame?.querySelector('img');
  if (frame && photo && root.classList.contains('portrait-wait') && 'IntersectionObserver' in window) {
    photo.decode().then(() => revealPortrait(frame, photo, release), release);
  } else {
    release();
  }
}

/* ---------- Expertise: areas slide open and closed ---------- */

const areas = [...document.querySelectorAll<HTMLDetailsElement>('.expertise')];

if (areas.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // The shared `name` makes the browser close the other areas instantly. From
  // here the script keeps one open at a time, so both can move together.
  for (const area of areas) area.removeAttribute('name');

  const running = new WeakMap<HTMLDetailsElement, Animation>();
  const timing: KeyframeAnimationOptions = { duration: 300, easing: 'cubic-bezier(0.5, 0, 0.2, 1)' };

  const slide = (area: HTMLDetailsElement, open: boolean): void => {
    const panel = area.querySelector<HTMLElement>('.expertise-panel');
    if (!panel) return;
    // Start from wherever the panel is now, so a change of mind reverses smoothly.
    const from = area.open ? panel.getBoundingClientRect().height : 0;
    running.get(area)?.cancel();
    area.open = true;
    area.classList.toggle('is-closing', !open);
    if (open) {
      // Safari lets the icons finish drawing while their area is still closed,
      // so rewind them by hand: every opening draws them again in any browser.
      panel.classList.add('is-rewound');
      void panel.offsetWidth;
      panel.classList.remove('is-rewound');
    }

    const { paddingTop, paddingBottom } = getComputedStyle(panel);
    const full = panel.offsetHeight;
    const shut = { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0 };
    const wide = { height: `${full}px`, paddingTop, paddingBottom, opacity: 1 };
    const start = { ...(open ? shut : wide), height: `${from}px` };

    panel.style.overflow = 'hidden';
    const animation = panel.animate([start, open ? wide : shut], timing);
    running.set(area, animation);
    animation.onfinish = () => {
      panel.style.overflow = '';
      running.delete(area);
      if (!open) {
        area.open = false;
        area.classList.remove('is-closing');
      }
    };
  };

  for (const area of areas) {
    area.querySelector('summary')?.addEventListener('click', (event) => {
      event.preventDefault();
      const opening = !area.open || area.classList.contains('is-closing');
      for (const other of areas) {
        if (other !== area && other.open && !other.classList.contains('is-closing')) slide(other, false);
      }
      slide(area, opening);
    });
  }
}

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

/* ---------- Capability Map: language tabs and route selection ---------- */

const capmap = document.querySelector<HTMLElement>('.capmap');

if (capmap) {
  const tabs = [...capmap.querySelectorAll<HTMLButtonElement>('.map-tab')];
  const panels = [...capmap.querySelectorAll<HTMLElement>('.map-panel')];
  const routes = [...capmap.querySelectorAll<HTMLElement>('.route')];

  /** Shows the detail for whichever stop is pressed on the given map. */
  const showRoute = (panel: HTMLElement): void => {
    const pressed = panel.querySelector<SVGGElement>('.map-stop[aria-pressed="true"]');
    for (const route of routes) route.hidden = route.dataset.route !== pressed?.dataset.route;
  };

  const selectTab = (tab: HTMLButtonElement): void => {
    for (const other of tabs) {
      const on = other === tab;
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
    }
    for (const panel of panels) {
      panel.hidden = panel.id !== tab.getAttribute('aria-controls');
      if (!panel.hidden) showRoute(panel);
    }
  };

  const selectStop = (stop: SVGGElement): void => {
    const panel = stop.closest<HTMLElement>('.map-panel');
    if (!panel) return;
    for (const other of panel.querySelectorAll('.map-stop')) {
      other.setAttribute('aria-pressed', String(other === stop));
    }
    showRoute(panel);
  };

  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectTab(tab));
    // Arrow keys move between tabs, as in any tab list.
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      const next =
        event.key === 'Home'
          ? tabs[0]
          : event.key === 'End'
            ? tabs[tabs.length - 1]
            : step
              ? tabs[(i + step + tabs.length) % tabs.length]
              : undefined;
      if (!next) return;
      event.preventDefault();
      selectTab(next);
      next.focus();
    });
  }

  capmap.addEventListener('click', (event) => {
    const stop = (event.target as Element).closest<SVGGElement>('.map-stop');
    if (stop) selectStop(stop);
  });
  capmap.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const stop = (event.target as Element).closest<SVGGElement>('.map-stop');
    if (!stop) return;
    event.preventDefault();
    selectStop(stop);
  });
}
