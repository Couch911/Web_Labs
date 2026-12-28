import type { MovieItem } from './types/movie.js';
import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { applyFilters } from './collection.js';
import { readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { handleCatalogClick } from './actions.js';
import { isAbortError } from './errors.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError, toListState } from './load-state.js';
import { renderCatalogState, type CatalogView } from './catalog-view.js';

const filtersForm = requireElement('.filters-form', HTMLFormElement);

const view: CatalogView = {
  list: requireElement('.catalog-list', HTMLUListElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  stats: requireElement('.stats', HTMLDListElement),
  status: requireElement('.catalog-results', HTMLParagraphElement),
  favoritesCounter: requireElement('.site-header__favorites', HTMLParagraphElement),
  emptyBox: requireElement('.catalog-empty', HTMLElement),
  emptyMessage: requireElement('.catalog-empty__message', HTMLParagraphElement),
  errorBox: requireElement('.catalog-error', HTMLElement),
  errorMessage: requireElement('.catalog-error__message', HTMLParagraphElement),
  retryButton: requireElement('[data-action="retry-load"]', HTMLButtonElement),
};

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const nextSignal = createLatestRequest();

let state: FilterState = { ...DEFAULT_STATE };
let loadedItems: readonly MovieItem[] = [];

function renderCurrentView(): void {
  const filtered = applyFilters(loadedItems, state);
  renderCatalogState(view, toListState(filtered), state, loadedItems.length);
}

async function loadCatalog(query: string): Promise<void> {
  const signal = nextSignal();
  renderCatalogState(view, { status: 'loading' }, state, loadedItems.length);

  try {
    const items = await retry(
      () => {
        const timedSignal = withTimeout(signal, REQUEST_TIMEOUT_MS);
        return query.trim() === ''
          ? service.getItems(timedSignal)
          : service.searchItems(query, timedSignal);
      },
      {
        attempts: 3,
        baseDelayMs: 500,
        signal,
      },
    );

    loadedItems = items;
    renderCurrentView();
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    console.error(error);
    const info = describeError(error);
    renderCatalogState(
      view,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      state,
      loadedItems.length,
    );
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

view.emptyBox.addEventListener('click', (event: MouseEvent) => {
  if (!(event.target instanceof Element)) {
    return;
  }
  const resetButton = event.target.closest('[data-action="reset-filters"]');
  if (resetButton !== null) {
    filtersForm.reset();
  }
});

view.retryButton.addEventListener('click', () => {
  void loadCatalog(state.search);
});

view.list.addEventListener('click', (event: MouseEvent) => {
  handleCatalogClick(event, view.list, view.favoritesCounter);
});

void loadCatalog('');
