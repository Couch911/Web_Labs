import { buildDetailsUrl } from './format.js';
import { createHighlightedText } from './highlight.js';
export function createCard(item, template, query = '') {
    const fragment = template.content.cloneNode(true);
    const listItem = fragment.firstElementChild;
    const card = listItem.querySelector('.card');
    const detailsUrl = buildDetailsUrl(item.id);
    const descriptionId = `description-${item.id}`;
    card.dataset.id = item.id;
    card.dataset.available = String(item.available);
    const titleLink = card.querySelector('.card__title-link');
    titleLink.href = detailsUrl;
    titleLink.replaceChildren(...createHighlightedText(item.title, query));
    const imageLink = card.querySelector('.card__image-link');
    imageLink.href = detailsUrl;
    const image = card.querySelector('.card__image');
    image.src = item.poster;
    image.alt = item.posterAlt;
    card.querySelector('.card__genre').textContent = item.categoryLabel;
    const statusEl = card.querySelector('.card__status');
    if (!item.available) {
        statusEl.textContent = 'Недоступно';
    }
    else {
        statusEl.textContent = item.watched ? 'Переглянуто' : 'Не переглянуто';
    }
    const yearEl = card.querySelector('.card__year');
    yearEl.dateTime = String(item.year);
    yearEl.textContent = String(item.year);
    card.querySelector('.card__summary').textContent = item.summary;
    const fullDescription = card.querySelector('.card__description');
    fullDescription.id = descriptionId;
    fullDescription.textContent = item.description;
    fullDescription.hidden = true;
    const durationEl = card.querySelector('.card__duration');
    durationEl.value = String(item.duration);
    durationEl.textContent = `${item.duration} хв`;
    const detailsLink = card.querySelector('.card__link');
    detailsLink.href = detailsUrl;
    const favBtn = card.querySelector('[data-action="favorite"]');
    favBtn.setAttribute('aria-pressed', 'false');
    const descBtn = card.querySelector('[data-action="toggle-description"]');
    descBtn.setAttribute('aria-expanded', 'false');
    descBtn.setAttribute('aria-controls', descriptionId);
    return listItem;
}
//# sourceMappingURL=card.js.map