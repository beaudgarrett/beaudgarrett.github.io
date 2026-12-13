/**
 * The introduction is written out the way a language model generates text: one
 * token at a time, with a jade cursor at the head. Words are cut into pieces
 * the way a tokenizer would cut them. The text is in the page all along, so
 * nothing moves as it appears, and the markup is put back as it was at the end.
 */

/** Cut a word into token-like pieces: at hyphens, and every few letters if long. */
function pieces(word: string): string[] {
  return (word.match(/[^-]+-?|-/g) ?? [word]).flatMap((part) => {
    if (part.length < 7) return [part];
    const out: string[] = [];
    for (let i = 0; i < part.length; i += 4) out.push(part.slice(i, i + 4));
    // Fold a stray letter or two into the piece before it.
    if (out[out.length - 1].length < 3) out.splice(-2, 2, out.slice(-2).join(''));
    return out;
  });
}

/** Wrap every token of `block` in a hidden span; whitespace stays as it is. */
function tokenize(block: Element): { tokens: HTMLElement[]; restore: () => void } {
  const tokens: HTMLElement[] = [];
  const undo: Array<() => void> = [];
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);

  for (const text of texts) {
    const original = text.data;
    if (!original.trim()) continue;
    const holder = document.createElement('span');
    for (const chunk of original.split(/(\s+)/)) {
      if (!chunk) continue;
      if (/^\s+$/.test(chunk)) {
        holder.append(chunk);
        continue;
      }
      for (const piece of pieces(chunk)) {
        const token = document.createElement('span');
        token.className = 'tok';
        token.textContent = piece;
        holder.append(token);
        tokens.push(token);
      }
    }
    text.replaceWith(holder);
    undo.push(() => holder.replaceWith(original));
  }
  return { tokens, restore: () => undo.forEach((step) => step()) };
}

export function streamIntro(blocks: Element[], ready: () => void): void {
  const parts = blocks.map(tokenize);
  ready();

  // Every token gets its moment: a steady pace with a little jitter, a breath
  // after punctuation, and a longer one between blocks.
  let at = 220;
  let seed = 11;
  const jitter = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const schedule: Array<{ token: HTMLElement; at: number }> = [];
  for (const { tokens } of parts) {
    for (const token of tokens) {
      schedule.push({ token, at });
      at += 16 + jitter() * 26;
      if (/[.,:]$/.test(token.textContent ?? '')) at += 70;
    }
    at += 150;
  }

  let next = 0;
  let head: HTMLElement | undefined;
  let started = 0;
  const tick = (now: number): void => {
    started ||= now;
    while (next < schedule.length && schedule[next].at <= now - started) {
      head?.classList.remove('is-head');
      head = schedule[next++].token;
      head.classList.add('is-out', 'is-head');
    }
    if (next < schedule.length) {
      requestAnimationFrame(tick);
      return;
    }
    // Let the cursor rest a moment, then put the plain text back.
    window.setTimeout(() => {
      head?.classList.remove('is-head');
      window.setTimeout(() => parts.forEach(({ restore }) => restore()), 260);
    }, 520);
  };
  requestAnimationFrame(tick);
}
