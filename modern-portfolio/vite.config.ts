import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { capabilityMapMarkup } from './src/capability-map.ts';
import { diagramMarkup, signalMarkup } from './src/diagram.ts';
import { languageListMarkup } from './src/icons.ts';

/** Inlines the generated drawings so they are on the page without JavaScript. */
function inlineDiagram(): Plugin {
  return {
    name: 'inline-diagram',
    transformIndexHtml(html) {
      return html
        .replace('<!--signal-->', signalMarkup())
        .replace('<!--diagram-->', diagramMarkup())
        .replace('<!--capability-map-->', capabilityMapMarkup())
        .replace('<!--language-list-->', languageListMarkup());
    },
  };
}

export default defineConfig({
  plugins: [inlineDiagram()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        about: resolve(import.meta.dirname, 'about/index.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
});
