import { beforeEach, describe, expect, it } from 'vitest';
import { createCard } from '../src/card.js';
import { renderCatalog } from '../src/catalog.js';
import { catalogItems } from '../src/data.js';
import { requireElement } from '../src/dom.js';
import { renderFavoritesCount } from '../src/actions.js';
import { applyTheme } from '../src/theme.js';

const CARD_TEMPLATE_HTML = `
  <ul id="catalog" class="catalog-list"></ul>
  <p id="fav-counter"></p>
  <template id="card-template">
    <li class="catalog-list__item">
      <article class="card">
        <h3 class="card__title"><a class="card__title-link" href="details.html"></a></h3>
        <a class="card__image-link" href="details.html">
          <img class="card__image" src="" alt="">
        </a>
        <div class="card__tags">
          <p class="card__genre"></p>
          <p class="card__status"></p>
        </div>
        <p class="card__meta"><time class="card__year" datetime=""></time></p>
        <div class="card__body">
          <p class="card__summary"></p>
          <p class="card__description" hidden></p>
        </div>
        <div class="card__footer">
          <p class="card__meta"><data class="card__duration" value=""></data></p>
          <a class="card__link" href="details.html">Детальніше</a>
          <div class="card__actions">
            <button type="button" data-action="favorite" aria-pressed="false">У вибране</button>
            <button type="button" data-action="toggle-description" aria-expanded="false">Показати опис</button>
          </div>
        </div>
      </article>
    </li>
  </template>
`;

describe('render (jsdom)', () => {
  beforeEach(() => {
    document.body.innerHTML = CARD_TEMPLATE_HTML;
    delete document.documentElement.dataset.theme;
  });

  it('створює картку з правильними атрибутами, --index та станом вибраного', () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const template = requireElement('#card-template', HTMLTemplateElement);
    const li = createCard(first, template, '', true, 3, true);

    expect(li.style.getPropertyValue('--index')).toBe('3');
    const favBtn = requireElement(
      '[data-action="favorite"]',
      HTMLButtonElement,
      li,
    );
    expect(favBtn.getAttribute('aria-pressed')).toBe('true');
    expect(favBtn.textContent).toBe('У вибраному');

    const img = requireElement('.card__image', HTMLImageElement, li);
    expect(img.loading).toBe('eager');
    expect(img.style.viewTransitionName).toBe(`item-${first.id}`);
  });

  it('відмальовує позиції каталогу та позначає збережене вибране', () => {
    const list = requireElement('#catalog', HTMLUListElement);
    const template = requireElement('#card-template', HTMLTemplateElement);
    const sample = catalogItems.slice(0, 3);
    const firstId = sample[0]?.id ?? 'fm-001';

    const count = renderCatalog(sample, list, template, {
      favorites: new Set([firstId]),
    });
    expect(count).toBe(3);
    expect(list.children).toHaveLength(3);
    expect(list.querySelectorAll('[aria-pressed="true"]')).toHaveLength(1);
  });

  it('показує порожній стан для порожнього масиву позицій', () => {
    const list = requireElement('#catalog', HTMLUListElement);
    const template = requireElement('#card-template', HTMLTemplateElement);
    const count = renderCatalog([], list, template, {
      query: 'неіснуючий',
      totalCount: 10,
    });
    expect(count).toBe(0);
    expect(list.textContent).toContain('неіснуючий');
  });

  it('кидає помилку для неповного шаблону картки', () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const broken = document.createElement('template');
    broken.innerHTML =
      '<li class="catalog-list__item"><article class="card"></article></li>';
    expect(() => createCard(first, broken)).toThrow();
  });

  it('оновлює лічильник вибраного й застосовує тему до кореневого елемента', () => {
    const counter = requireElement('#fav-counter', HTMLParagraphElement);
    renderFavoritesCount(2, counter);
    expect(counter.textContent).toBe('У вибраному: 2 позиції');

    applyTheme('dark', document.documentElement);
    expect(document.documentElement.dataset.theme).toBe('dark');

    applyTheme('system', document.documentElement);
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
