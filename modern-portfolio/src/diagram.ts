/**
 * Bultron — conceptual layer diagram.
 *
 * The markup is generated once at build time (see vite.config.ts) and inlined
 * into index.html, so the diagram is present without JavaScript. The browser
 * only moves the five layer groups when the range input changes.
 *
 * The drawing is conceptual: five software layers, top to bottom. It does not
 * depict hardware or any real implementation detail.
 */

export const LAYERS = [
  'Research loop',
  'Verification',
  'Memory',
  'Model weights',
  'Local inference',
] as const;

/** Slider default, 0–100. */
export const DEFAULT_SEPARATION = 93;

const JADE = '#007657';
const PAPER = '#faf6ee';

/** Vertical translation of layer `i` (0 = top) for separation `t` in 0–1. */
export function layerOffset(i: number, t: number): number {
  return 420 + (i - 2) * (18 + 112 * t);
}

/** Labels fade out as the layers close up and the text would collide. */
export function labelOpacity(t: number): number {
  return Math.min(1, t * 4);
}

const n = (v: number) => String(Math.round(v * 10) / 10);

function surface(i: number): string {
  let ink = '';

  // Fine graph-paper grid on every layer.
  let grid = '';
  for (let x = 0; x <= 400; x += 10) grid += `M${x} 0v300`;
  for (let y = 0; y <= 300; y += 10) grid += `M0 ${y}h400`;
  ink += `<path stroke="#c4bfb6" stroke-width=".45" d="${grid}"/>`;

  // Research loop / Verification: linked nodes.
  if (i === 0 || i === 1) {
    let links = '';
    for (let j = 0; j < 7; j++) {
      for (let k = 0; k < 7; k++) {
        if ((k * j + i) % 4 === 1) continue;
        const a = 30 + 40 * j;
        const b = 30 + 40 * k;
        links += `M40 ${a}C150 ${a} 105 ${b} 200 ${b}S290 ${a} 360 ${a}`;
      }
    }
    ink += `<path fill="none" stroke-width=".85" d="${links}"/>`;
    for (const x of [40, 200, 360]) {
      for (let y = 30; y <= 270; y += 40) {
        const on = (x + y + i * 40) % 120 === 30;
        ink += `<circle cx="${x}" cy="${y}" r="9" fill="${on ? JADE : PAPER}" stroke-width="2"/>`;
      }
    }
  }

  // Memory: stored rows. Model weights: a field of cells.
  if (i === 2 || i === 3) {
    const rows = i === 2;
    ink += '<g stroke="none">';
    for (let x = 20; x < 380; x += rows ? 60 : 9) {
      for (let y = 20; y < 280; y += rows ? 7 : 9) {
        const c = Math.round(44 + 175 * (0.5 + 0.5 * Math.sin(x * y + Math.sin(x))));
        const hex = c.toString(16).padStart(2, '0');
        ink += `<rect fill="#${hex}${hex}${hex}" x="${x}" y="${y}" width="${rows ? 52 : 7}" height="${rows ? 4 : 7}"/>`;
      }
    }
    ink += '</g>';
  }

  // Local inference: a flowing ribbon of fine lines.
  if (i === 4) {
    let ribbon = '';
    for (let line = 0; line < 100; line++) {
      ribbon += `M20 ${100 + line}`;
      for (let x = 23; x < 380; x += 3) {
        const y =
          100 + line + Math.sin(x / 24 + line / 48) * Math.exp(-(((x - 200) / 112) ** 2)) * 90;
        ribbon += `L${x} ${n(y)}`;
      }
    }
    ink += `<path fill="none" stroke-width=".65" d="${ribbon}"/>`;
  }

  return ink;
}

function layer(i: number, t: number): string {
  return (
    `<g class="layer" data-layer="${i}" transform="translate(0 ${n(layerOffset(i, t))})">` +
    // Slab edges.
    `<path d="M40 0v12l330 125 210-150v-12" fill="#8a8880" stroke="#171714"/>` +
    `<path d="M370 125v12l210-150v-12" fill="#44443d"/>` +
    // Top surface, drawn flat and projected.
    `<g transform="matrix(.825 .3125 -.7 .5 250 -150)" stroke="#20201c">` +
    `<rect width="400" height="300" fill="${PAPER}" stroke-width="3"/>` +
    surface(i) +
    `</g>` +
    // Jade leader and label.
    `<g class="layer-label" fill="${JADE}" style="opacity:${n(labelOpacity(t))}">` +
    `<circle cx="531" cy="19" r="5"/>` +
    `<path d="M531 19l60-47h22" fill="none" stroke="${JADE}" stroke-width="1.5"/>` +
    `<text x="622" y="-22">${LAYERS[i]}</text>` +
    `</g>` +
    `</g>`
  );
}

/** Inner markup of the diagram <svg>, viewBox 840 × 820 units. */
export function diagramMarkup(separation = DEFAULT_SEPARATION): string {
  const t = separation / 100;
  const guides =
    '<path class="guides" fill="none" stroke="#999" stroke-dasharray="4 5" d="M40 170V680M580 145V650M370 275V780M250 15V630"/>';
  // Painted bottom layer first so upper layers overlap lower ones.
  return guides + [4, 3, 2, 1, 0].map((i) => layer(i, t)).join('');
}
