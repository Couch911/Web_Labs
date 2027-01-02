import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { loadDetails } from './details-loader.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';
import { renderDetailsState, type DetailsView } from './details-view.js';
import { NOTICES, readNotice } from './notice.js';
import { initThemeSwitcher } from './theme.js';
import type { MovieItem } from './types/movie.js';

function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector(selector);
  if (el instanceof HTMLMetaElement) {
    el.content = content;
  }
}

function updateDetailsMetadata(item: MovieItem): void {
  const pageTitle = `${item.title} – Каталог фільмів та серіалів`;
  document.title = pageTitle;
  setMetaContent('meta[name="description"]', item.summary);
  setMetaContent('meta[property="og:title"]', pageTitle);
  setMetaContent('meta[property="og:description"]', item.summary);

  const jsonLdScript = document.querySelector('#movie-jsonld');
  if (jsonLdScript instanceof HTMLScriptElement) {
    jsonLdScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Movie',
      name: item.title,
      description: item.summary,
      dateCreated: String(item.year),
      genre: item.categoryLabel,
      director: {
        '@type': 'Person',
        name: item.director,
      },
      inLanguage: 'uk',
    });
  }
}

const noticeEl = requireElement('.catalog-notice', HTMLElement);

const view: DetailsView = {
  container: requireElement('#movie-details', HTMLElement),
  detailsTemplate: requireElement('#details-template', HTMLTemplateElement),
  cardTemplate: requireElement('#card-template', HTMLTemplateElement),
  breadcrumbCurrent: requireElement('.breadcrumbs__item[aria-current="page"]', HTMLElement),
  reviewSection: requireElement('#review', HTMLElement),
};

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);
const itemId = readItemId(window.location.search);

function showInitialNotice(): void {
  const url = new URL(window.location.href);
  const notice = readNotice(url.searchParams);
  if (notice === null) {
    return;
  }
  noticeEl.textContent = NOTICES[notice];
  noticeEl.hidden = false;
  url.searchParams.delete('notice');
  history.replaceState(null, '', url);
}

async function initDetailsPage(id: string): Promise<void> {
  const retryLoad = (): void => {
    void initDetailsPage(id);
  };

  renderDetailsState(view, { status: 'loading' }, retryLoad);

  const start = performance.now();
  try {
    const data = await retry(
      () => loadDetails(service, id, AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
      {
        attempts: 3,
        baseDelayMs: 500,
      },
    );

    renderDetailsState(view, { status: 'success', data }, retryLoad);
    updateDetailsMetadata(data.item);
    const elapsed = Math.round(performance.now() - start);
    console.log(`Сторінку деталей завантажено за ${elapsed} мс`);
  } catch (error: unknown) {
    console.error(error);
    if (error instanceof NotFoundError) {
      renderDetailsState(view, { status: 'not-found' }, retryLoad);
    } else {
      const info = describeError(error);
      renderDetailsState(
        view,
        { status: 'error', message: info.message, canRetry: info.canRetry },
        retryLoad,
      );
    }
  }
}

initThemeSwitcher(window.localStorage);
showInitialNotice();

if (itemId === null || itemId.trim() === '') {
  renderDetailsState(view, { status: 'not-found' }, () => {});
} else {
  void initDetailsPage(itemId);
}
