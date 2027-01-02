import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';

const INCLUDE = /<!--\s*include:\s*([\w-]+\.html)\s*-->/g;

export function readPartial(directory: string, name: string): string {
  return readFileSync(resolve(directory, name), 'utf-8').trim();
}

export function markCurrentPage(html: string, page: string): string {
  const escaped = page.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `(<a\\b[^>]*\\bhref="${escaped}")(?![^>]*aria-current=)(>)`,
    'g',
  );
  return html.replace(pattern, '$1 aria-current="page"$2');
}

export function includePartials(
  html: string,
  page: string,
  load: (name: string) => string,
): string {
  return html.replace(INCLUDE, (_directive, name: string) =>
    markCurrentPage(load(name), page),
  );
}

export function htmlPartials(directory: string): Plugin {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        const page = basename(context.filename);
        return includePartials(html, page, (name) =>
          readPartial(directory, name),
        );
      },
    },
    configureServer(server) {
      server.watcher.add(directory);
      server.watcher.on('change', (file) => {
        if (file.startsWith(directory)) {
          server.hot.send({ type: 'full-reload' });
        }
      });
    },
  };
}
