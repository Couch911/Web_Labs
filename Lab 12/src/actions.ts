import { pluralize, type PluralForms } from './format.js';

export const CARD_ACTIONS = ['favorite', 'toggle-description'] as const;
export type CardAction = (typeof CARD_ACTIONS)[number];

export function isCardAction(value: string | undefined): value is CardAction {
  return CARD_ACTIONS.some((action) => action === value);
}

const POSITION_FORMS: PluralForms = {
  one: 'позиція',
  few: 'позиції',
  many: 'позицій',
  other: 'позиції',
};

function toggleFavorite(button: HTMLButtonElement): void {
  const isPressed = button.getAttribute('aria-pressed') === 'true';
  const nextState = !isPressed;
  button.setAttribute('aria-pressed', String(nextState));
  button.textContent = nextState ? 'У вибраному' : 'У вибране';
}

function toggleDescription(button: HTMLButtonElement, card: Element): void {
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

export function updateFavoritesCounter(
  catalogList: HTMLElement,
  counterElement: HTMLElement,
): void {
  const count = catalogList.querySelectorAll(
    '[data-action="favorite"][aria-pressed="true"]',
  ).length;
  const word = pluralize(count, POSITION_FORMS);
  counterElement.textContent = `У вибраному: ${count} ${word}`;
}

function runAction(
  action: CardAction,
  button: HTMLButtonElement,
  card: Element,
  list: HTMLElement,
  counterElement: HTMLElement,
): void {
  switch (action) {
    case 'favorite':
      toggleFavorite(button);
      updateFavoritesCounter(list, counterElement);
      break;
    case 'toggle-description':
      toggleDescription(button, card);
      break;
    default: {
      const unreachable: never = action;
      throw new Error(`Невідома дія ${String(unreachable)}`);
    }
  }
}

export function handleCatalogClick(
  event: MouseEvent,
  list: HTMLElement,
  counterElement: HTMLElement,
): void {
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
  if (card === null || !isCardAction(action)) {
    return;
  }

  runAction(action, button, card, list, counterElement);
}
