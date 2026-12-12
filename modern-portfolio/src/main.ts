import { LAYERS, labelOpacity, layerOffset } from './diagram.ts';

const stacked = window.matchMedia('(max-width: 900px)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* The old single-page site used in-page anchors; keep those links working. */
const legacy = /^#(about|contact|resume)$/.exec(window.location.hash);
if (legacy) window.location.replace(`/about/${legacy[0]}`);

/* ---------- Project selection ---------- */

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-project]')];
const panels = [...document.querySelectorAll<HTMLElement>('[data-panel]')];
const stage = document.getElementById('stage');

function select(button: HTMLButtonElement): void {
  const id = button.dataset.project;
  for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
  for (const p of panels) p.classList.toggle('is-active', p.dataset.panel === id);
}

buttons.forEach((button, index) => {
  // Hover selects with a mouse only, so touch never depends on it.
  button.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') select(button);
  });
  button.addEventListener('focus', () => select(button));
  button.addEventListener('click', () => {
    select(button);
    // Stacked layout: the preview sits below the index, so bring it into view.
    if (stacked.matches && stage) {
      stage.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  });
  button.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    buttons[(index + step + buttons.length) % buttons.length].focus();
  });
});

/* ---------- Bultron diagram ---------- */

const diagram = document.querySelector<SVGSVGElement>('.diagram');
const range = document.querySelector<HTMLInputElement>('#separation');

if (diagram && range) {
  const layers = [...diagram.querySelectorAll<SVGGElement>('[data-layer]')].map((group) => ({
    group,
    index: Number(group.dataset.layer),
    label: group.querySelector<SVGGElement>('.layer-label'),
  }));

  const draw = (): void => {
    const value = range.valueAsNumber;
    const t = value / 100;
    for (const { group, index, label } of layers) {
      group.setAttribute('transform', `translate(0 ${layerOffset(index, t)})`);
      if (label) label.style.opacity = String(labelOpacity(t));
    }
    range.setAttribute(
      'aria-valuetext',
      value === 0
        ? 'Assembled'
        : value === 100
          ? `Exploded: ${LAYERS.join(', ')}`
          : `${value}% exploded`,
    );
  };

  // On phones, crop the drawing tighter and enlarge its labels (see CSS).
  const frame = (): void => {
    diagram.setAttribute('viewBox', stacked.matches ? '30 0 845 820' : '-6 0 832 820');
    diagram.classList.toggle('is-compact', stacked.matches);
  };

  range.addEventListener('input', draw);
  stacked.addEventListener('change', frame);
  frame();
  draw();
}
