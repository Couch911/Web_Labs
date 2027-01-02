import type { CatalogQuery } from './types/catalog-query.js';
import { readFilterState } from './filters.js';

export function readQueryFromForm(
  form: HTMLFormElement,
  page = 1,
): CatalogQuery {
  const filterState = readFilterState(new FormData(form));
  return {
    query: filterState.search,
    category: filterState.category,
    sort: filterState.sort,
    page,
  };
}

export function fillFilterForm(
  form: HTMLFormElement,
  query: CatalogQuery,
): void {
  const searchEl = form.elements.namedItem('search');
  if (searchEl instanceof HTMLInputElement) {
    searchEl.value = query.query;
  }

  const categoryEl = form.elements.namedItem('category');
  if (categoryEl instanceof RadioNodeList) {
    categoryEl.value = query.category;
  }

  const sortEl = form.elements.namedItem('sort');
  if (sortEl instanceof HTMLSelectElement) {
    sortEl.value = query.sort;
  }
}
