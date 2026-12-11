import { createCard } from './card.js';

export function createEmptyState(message = 'Позицій у каталозі не знайдено.') {
  const item = document.createElement('li');
  item.className = 'catalog-list__empty';
  item.textContent = message;
  return item;
}

export function renderCatalog(items, container, template) {
  if (items.length === 0) {
    container.replaceChildren(createEmptyState());
    return 0;
  }

  const cards = items.map((item) => createCard(item, template));
  container.replaceChildren(...cards);
  return cards.length;
}
