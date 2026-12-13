/**
 * The portrait resolves out of noise, the way a diffusion model denoises an
 * image: coarse blocks of ivory, ink and jade settle, step by step and at ever
 * finer resolution, into the photograph itself. The last step is the photo's
 * own pixels, and the canvas then lifts away to leave the real <img>.
 */

/** Blocks across the portrait at each step, coarse to fine. */
const STEPS = [5, 7, 10, 14, 20, 28, 40, 56, 80, 112, 160];
const STEP_MS = 190;
const SETTLE_MS = 420;

const IVORY = [245, 240, 233];
const INK = [17, 17, 15];
const JADE = [0, 118, 87];

/** Small seeded generator, so the noise holds still instead of flickering. */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One noise colour per block: mostly ivory to ink, with the odd jade block. */
function noiseField(cols: number, rows: number, seed: number): Uint8ClampedArray {
  const next = random(seed);
  const field = new Uint8ClampedArray(cols * rows * 3);
  for (let i = 0; i < cols * rows; i++) {
    const v = next();
    const jade = next() < 0.14;
    for (let c = 0; c < 3; c++) {
      field[i * 3 + c] = jade ? JADE[c] : INK[c] + (IVORY[c] - INK[c]) * v;
    }
  }
  return field;
}

export function revealPortrait(frame: HTMLElement, photo: HTMLImageElement, done: () => void): void {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const small = document.createElement('canvas');
  const smallCtx = small.getContext('2d', { willReadFrequently: true });
  if (!ctx || !smallCtx || !photo.naturalWidth) return done();

  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(frame.clientWidth * scale);
  const height = Math.round((width * photo.naturalHeight) / photo.naturalWidth);
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute('aria-hidden', 'true');

  const note = document.createElement('span');
  note.className = 'portrait-note';
  note.setAttribute('aria-hidden', 'true');

  const levels = STEPS.filter((cols) => cols * 2 <= width).map((cols, i) => {
    const rows = Math.round((cols * height) / width);
    return { cols, rows, noise: noiseField(cols, rows, 7 + i) };
  });
  const total = levels.length * STEP_MS;

  /** The photo at one level of detail, mixed with `amount` of that level's noise. */
  const draw = (index: number, amount: number): void => {
    const { cols, rows, noise } = levels[index];
    small.width = cols;
    small.height = rows;
    smallCtx.imageSmoothingQuality = 'high';
    smallCtx.drawImage(photo, 0, 0, cols, rows);
    const image = smallCtx.getImageData(0, 0, cols, rows);
    const px = image.data;
    for (let i = 0; i < cols * rows; i++) {
      for (let c = 0; c < 3; c++) px[i * 4 + c] += (noise[i * 3 + c] - px[i * 4 + c]) * amount;
      px[i * 4 + 3] = 255;
    }
    smallCtx.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, width, height);
  };

  const label = (index: number): string =>
    `Denoising ${String(index + 1).padStart(2, '0')} / ${String(levels.length).padStart(2, '0')}`;

  try {
    draw(0, 1);
  } catch {
    return done(); // the canvas could not read the photo, so just show it
  }
  note.textContent = label(0);
  frame.append(canvas, note);
  done();

  let started = 0;
  const tick = (now: number): void => {
    started ||= now;
    const elapsed = now - started;
    if (elapsed < total) {
      const t = elapsed / total;
      const index = Math.min(levels.length - 1, Math.floor(elapsed / STEP_MS));
      draw(index, (1 - t) ** 1.7);
      note.textContent = label(index);
      requestAnimationFrame(tick);
      return;
    }
    // Last step: the photograph's own pixels, then hand over to the <img>.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(photo, 0, 0, width, height);
    frame.classList.add('is-resolved');
    window.setTimeout(() => {
      canvas.remove();
      note.remove();
    }, SETTLE_MS);
  };

  // Begin when the portrait is on screen, which at the top of the page is at once.
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    seen.disconnect();
    requestAnimationFrame(tick);
  });
  seen.observe(frame);
}
