import type { DetailsData } from './details-loader.js';
import {
  renderDetails,
  renderDetailsLoading,
  renderNotFound,
} from './details.js';

export type DetailsLoadState =
  | { status: 'loading' }
  | { status: 'success'; data: DetailsData }
  | { status: 'not-found' }
  | { status: 'error'; message: string; canRetry: boolean };

export interface DetailsView {
  container: HTMLElement;
  detailsTemplate: HTMLTemplateElement;
  cardTemplate: HTMLTemplateElement;
  breadcrumbCurrent: HTMLElement;
  reviewSection: HTMLElement;
}

function renderErrorBox(
  container: HTMLElement,
  breadcrumbCurrent: HTMLElement,
  messageText: string,
  canRetry: boolean,
  onRetry: () => void,
): void {
  document.title = 'Помилка завантаження – Каталог фільмів та серіалів';
  breadcrumbCurrent.textContent = 'Помилка завантаження';

  const box = document.createElement('div');
  box.className = 'catalog-error';
  box.setAttribute('role', 'alert');

  const heading = document.createElement('h1');
  heading.textContent = 'Помилка завантаження';

  const text = document.createElement('p');
  text.className = 'catalog-error__message';
  text.textContent = messageText;

  box.append(heading, text);

  if (canRetry) {
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'button button--primary';
    retryBtn.textContent = 'Спробувати ще раз';
    retryBtn.addEventListener('click', onRetry);
    box.append(retryBtn);
  }

  const backLink = document.createElement('a');
  backLink.href = 'index.html';
  backLink.textContent = 'Повернутися до каталогу';

  const linkParagraph = document.createElement('p');
  linkParagraph.append(backLink);
  box.append(linkParagraph);

  container.replaceChildren(box);
}

function assertNever(value: never): never {
  throw new Error(`Unexpected state: ${String(value)}`);
}

export function renderDetailsState(
  view: DetailsView,
  state: DetailsLoadState,
  onRetry: () => void,
): void {
  switch (state.status) {
    case 'loading':
      renderDetailsLoading(view.container);
      view.reviewSection.hidden = true;
      break;

    case 'success':
      renderDetails(
        state.data,
        view.container,
        view.detailsTemplate,
        view.cardTemplate,
        view.breadcrumbCurrent,
      );
      view.reviewSection.hidden = false;
      break;

    case 'not-found':
      renderNotFound(view.container, view.breadcrumbCurrent);
      view.reviewSection.hidden = true;
      break;

    case 'error':
      renderErrorBox(
        view.container,
        view.breadcrumbCurrent,
        state.message,
        state.canRetry,
        onRetry,
      );
      view.reviewSection.hidden = true;
      break;

    default:
      assertNever(state);
  }
}
