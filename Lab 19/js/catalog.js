import { createCard } from './card.js';
export function createEmptyState(options = {}) {
    const { totalCount = 0, query = '', categoryLabel = '' } = options;
    const item = document.createElement('li');
    item.className = 'catalog-list__empty';
    const message = document.createElement('p');
    if (totalCount === 0) {
        message.textContent = 'У каталозі поки немає жодної позиції.';
        item.append(message);
        return item;
    }
    const trimmedQuery = query.trim();
    if (trimmedQuery !== '' && categoryLabel !== '') {
        message.textContent = `За запитом «${trimmedQuery}» у категорії «${categoryLabel}» нічого не знайдено.`;
    }
    else if (trimmedQuery !== '') {
        message.textContent = `За запитом «${trimmedQuery}» нічого не знайдено.`;
    }
    else if (categoryLabel !== '') {
        message.textContent = `У категорії «${categoryLabel}» поки немає позицій.`;
    }
    else {
        message.textContent = 'Позицій за вибраними фільтрами не знайдено.';
    }
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'button button--secondary';
    resetBtn.dataset.action = 'reset-filters';
    resetBtn.textContent = 'Скинути фільтри';
    item.append(message, resetBtn);
    return item;
}
export function renderCatalogError(container, messageText) {
    const item = document.createElement('li');
    item.className = 'catalog-list__empty';
    const message = document.createElement('p');
    message.textContent = messageText;
    item.append(message);
    container.replaceChildren(item);
}
export function renderCatalog(items, container, template, options = {}) {
    if (items.length === 0) {
        container.replaceChildren(createEmptyState(options));
        return 0;
    }
    const query = options.query ?? '';
    const favorites = options.favorites ?? new Set();
    const cards = items.map((item, index) => createCard(item, template, query, index < 2, index, favorites.has(item.id)));
    container.replaceChildren(...cards);
    return cards.length;
}
//# sourceMappingURL=catalog.js.map