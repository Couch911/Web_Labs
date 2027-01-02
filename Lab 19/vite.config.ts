import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';
import { htmlPartials } from './html-partials.js';

export default defineConfig({
  base: './',
  plugins: [htmlPartials(resolve(import.meta.dirname, 'partials'))],
  build: {
    rolldownOptions: {
      input: {
        main: 'index.html',
        details: 'details.html',
        admin: 'admin.html',
        adminEdit: 'admin-edit.html',
        about: 'about.html',
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
});
