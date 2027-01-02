import { DEFAULT_QUERY, type CatalogQuery } from './types/catalog-query.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { debounce } from './debounce.js';
import {
  handleCatalogClick,
  renderFavoritesCount,
  syncCardFavoriteButtons,
} from './actions.js';
import {
  FAVORITES_KEY,
  loadFavorites,
  saveFavorites,
  toggleFavoriteId,
} from './storage.js';
import { initThemeSwitcher } from './theme.js';
import { isAbortError } from './errors.js';
import { createLatestRequest, withTimeout } from './latest-request.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';
import { renderCatalogState, type CatalogView } from './catalog-view.js';
import { readCatalogQuery, writeCatalogQuery } from './catalog-query.js';
import { fillFilterForm, readQueryFromForm } from './filter-form.js';
import { readLinkTarget } from './pagination-view.js';
import { NOTICES, readNotice } from './notice.js';
import { updateWithTransition } from './motion.js';

const filtersForm = requireElement('.filters-form', HTMLFormElement);

const view: CatalogView = {
  heading: requireElement('#catalog-heading', HTMLElement),
  notice: requireElement('.catalog-notice', HTMLElement),
  list: requireElement('.catalog-list', HTMLUListElement),
  pagination: requireElement('#pagination', HTMLElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  stats: requireElement('.stats', HTMLDListElement),
  status: requireElement('.catalog-results', HTMLParagraphElement),
  favoritesCounter: requireElement(
    '.site-header__favorites',
    HTMLParagraphElement,
  ),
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

let currentQuery = readCatalogQuery(
  new URLSearchParams(window.location.search),
);
let favorites = loadFavorites(window.localStorage);

function showStorageWarning(): void {
  view.notice.textContent =
    'Не вдалося зберегти налаштування у сховищі браузера.';
  view.notice.hidden = false;
}

function buildUrlForQuery(query: CatalogQuery): URL {
  const url = new URL(window.location.href);
  const qs = writeCatalogQuery(query);
  url.search = qs === '' ? '' : `?${qs}`;
  return url;
}

function showInitialNotice(): void {
  const url = new URL(window.location.href);
  const notice = readNotice(url.searchParams);
  if (notice === null) {
    return;
  }
  view.notice.textContent = NOTICES[notice];
  view.notice.hidden = false;
  url.searchParams.delete('notice');
  history.replaceState(null, '', url);
}

interface LoadOptions {
  historyMode?: 'push' | 'replace' | 'none';
  focusHeading?: boolean;
}

async function loadCatalog(
  query: CatalogQuery,
  options: LoadOptions = {},
): Promise<void> {
  const { historyMode = 'none', focusHeading = false } = options;
  currentQuery = query;

  if (historyMode === 'push') {
    history.pushState(null, '', buildUrlForQuery(query));
  } else if (historyMode === 'replace') {
    history.replaceState(null, '', buildUrlForQuery(query));
  }

  const signal = nextSignal();
  renderCatalogState(view, { status: 'loading' }, query);

  try {
    const pageData = await retry(
      () => service.getPage(query, withTimeout(signal, REQUEST_TIMEOUT_MS)),
      {
        attempts: 3,
        baseDelayMs: 500,
        signal,
      },
    );

    if (pageData.page !== query.page) {
      currentQuery = { ...query, page: pageData.page };
      history.replaceState(null, '', buildUrlForQuery(currentQuery));
    }

    if (pageData.data.length === 0) {
      await updateWithTransition(() => {
        renderCatalogState(view, { status: 'empty' }, currentQuery, favorites);
      });
    } else {
      await updateWithTransition(() => {
        renderCatalogState(
          view,
          { status: 'success', data: pageData },
          currentQuery,
          favorites,
        );
      });
    }

    if (focusHeading) {
      view.heading.focus();
    }
  } catch (error: unknown) {
    if (isAbortError(error) && signal.aborted) {
      return;
    }

    console.error(error);
    const info = describeError(error);
    renderCatalogState(
      view,
      { status: 'error', message: info.message, canRetry: info.canRetry },
      currentQuery,
    );
  }
}

const handleSearchInput = debounce(() => {
  const next = readQueryFromForm(filtersForm, 1);
  void loadCatalog(next, { historyMode: 'replace' });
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
    const next = readQueryFromForm(filtersForm, 1);
    void loadCatalog(next, { historyMode: 'push' });
  }
});

filtersForm.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  const next = readQueryFromForm(filtersForm, 1);
  void loadCatalog(next, { historyMode: 'push' });
});

filtersForm.addEventListener('reset', () => {
  void loadCatalog({ ...DEFAULT_QUERY }, { historyMode: 'push' });
});

view.pagination.addEventListener('click', (event: MouseEvent) => {
  const targetPage = readLinkTarget(event);
  if (targetPage === null) {
    return;
  }
  event.preventDefault();
  void loadCatalog(
    { ...currentQuery, page: targetPage },
    { historyMode: 'push', focusHeading: true },
  );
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
  void loadCatalog(currentQuery, { historyMode: 'none' });
});

view.list.addEventListener('click', (event: MouseEvent) => {
  handleCatalogClick(event, view.list, view.favoritesCounter, (id) => {
    favorites = toggleFavoriteId(favorites, id);
    renderFavoritesCount(favorites.size, view.favoritesCounter);
    if (!saveFavorites(window.localStorage, favorites)) {
      showStorageWarning();
    }
    return favorites.has(id);
  });
});

window.addEventListener('storage', (event: StorageEvent) => {
  if (event.key !== FAVORITES_KEY) {
    return;
  }
  favorites = loadFavorites(window.localStorage);
  syncCardFavoriteButtons(view.list, favorites);
  renderFavoritesCount(favorites.size, view.favoritesCounter);
});

window.addEventListener('popstate', () => {
  const restored = readCatalogQuery(
    new URLSearchParams(window.location.search),
  );
  fillFilterForm(filtersForm, restored);
  void loadCatalog(restored, { historyMode: 'none' });
});

initThemeSwitcher(
  window.localStorage,
  document.documentElement,
  showStorageWarning,
);
renderFavoritesCount(favorites.size, view.favoritesCounter);
showInitialNotice();
fillFilterForm(filtersForm, currentQuery);
void loadCatalog(currentQuery, { historyMode: 'none' });
