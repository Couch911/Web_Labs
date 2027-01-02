import { pluralize } from './format.js';
export const CARD_ACTIONS = ['favorite', 'toggle-description'];
export function isCardAction(value) {
    return CARD_ACTIONS.some((action) => action === value);
}
const POSITION_FORMS = {
    one: 'позиція',
    few: 'позиції',
    many: 'позицій',
    other: 'позиції',
};
function setFavoriteButtonState(button, isFavorite) {
    button.setAttribute('aria-pressed', String(isFavorite));
    button.textContent = isFavorite ? 'У вибраному' : 'У вибране';
}
function toggleDescription(button, card) {
    const descriptionId = button.getAttribute('aria-controls');
    if (descriptionId === null) {
        return;
    }
    const description = card.querySelector(`#${CSS.escape(descriptionId)}`);
    if (!(description instanceof HTMLElement)) {
        return;
    }
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    button.setAttribute('aria-expanded', String(nextState));
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
    description.hidden = !nextState;
}
export function renderFavoritesCount(count, counterElement) {
    const word = pluralize(count, POSITION_FORMS);
    counterElement.textContent = `У вибраному: ${count} ${word}`;
}
export function updateFavoritesCounter(catalogList, counterElement) {
    const count = catalogList.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    renderFavoritesCount(count, counterElement);
}
export function syncCardFavoriteButtons(catalogList, favorites) {
    const cards = catalogList.querySelectorAll('.card');
    for (const card of cards) {
        if (!(card instanceof HTMLElement)) {
            continue;
        }
        const id = card.dataset.id;
        const button = card.querySelector('[data-action="favorite"]');
        if (id !== undefined && button instanceof HTMLButtonElement) {
            setFavoriteButtonState(button, favorites.has(id));
        }
    }
}
export function handleCatalogClick(event, list, counterElement, onToggleFavorite) {
    if (!(event.target instanceof Element)) {
        return;
    }
    const button = event.target.closest('[data-action]');
    if (!(button instanceof HTMLButtonElement)) {
        return;
    }
    if (!list.contains(button)) {
        return;
    }
    const card = button.closest('.card');
    const action = button.dataset.action;
    if (!(card instanceof HTMLElement) || !isCardAction(action)) {
        return;
    }
    switch (action) {
        case 'favorite': {
            const id = card.dataset.id;
            if (id !== undefined && onToggleFavorite !== undefined) {
                const nextState = onToggleFavorite(id);
                setFavoriteButtonState(button, nextState);
            }
            else {
                const nextState = button.getAttribute('aria-pressed') !== 'true';
                setFavoriteButtonState(button, nextState);
                updateFavoritesCounter(list, counterElement);
            }
            break;
        }
        case 'toggle-description':
            toggleDescription(button, card);
            break;
        default: {
            const unreachable = action;
            throw new Error(`Невідома дія ${String(unreachable)}`);
        }
    }
}
//# sourceMappingURL=actions.js.map