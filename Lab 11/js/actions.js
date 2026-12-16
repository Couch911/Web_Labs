import { pluralize } from './format.js';
const POSITION_FORMS = {
    one: 'позиція',
    few: 'позиції',
    many: 'позицій',
    other: 'позиції',
};
function toggleFavorite(button) {
    const isPressed = button.getAttribute('aria-pressed') === 'true';
    const nextState = !isPressed;
    button.setAttribute('aria-pressed', String(nextState));
    button.textContent = nextState ? 'У вибраному' : 'У вибране';
}
function toggleDescription(button, card) {
    const descriptionId = button.getAttribute('aria-controls');
    if (descriptionId === null) {
        return;
    }
    const description = card.querySelector(`#${CSS.escape(descriptionId)}`);
    if (description === null) {
        return;
    }
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !isExpanded;
    button.setAttribute('aria-expanded', String(nextState));
    button.textContent = nextState ? 'Сховати опис' : 'Показати опис';
    description.hidden = !nextState;
}
export function updateFavoritesCounter(catalogList, counterElement) {
    const count = catalogList.querySelectorAll('[data-action="favorite"][aria-pressed="true"]').length;
    const word = pluralize(count, POSITION_FORMS);
    counterElement.textContent = `У вибраному: ${count} ${word}`;
}
export function handleCatalogClick(event, counterElement) {
    const button = event.target.closest('[data-action]');
    if (button === null || !event.currentTarget.contains(button)) {
        return;
    }
    const card = button.closest('.card');
    if (card === null) {
        return;
    }
    if (button.dataset.action === 'favorite') {
        toggleFavorite(button);
        updateFavoritesCounter(event.currentTarget, counterElement);
    }
    else if (button.dataset.action === 'toggle-description') {
        toggleDescription(button, card);
    }
}
//# sourceMappingURL=actions.js.map