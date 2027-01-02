// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { includePartials, markCurrentPage } from '../../html-partials.js';

const PARTIALS: Record<string, string> = {
  'site-header.html':
    '<header><nav><a class="site-nav__link" href="index.html">Каталог</a><a class="site-nav__link" href="about.html">Про проєкт</a></nav></header>',
  'site-footer.html':
    '<footer><a class="site-footer__link" href="admin.html">Адміністрування</a></footer>',
};

function load(name: string): string {
  const partial = PARTIALS[name];
  if (partial === undefined) {
    throw new Error(`Відсутній фрагмент: ${name}`);
  }
  return partial;
}

describe('html-partials', () => {
  it('підставляє фрагменти та позначає лише поточну сторінку', () => {
    const html =
      '<body><!-- include: site-header.html --><main></main><!-- include: site-footer.html --></body>';
    const result = includePartials(html, 'index.html', load);
    expect(result).toContain(
      '<a class="site-nav__link" href="index.html" aria-current="page">Каталог</a>',
    );
    expect(result).toContain('<a class="site-nav__link" href="about.html">');
    expect(result).not.toContain('href="about.html" aria-current="page"');
  });

  it('не змінює сторінку без директив include', () => {
    const html = '<body><a href="index.html">Посилання</a></body>';
    expect(includePartials(html, 'index.html', load)).toBe(html);
  });

  it('кидає помилку, якщо фрагмент відсутній', () => {
    const html = '<body><!-- include: missing.html --></body>';
    expect(() => includePartials(html, 'index.html', load)).toThrow(
      'Відсутній фрагмент: missing.html',
    );
  });

  it('markCurrentPage не дублює aria-current="page"', () => {
    const html = '<a href="admin.html" aria-current="page">Адмін</a>';
    expect(markCurrentPage(html, 'admin.html')).toBe(html);
  });
});
