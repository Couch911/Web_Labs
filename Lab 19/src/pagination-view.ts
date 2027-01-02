import type { CatalogQuery } from './types/catalog-query.js';
import { writeCatalogQuery } from './catalog-query.js';

function buildPageHref(query: CatalogQuery, page: number): string {
  const qs = writeCatalogQuery({ ...query, page });
  return qs === '' ? 'index.html' : `?${qs}`;
}

function createPageLink(
  label: string,
  href: string,
  ariaLabel?: string,
): HTMLLIElement {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.className = 'pagination__link';
  link.href = href;
  link.textContent = label;
  if (ariaLabel !== undefined) {
    link.setAttribute('aria-label', ariaLabel);
  }
  li.append(link);
  return li;
}

function createDisabledItem(label: string): HTMLLIElement {
  const li = document.createElement('li');
  const span = document.createElement('span');
  span.className = 'pagination__disabled';
  span.textContent = label;
  li.append(span);
  return li;
}

function createCurrentItem(page: number): HTMLLIElement {
  const li = document.createElement('li');
  const span = document.createElement('span');
  span.className = 'pagination__current';
  span.setAttribute('aria-current', 'page');
  span.textContent = String(page);
  li.append(span);
  return li;
}

export function renderPagination(
  container: HTMLElement,
  query: CatalogQuery,
  totalPages: number,
): void {
  if (totalPages <= 1) {
    container.replaceChildren();
    container.hidden = true;
    return;
  }

  const list = document.createElement('ul');
  list.className = 'pagination__list';

  if (query.page > 1) {
    list.append(
      createPageLink(
        'Попередня',
        buildPageHref(query, query.page - 1),
        'Попередня сторінка',
      ),
    );
  } else {
    list.append(createDisabledItem('Попередня'));
  }

  for (let p = 1; p <= totalPages; p += 1) {
    if (p === query.page) {
      list.append(createCurrentItem(p));
    } else {
      list.append(
        createPageLink(
          String(p),
          buildPageHref(query, p),
          `Сторінка ${String(p)}`,
        ),
      );
    }
  }

  if (query.page < totalPages) {
    list.append(
      createPageLink(
        'Наступна',
        buildPageHref(query, query.page + 1),
        'Наступна сторінка',
      ),
    );
  } else {
    list.append(createDisabledItem('Наступна'));
  }

  container.replaceChildren(list);
  container.hidden = false;
}

export function readLinkTarget(event: MouseEvent): number | null {
  if (
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null;
  }
  if (!(event.target instanceof Element)) {
    return null;
  }
  const link = event.target.closest('a[href]');
  if (!(link instanceof HTMLAnchorElement)) {
    return null;
  }

  const url = new URL(link.href);
  const rawPage = url.searchParams.get('page');
  if (rawPage === null) {
    return 1;
  }
  const parsed = Number(rawPage);
  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1;
}
