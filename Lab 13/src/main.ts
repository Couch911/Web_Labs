import type { MovieItem } from './types/movie.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import { requireElement } from './dom.js';
import { pluralize, type PluralForms } from './format.js';
import { applyFilters, calculateStats } from './collection.js';
import { CATEGORY_LABELS, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderCatalog, renderCatalogError } from './catalog.js';
import { renderStats } from './stats.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';
import { isAbortError } from './errors.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createMockService, readMockOptions } from './mock-service.js';

const REQUEST_TIMEOUT_MS = 5000;

const POSITION_FORMS: PluralForms = {
  one: 'позицію',
  few: 'позиції',
  many: 'позицій',
  other: 'позиції',
};

const filtersForm = requireElement('.filters-form', HTMLFormElement);
const catalogList = requireElement('.catalog-list', HTMLUListElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const statsContainer = requireElement('.stats', HTMLDListElement);
const resultsMessage = requireElement('.catalog-results', HTMLParagraphElement);
const favoritesCounter = requireElement('.site-header__favorites', HTMLParagraphElement);

const service = createMockService(readMockOptions(window.location.search));
const nextSignal = createLatestRequest();

let state: FilterState = { ...DEFAULT_STATE };
let loadedItems: readonly MovieItem[] = [];

function updateResultsMessage(count: number): void {
  const word = pluralize(count, POSITION_FORMS);
  resultsMessage.textContent = `Показано ${count} ${word}`;
}

function renderCurrentView(): void {
  const filtered = applyFilters(loadedItems, state);

  renderCatalog(filtered, catalogList, cardTemplate, {
    query: state.search,
    category: state.category,
    categoryLabel: CATEGORY_LABELS[state.category],
    totalCount: loadedItems.length,
  });

  renderStats(calculateStats(filtered), statsContainer);
  updateResultsMessage(filtered.length);
  updateFavoritesCounter(catalogList, favoritesCounter);
}

async function loadCatalog(query: string): Promise<void> {
  const signal = nextSignal();
  const timedSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);

  resultsMessage.textContent = 'Завантаження…';
  catalogList.setAttribute('aria-busy', 'true');

  try {
    const items = query.trim() === ''
      ? await service.getItems(timedSignal)
      : await service.searchItems(query, timedSignal);

    loadedItems = items;
    catalogList.removeAttribute('aria-busy');
    renderCurrentView();
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    catalogList.removeAttribute('aria-busy');
    console.error(error);

    const isTimeout = error instanceof DOMException && error.name === 'TimeoutError';
    const message = isTimeout
      ? 'Час очікування відповіді вичерпано. Спробуйте оновити сторінку.'
      : 'Не вдалося завантажити дані каталогу. Спробуйте ще раз.';

    resultsMessage.textContent = message;
    statsContainer.replaceChildren();
    renderCatalogError(catalogList, message);
  }
}

const handleSearchInput = debounce(() => {
  state = readFilterState(new FormData(filtersForm));
  void loadCatalog(state.search);
}, 250);

filtersForm.addEventListener('input', (event: Event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  if (event.target.matches('[name="search"]')) {
    handleSearchInput();
  }
});

filtersForm.addEventListener('change', (event: Event) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  if (!event.target.matches('[name="search"]')) {
    state = readFilterState(new FormData(filtersForm));
    renderCurrentView();
  }
});

filtersForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  state = readFilterState(new FormData(filtersForm));
  void loadCatalog(state.search);
});

filtersForm.addEventListener('reset', () => {
  state = { ...DEFAULT_STATE };
  void loadCatalog(state.search);
});

catalogList.addEventListener('click', (event: MouseEvent) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const resetButton = event.target.closest('[data-action="reset-filters"]');
  if (resetButton !== null && catalogList.contains(resetButton)) {
    filtersForm.reset();
    return;
  }
  handleCatalogClick(event, catalogList, favoritesCounter);
});

void loadCatalog('');
