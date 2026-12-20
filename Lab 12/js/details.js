import { formatDate, formatPrice } from './format.js';
export function findItemById(items, id) {
    if (!id) {
        return null;
    }
    return items.find((item) => item.id === id) ?? null;
}
function createSpecRow(termText, valueContent) {
    const row = document.createElement('div');
    row.className = 'specs__row';
    const dt = document.createElement('dt');
    dt.className = 'specs__term';
    dt.textContent = termText;
    const dd = document.createElement('dd');
    dd.className = 'specs__value';
    if (typeof valueContent === 'string') {
        dd.textContent = valueContent;
    }
    else {
        dd.append(valueContent);
    }
    row.append(dt, dd);
    return row;
}
function createEditionRow(edition) {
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
export function renderNotFound(container, breadcrumbCurrent) {
    document.title = 'Позицію не знайдено – Каталог фільмів та серіалів';
    breadcrumbCurrent.textContent = 'Позицію не знайдено';
    const box = document.createElement('div');
    box.className = 'catalog-list__empty';
    const heading = document.createElement('h1');
    heading.textContent = 'Позицію не знайдено';
    const text = document.createElement('p');
    text.textContent = 'Вказаний ідентифікатор відсутній або позиції не існує в каталозі.';
    const backLink = document.createElement('a');
    backLink.href = 'index.html';
    backLink.textContent = 'Повернутися до каталогу';
    const linkParagraph = document.createElement('p');
    linkParagraph.append(backLink);
    box.append(heading, text, linkParagraph);
    container.replaceChildren(box);
}
export function renderDetails(item, container, template, breadcrumbCurrent) {
    document.title = `${item.title} – Каталог фільмів та серіалів`;
    breadcrumbCurrent.textContent = item.title;
    const fragment = template.content.cloneNode(true);
    fragment.querySelector('.movie-details__title').textContent = `${item.title} (${item.year})`;
    const image = fragment.querySelector('.movie-details__img');
    image.src = item.poster;
    image.alt = item.posterAlt;
    fragment.querySelector('.movie-details__caption').textContent = `Постер «${item.title}»`;
    const timeEl = document.createElement('time');
    timeEl.dateTime = item.releaseDate;
    timeEl.textContent = formatDate(item.releaseDate);
    const durationEl = document.createElement('data');
    durationEl.value = String(item.duration);
    durationEl.textContent = `${item.duration} хвилин`;
    let statusText = 'Недоступно';
    if (item.available) {
        statusText = item.watched ? 'Переглянуто' : 'Не переглянуто';
    }
    const specsList = fragment.querySelector('.specs');
    specsList.replaceChildren(createSpecRow('Код:', item.code), createSpecRow('Режисер:', item.director), createSpecRow('Жанр:', item.categoryLabel), createSpecRow('У головних ролях:', item.cast), createSpecRow('Дата виходу:', timeEl), createSpecRow('Тривалість:', durationEl), createSpecRow('Стан:', statusText));
    fragment.querySelector('.movie-details__description').textContent = item.description;
    fragment.querySelector('.data-table__caption').textContent = `Порівняння видань «${item.title}»`;
    const tbody = fragment.querySelector('.data-table__body');
    const editionRows = item.editions.map(createEditionRow);
    tbody.replaceChildren(...editionRows);
    container.replaceChildren(fragment);
}
//# sourceMappingURL=details.js.map