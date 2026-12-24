import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { loadDetails } from './details-loader.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';
import { renderDetailsState, type DetailsView } from './details-view.js';

function readItemId(search: string): string | null {
  return new URLSearchParams(search).get('id');
}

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

if (itemId === null || itemId.trim() === '') {
  renderDetailsState(view, { status: 'not-found' }, () => {});
} else {
  void initDetailsPage(itemId);
}
