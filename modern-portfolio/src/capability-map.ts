/**
 * Capability Map: pick a language, follow its routes to what it is used for.
 *
 * Everything here is content. Edit LANGUAGES to change the map: each language
 * has one to three routes, and each route goes through one tool (`via`) to a
 * capability (`to`), with a sentence and a link shown when it is selected.
 *
 * The markup is generated once at build time (see vite.config.ts) and inlined
 * into index.html. main.ts only shows and hides what is already on the page.
 */

import { languageMark } from './icons.ts';

interface Route {
  /** The tool or method the line passes through. */
  via: string;
  /** The capability the line ends at. */
  to: string;
  /** One sentence shown under "Selected route". */
  body: string;
  link: { text: string; href: string };
  /** The route shown first when its language is chosen. */
  selected?: boolean;
}

interface Language {
  name: string;
  routes: Route[];
}

const DATA_ENGINEERING = 'Pandas, SQL and SQLite pipelines that take data from research to production.';

export const LANGUAGES: Language[] = [
  {
    name: 'Python',
    routes: [
      {
        via: 'scikit-learn',
        to: 'Machine learning',
        body: 'gAIn analyzes training variables to predict hypertrophy outcomes.',
        link: { text: 'Explore gAIn', href: '#gain' },
      },
      {
        via: 'pandas',
        to: 'Data engineering',
        body: DATA_ENGINEERING,
        link: { text: 'Explore gAIn', href: '#gain' },
      },
      {
        via: 'Orchestration',
        to: 'AI agents',
        body: 'Bultron checks competing hypotheses before it settles on an answer.',
        link: { text: 'Explore Bultron', href: '#bultron' },
        selected: true,
      },
    ],
  },
  {
    name: 'SQL',
    routes: [
      {
        via: 'SQLite',
        to: 'Data engineering',
        body: DATA_ENGINEERING,
        link: { text: 'View résumé', href: '/resume.pdf' },
        selected: true,
      },
      {
        via: 'Data pipelines',
        to: 'Machine learning',
        body: 'Neural networks, predictive modeling, and data pipelines from research to production.',
        link: { text: 'Explore gAIn', href: '#gain' },
      },
    ],
  },
  {
    name: 'Rust',
    routes: [
      {
        via: 'Systems',
        to: 'Full-stack engineering',
        body: 'Full-stack systems with React, Node.js, Python, and Rust.',
        link: { text: 'View résumé', href: '/resume.pdf' },
        selected: true,
      },
    ],
  },
  {
    name: 'TypeScript',
    routes: [
      {
        via: 'React',
        to: 'Full-stack engineering',
        body: 'CelestiML is built with TypeScript, React, Three.js and Python.',
        link: { text: 'Explore CelestiML', href: '#celestiml' },
        selected: true,
      },
      {
        via: 'Three.js',
        to: '3D visualization',
        body: 'CelestiML is an interactive 3D astronomy platform.',
        link: { text: 'Explore CelestiML', href: '#celestiml' },
      },
    ],
  },
];

/* ---------- Drawing ---------- */

const WIDTH = 354;
const HEIGHT = 250;
const MID = HEIGHT / 2;
/** Where each line sits, by how many routes a language has. */
const ROWS: Record<number, number[]> = {
  1: [MID],
  2: [62, 188],
  3: [31, MID, 219],
};
const SOURCE_X = 20;
const VIA_X = 178;
const STOP_X = 242;
const LABEL_X = STOP_X + 19;

const slug = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const n = (value: number): string => String(Math.round(value * 100) / 100);

/** A line from the source to a stop: level, then a diagonal with eased corners. */
function linePath(y: number): string {
  const start = SOURCE_X + 8;
  if (y === MID) return `M${start} ${MID}H${STOP_X}`;
  const dir = y < MID ? -1 : 1;
  const rise = Math.abs(y - MID);
  // The diagonal covers `rise` vertically over about half that horizontally.
  const run = rise * 0.52;
  const x0 = 92;
  const x1 = x0 + run;
  const c = 13; // corner easing
  return [
    `M${start} ${MID}`,
    `H${x0 - c}`,
    `Q${x0} ${MID} ${n(x0 + c * 0.48)} ${n(MID + dir * c * 0.88)}`,
    `L${n(x1 - c * 0.48)} ${n(y - dir * c * 0.88)}`,
    `Q${n(x1)} ${y} ${n(x1 + c)} ${y}`,
    `H${STOP_X}`,
  ].join('');
}

/** Breaks a capability name over two lines when it has more than one word. */
function labelLines(text: string): string[] {
  const words = text.split(' ');
  if (words.length < 2 || text.length <= 9) return [text];
  return [words[0], words.slice(1).join(' ')];
}

function mapSvg(language: Language): string {
  const ys = ROWS[language.routes.length];
  const lang = slug(language.name);

  const lines = language.routes
    .map((_, i) => `<path class="map-line" pathLength="1" style="--n:${i}" d="${linePath(ys[i])}" />`)
    .join('');

  const stops = language.routes
    .map((route, i) => {
      const y = ys[i];
      const label = labelLines(route.to);
      const firstLine = label.length === 1 ? y + 5.2 : y - 3.2;
      const text = label
        .map((line, k) => `<tspan x="${LABEL_X}" y="${n(firstLine + k * 16.5)}">${escape(line)}</tspan>`)
        .join('');
      return (
        `<circle class="map-via" style="--n:${i}" cx="${VIA_X}" cy="${y}" r="5.5" />` +
        `<text class="map-via-label" style="--n:${i}" x="${VIA_X}" y="${y - 14}" text-anchor="middle">${escape(route.via)}</text>` +
        `<g class="map-stop" style="--n:${i}" role="button" tabindex="0" data-route="${lang}-${slug(route.to)}" ` +
        `aria-pressed="${route.selected ? 'true' : 'false'}" ` +
        `aria-label="${escape(`${route.to}, by way of ${route.via}`)}">` +
        `<rect class="map-hit" x="${STOP_X - 18}" y="${y - 24}" width="${WIDTH - STOP_X + 18}" height="48" />` +
        `<circle class="map-ring" cx="${STOP_X}" cy="${y}" r="11.5" />` +
        `<circle class="map-dot" cx="${STOP_X}" cy="${y}" r="7" />` +
        `<text class="map-stop-label">${text}</text>` +
        `</g>`
      );
    })
    .join('');

  return (
    `<svg class="map" viewBox="0 0 ${WIDTH} ${HEIGHT}" role="group" ` +
    `aria-label="${escape(`${language.name}: ${language.routes.map((r) => r.to).join(', ')}`)}">` +
    lines +
    `<circle class="map-via map-source" cx="${SOURCE_X}" cy="${MID}" r="7" />` +
    // The language's mark sits above its name, where the lines begin.
    `<svg class="map-logo" x="${SOURCE_X - 12}" y="${MID - 62}" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">` +
    `<g>${languageMark(language.name)}</g></svg>` +
    `<text class="map-source-label" x="${SOURCE_X - 12}" y="${MID - 20}">${escape(language.name)}</text>` +
    stops +
    `</svg>`
  );
}

const ARROW =
  '<svg class="arrow" viewBox="0 0 41 41" aria-hidden="true" focusable="false"><path d="M3 3H38V38M38 3L3 38" /></svg>';

/** Tabs, one map per language, and the detail for every route. */
export function capabilityMapMarkup(): string {
  const tabs = LANGUAGES.map((language, i) => {
    const lang = slug(language.name);
    return (
      `<button class="map-tab" type="button" role="tab" id="tab-${lang}" aria-controls="map-${lang}" ` +
      `aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-lang="${lang}">${escape(language.name)}</button>`
    );
  }).join('');

  const panels = LANGUAGES.map((language, i) => {
    const lang = slug(language.name);
    return (
      `<div class="map-panel" role="tabpanel" id="map-${lang}" aria-labelledby="tab-${lang}"${i === 0 ? '' : ' hidden'}>` +
      mapSvg(language) +
      `</div>`
    );
  }).join('');

  const details = LANGUAGES.flatMap((language, i) =>
    language.routes.map((route) => {
      const shown = i === 0 && route.selected;
      return (
        `<div class="route" data-route="${slug(language.name)}-${slug(route.to)}"${shown ? '' : ' hidden'}>` +
        `<h3 class="route-title">${escape(route.to)}</h3>` +
        `<p class="route-body">${escape(route.body)}</p>` +
        `<p class="route-link"><a href="${route.link.href}"><span class="keep">${escape(route.link.text)}${ARROW}</span></a></p>` +
        `</div>`
      );
    }),
  ).join('');

  return (
    `<div class="capmap-main" data-reveal>` +
    `<div class="map-tabs" role="tablist" aria-label="Languages">${tabs}</div>` +
    panels +
    `</div>` +
    `<div class="capmap-detail">` +
    `<p class="capmap-kicker">Selected route</p>` +
    `<div class="capmap-routes" aria-live="polite">${details}</div>` +
    `</div>`
  );
}
