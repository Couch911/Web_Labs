import type { Edition, MovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import type { DetailsData } from './details-loader.js';
import { createCard } from './card.js';
import { requireElement } from './dom.js';
import { formatDate, formatPrice } from './format.js';
import {
  SQUARE_IMAGE_WIDTHS,
  WIDE_IMAGE_WIDTHS,
  buildVariantPath,
  buildVariantSrcset,
} from './images.js';
import { setTransitionName } from './motion.js';

export function findItemById(
  items: readonly MovieItem[],
  id: string | null,
): MovieItem | null {
  if (!id) {
    return null;
  }
  return items.find((item) => item.id === id) ?? null;
}

function createSpecRow(
  termText: string,
  valueContent: string | HTMLElement,
): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'specs__row';

  const dt = document.createElement('dt');
  dt.className = 'specs__term';
  dt.textContent = termText;

  const dd = document.createElement('dd');
  dd.className = 'specs__value';
  if (typeof valueContent === 'string') {
    dd.textContent = valueContent;
  } else {
    dd.append(valueContent);
  }

  row.append(dt, dd);
  return row;
}

function createEditionRow(edition: Edition): HTMLTableRowElement {
  const tr = document.createElement('tr');

  const th = document.createElement('th');
  th.scope = 'row';
  th.textContent = edition.format;

  const resTd = document.createElement('td');
  resTd.textContent = edition.resolution;

  const subTd = document.createElement('td');
  subTd.textContent = edition.subtitles;

  const priceTd = document.createElement('td');
  priceTd.className = 'data-table__num';
  priceTd.textContent = formatPrice(edition.price);

  tr.append(th, resTd, subTd, priceTd);
  return tr;
}

function createReviewItem(review: Review): HTMLLIElement {
  const li = document.createElement('li');
  li.className = 'reviews__item';

  const meta = document.createElement('p');
  meta.className = 'reviews__meta';

  const author = document.createElement('strong');
  author.textContent = review.author;

  const time = document.createElement('time');
  time.dateTime = review.createdAt;
  time.textContent = formatDate(review.createdAt);

  meta.append(author, ` · Оцінка: ${String(review.rating)}/5 · `, time);

  const comment = document.createElement('p');
  comment.className = 'reviews__comment';
  comment.textContent = review.comment;

  li.append(meta, comment);
  return li;
}

function renderReviews(
  reviews: readonly Review[] | null,
  container: HTMLElement,
): void {
  if (reviews === null) {
    const notice = document.createElement('p');
    notice.className = 'catalog-list__empty';
    notice.textContent = 'Відгуки тимчасово недоступні';
    container.replaceChildren(notice);
    return;
  }

  if (reviews.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'catalog-list__empty';
    empty.textContent = 'Відгуків поки немає';
    container.replaceChildren(empty);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'reviews__items';
  list.replaceChildren(...reviews.map(createReviewItem));
  container.replaceChildren(list);
}

export function renderDetailsLoading(container: HTMLElement): void {
  const titleSkeleton = document.createElement('div');
  titleSkeleton.className =
    'movie-details__title skeleton-box skeleton-box--title';
  titleSkeleton.setAttribute('aria-hidden', 'true');

  const overview = document.createElement('div');
  overview.className = 'movie-details__overview';
  overview.setAttribute('aria-hidden', 'true');

  const imageSkeleton = document.createElement('div');
  imageSkeleton.className = 'skeleton-box skeleton-box--image';

  const specsSkeleton = document.createElement('div');
  const line1 = document.createElement('div');
  line1.className = 'skeleton-box skeleton-box--text';
  const line2 = document.createElement('div');
  line2.className = 'skeleton-box skeleton-box--text';
  const line3 = document.createElement('div');
  line3.className = 'skeleton-box skeleton-box--short';
  specsSkeleton.append(line1, line2, line3);

  overview.append(imageSkeleton, specsSkeleton);

  const loading = document.createElement('p');
  loading.className = 'catalog-list__empty';
  loading.setAttribute('role', 'status');
  loading.textContent = 'Завантаження…';

  container.replaceChildren(titleSkeleton, overview, loading);
}

export function renderDetailsError(
  container: HTMLElement,
  breadcrumbCurrent: HTMLElement,
  messageText: string,
): void {
  document.title = 'Помилка завантаження – Каталог фільмів та серіалів';
  breadcrumbCurrent.textContent = 'Помилка завантаження';

  const box = document.createElement('div');
  box.className = 'catalog-list__empty';

  const heading = document.createElement('h1');
  heading.textContent = 'Помилка завантаження';

  const text = document.createElement('p');
  text.textContent = messageText;

  const backLink = document.createElement('a');
  backLink.href = 'index.html';
  backLink.textContent = 'Повернутися до каталогу';

  const linkParagraph = document.createElement('p');
  linkParagraph.append(backLink);

  box.append(heading, text, linkParagraph);
  container.replaceChildren(box);
}

export function renderNotFound(
  container: HTMLElement,
  breadcrumbCurrent: HTMLElement,
): void {
  document.title = 'Позицію не знайдено – Каталог фільмів та серіалів';
  breadcrumbCurrent.textContent = 'Позицію не знайдено';

  const box = document.createElement('div');
  box.className = 'catalog-list__empty';

  const heading = document.createElement('h1');
  heading.textContent = 'Позицію не знайдено';

  const text = document.createElement('p');
  text.textContent =
    'Вказаний ідентифікатор відсутній або позиції не існує в каталозі.';

  const backLink = document.createElement('a');
  backLink.href = 'index.html';
  backLink.textContent = 'Повернутися до каталогу';

  const linkParagraph = document.createElement('p');
  linkParagraph.append(backLink);

  box.append(heading, text, linkParagraph);
  container.replaceChildren(box);
}

export function renderDetails(
  data: DetailsData,
  container: HTMLElement,
  template: HTMLTemplateElement,
  cardTemplate: HTMLTemplateElement,
  breadcrumbCurrent: HTMLElement,
): void {
  const { item, reviews, related } = data;

  document.title = `${item.title} – Каталог фільмів та серіалів`;
  breadcrumbCurrent.textContent = item.title;

  const fragment = document.importNode(template.content, true);

  requireElement(
    '.movie-details__title',
    HTMLHeadingElement,
    fragment,
  ).textContent = `${item.title} (${String(item.year)})`;

  const wideSource = requireElement(
    '.movie-details__source-wide',
    HTMLSourceElement,
    fragment,
  );
  wideSource.srcset = buildVariantSrcset(item.id, 'wide', WIDE_IMAGE_WIDTHS);

  const squareSource = requireElement(
    '.movie-details__source-square',
    HTMLSourceElement,
    fragment,
  );
  squareSource.srcset = buildVariantSrcset(
    item.id,
    'square',
    SQUARE_IMAGE_WIDTHS,
  );

  const image = requireElement(
    '.movie-details__img',
    HTMLImageElement,
    fragment,
  );
  image.width = 480;
  image.height = 480;
  image.src = buildVariantPath(item.id, 'square', 480);
  image.alt = item.posterAlt;
  setTransitionName(image, item.id);

  requireElement('.movie-details__caption', HTMLElement, fragment).textContent =
    `Постер «${item.title}»`;

  const timeEl = document.createElement('time');
  timeEl.dateTime = item.releaseDate;
  timeEl.textContent = formatDate(item.releaseDate);

  const durationEl = document.createElement('data');
  durationEl.value = String(item.duration);
  durationEl.textContent = `${String(item.duration)} хвилин`;

  let statusText = 'Недоступно';
  if (item.available) {
    statusText = item.watched ? 'Переглянуто' : 'Не переглянуто';
  }

  const specsList = requireElement('.specs', HTMLDListElement, fragment);
  specsList.replaceChildren(
    createSpecRow('Код:', item.code),
    createSpecRow('Режисер:', item.director),
    createSpecRow('Жанр:', item.categoryLabel),
    createSpecRow('У головних ролях:', item.cast),
    createSpecRow('Дата виходу:', timeEl),
    createSpecRow('Тривалість:', durationEl),
    createSpecRow('Стан:', statusText),
  );

  requireElement(
    '.movie-details__description',
    HTMLParagraphElement,
    fragment,
  ).textContent = item.description;
  requireElement(
    '.data-table__caption',
    HTMLTableCaptionElement,
    fragment,
  ).textContent = `Порівняння видань «${item.title}»`;

  const tbody = requireElement(
    '.data-table__body',
    HTMLTableSectionElement,
    fragment,
  );
  const editionRows = item.editions.map(createEditionRow);
  tbody.replaceChildren(...editionRows);

  const reviewsContainer = requireElement(
    '.reviews-list',
    HTMLElement,
    fragment,
  );
  renderReviews(reviews, reviewsContainer);

  const relatedList = requireElement(
    '.related-list',
    HTMLUListElement,
    fragment,
  );
  if (related.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'catalog-list__empty';
    const emptyMsg = document.createElement('p');
    emptyMsg.textContent = 'Схожих позицій поки немає.';
    emptyLi.append(emptyMsg);
    relatedList.replaceChildren(emptyLi);
  } else {
    relatedList.replaceChildren(
      ...related.map((other, index) =>
        createCard(other, cardTemplate, '', false, index),
      ),
    );
  }

  container.replaceChildren(fragment);
}
