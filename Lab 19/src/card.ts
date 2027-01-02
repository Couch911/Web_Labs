import type { MovieItem } from './types/movie.js';
import { requireElement } from './dom.js';
import { buildDetailsUrl } from './format.js';
import { createHighlightedText } from './highlight.js';
import {
  CARD_SIZES,
  IMAGE_WIDTHS,
  buildImagePath,
  buildSrcset,
} from './images.js';
import { setTransitionName } from './motion.js';

export function createCard(
  item: MovieItem,
  template: HTMLTemplateElement,
  query = '',
  eager = false,
  index = 0,
  isFavorite = false,
): HTMLLIElement {
  const fragment = document.importNode(template.content, true);
  const listItem = requireElement(
    '.catalog-list__item',
    HTMLLIElement,
    fragment,
  );
  listItem.style.setProperty('--index', String(Math.min(index, 8)));
  const card = requireElement('.card', HTMLElement, listItem);

  const detailsUrl = buildDetailsUrl(item.id);
  const descriptionId = `description-${item.id}`;

  card.dataset.id = item.id;
  card.dataset.available = String(item.available);

  const titleLink = requireElement(
    '.card__title-link',
    HTMLAnchorElement,
    card,
  );
  titleLink.href = detailsUrl;
  titleLink.replaceChildren(...createHighlightedText(item.title, query));

  const imageLink = requireElement(
    '.card__image-link',
    HTMLAnchorElement,
    card,
  );
  imageLink.href = detailsUrl;

  const image = requireElement('.card__image', HTMLImageElement, card);
  image.width = 640;
  image.height = 480;
  image.loading = eager ? 'eager' : 'lazy';
  if (eager) {
    image.fetchPriority = 'high';
  }
  image.sizes = CARD_SIZES;
  image.srcset = buildSrcset(item.id, IMAGE_WIDTHS);
  image.src = buildImagePath(item.id, 640);
  image.alt = item.posterAlt;
  setTransitionName(image, item.id);

  requireElement('.card__genre', HTMLParagraphElement, card).textContent =
    item.categoryLabel;

  const statusEl = requireElement('.card__status', HTMLParagraphElement, card);
  if (!item.available) {
    statusEl.textContent = 'Недоступно';
  } else {
    statusEl.textContent = item.watched ? 'Переглянуто' : 'Не переглянуто';
  }

  const yearEl = requireElement('.card__year', HTMLTimeElement, card);
  yearEl.dateTime = String(item.year);
  yearEl.textContent = String(item.year);

  requireElement('.card__summary', HTMLParagraphElement, card).textContent =
    item.summary;

  const fullDescription = requireElement(
    '.card__description',
    HTMLParagraphElement,
    card,
  );
  fullDescription.id = descriptionId;
  fullDescription.textContent = item.description;
  fullDescription.hidden = true;

  const durationEl = requireElement('.card__duration', HTMLDataElement, card);
  durationEl.value = String(item.duration);
  durationEl.textContent = `${String(item.duration)} хв`;

  const detailsLink = requireElement('.card__link', HTMLAnchorElement, card);
  detailsLink.href = detailsUrl;
  detailsLink.setAttribute('aria-label', `Детальніше про ${item.title}`);

  const favBtn = requireElement(
    '[data-action="favorite"]',
    HTMLButtonElement,
    card,
  );
  favBtn.setAttribute('aria-pressed', String(isFavorite));
  favBtn.textContent = isFavorite ? 'У вибраному' : 'У вибране';

  const descBtn = requireElement(
    '[data-action="toggle-description"]',
    HTMLButtonElement,
    card,
  );
  descBtn.setAttribute('aria-expanded', 'false');
  descBtn.setAttribute('aria-controls', descriptionId);

  return listItem;
}
