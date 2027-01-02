import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { MovieItem } from './types/movie.js';
import type { LoadState } from './load-state.js';
import { pluralize, type PluralForms } from './format.js';
import { calculateStats } from './collection.js';
import { CATEGORY_LABELS } from './filters.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { renderFavoritesCount } from './actions.js';
import { renderPagination } from './pagination-view.js';

export interface CatalogView {
  heading: HTMLElement;
  notice: HTMLElement;
  list: HTMLUListElement;
  pagination: HTMLElement;
  cardTemplate: HTMLTemplateElement;
  stats: HTMLDListElement;
  status: HTMLParagraphElement;
  favoritesCounter: HTMLElement;
  emptyBox: HTMLElement;
  emptyMessage: HTMLParagraphElement;
  errorBox: HTMLElement;
  errorMessage: HTMLParagraphElement;
  retryButton: HTMLButtonElement;
}

const POSITION_FORMS: PluralForms = {
  one: 'позицію',
  few: 'позиції',
  many: 'позицій',
  other: 'позиції',
};

function createSkeletonBox(modifier: string): HTMLDivElement {
  const box = document.createElement('div');
  box.className = `skeleton-box ${modifier}`;
  return box;
}

function createSkeletonCard(): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'catalog-list__item';
  li.setAttribute('aria-hidden', 'true');

  const card = document.createElement('article');
  card.className = 'card card--skeleton';

  const body = document.createElement('div');
  body.className = 'card__body';
  body.append(
    createSkeletonBox('skeleton-box--text'),
    createSkeletonBox('skeleton-box--short'),
  );

  const footer = document.createElement('div');
  footer.className = 'card__footer';
  footer.append(createSkeletonBox('skeleton-box--button'));

  card.append(
    createSkeletonBox('skeleton-box--title'),
    createSkeletonBox('skeleton-box--image'),
    createSkeletonBox('skeleton-box--short'),
    body,
    footer,
  );
  li.append(card);
  return li;
}

function createSkeletonCards(count: number): HTMLLIElement[] {
  return Array.from({ length: count }, () => createSkeletonCard());
}

function buildEmptyMessage(
  query: string,
  categoryLabel: string,
  totalCount: number,
): string {
  if (totalCount === 0 && query.trim() === '' && categoryLabel === '') {
    return 'У каталозі поки немає жодної позиції.';
  }

  const trimmedQuery = query.trim();
  if (trimmedQuery !== '' && categoryLabel !== '') {
    return `За запитом «${trimmedQuery}» у категорії «${categoryLabel}» нічого не знайдено.`;
  }
  if (trimmedQuery !== '') {
    return `За запитом «${trimmedQuery}» нічого не знайдено.`;
  }
  if (categoryLabel !== '') {
    return `У категорії «${categoryLabel}» поки немає позицій.`;
  }
  return 'Позицій за вибраними фільтрами не знайдено.';
}

function updateResultsMessage(
  statusEl: HTMLElement,
  shownCount: number,
  totalCount: number,
): void {
  const word = pluralize(totalCount, POSITION_FORMS);
  statusEl.textContent = `Показано ${String(shownCount)} з ${String(totalCount)} ${word}`;
}

function assertNever(value: never): never {
  throw new Error(`Unexpected state: ${String(value)}`);
}

export function renderCatalogState(
  view: CatalogView,
  state: LoadState<Page<MovieItem>>,
  catalogQuery: CatalogQuery,
  favorites: ReadonlySet<string> = new Set(),
): void {
  switch (state.status) {
    case 'loading':
      view.status.textContent = 'Завантаження…';
      view.list.setAttribute('aria-busy', 'true');
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      view.pagination.hidden = true;
      view.stats.replaceChildren();
      view.list.replaceChildren(...createSkeletonCards(6));
      break;

    case 'success':
      view.list.removeAttribute('aria-busy');
      view.emptyBox.hidden = true;
      view.errorBox.hidden = true;
      renderCatalog(state.data.data, view.list, view.cardTemplate, {
        query: catalogQuery.query,
        category: catalogQuery.category,
        categoryLabel: CATEGORY_LABELS[catalogQuery.category],
        totalCount: state.data.total,
        favorites,
      });
      renderStats(calculateStats(state.data.data), view.stats);
      updateResultsMessage(
        view.status,
        state.data.data.length,
        state.data.total,
      );
      renderFavoritesCount(favorites.size, view.favoritesCounter);
      renderPagination(
        view.pagination,
        { ...catalogQuery, page: state.data.page },
        state.data.pages,
      );
      break;

    case 'empty':
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.errorBox.hidden = true;
      view.pagination.hidden = true;
      view.stats.replaceChildren();
      view.emptyMessage.textContent = buildEmptyMessage(
        catalogQuery.query,
        catalogQuery.category === 'all'
          ? ''
          : CATEGORY_LABELS[catalogQuery.category],
        0,
      );
      view.emptyBox.hidden = false;
      view.status.textContent = 'Показано 0 позицій';
      break;

    case 'error':
      view.list.removeAttribute('aria-busy');
      view.list.replaceChildren();
      view.emptyBox.hidden = true;
      view.pagination.hidden = true;
      view.stats.replaceChildren();
      view.status.textContent = '';
      view.errorMessage.textContent = state.message;
      view.retryButton.hidden = !state.canRetry;
      view.errorBox.hidden = false;
      break;

    default:
      assertNever(state);
  }
}
