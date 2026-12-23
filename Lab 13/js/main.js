import { DEFAULT_STATE } from './types/filter-state.js';
import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { pluralize } from './format.js';
import { applyFilters, calculateStats } from './collection.js';
import { CATEGORY_LABELS, readFilterState } from './filters.js';
import { debounce } from './debounce.js';
import { renderCatalog } from './catalog.js';
import { renderStats } from './stats.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';
const POSITION_FORMS = {
    one: 'позицію',
    few: 'позиції',
    many: 'позицій',
    other: 'позиції',
};
const filtersForm = requireElement('.filters-form', HTMLFormElement);
const catalogList = requireElement('.catalog-list', HTMLUListElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const statsContainer = requireElement('.stats', HTMLDListElement);
const resultsMessage = requireElement('.catalog-results', HTMLParagraphElement);
const favoritesCounter = requireElement('.site-header__favorites', HTMLParagraphElement);
let state = { ...DEFAULT_STATE };
function updateResultsMessage(count) {
    const word = pluralize(count, POSITION_FORMS);
    resultsMessage.textContent = `Показано ${count} ${word}`;
}
function updatePage() {
    const filtered = applyFilters(catalogItems, state);
    renderCatalog(filtered, catalogList, cardTemplate, {
        query: state.search,
        category: state.category,
        categoryLabel: CATEGORY_LABELS[state.category],
        totalCount: catalogItems.length,
    });
    renderStats(calculateStats(filtered), statsContainer);
    updateResultsMessage(filtered.length);
    updateFavoritesCounter(catalogList, favoritesCounter);
}
const handleSearchInput = debounce(() => {
    state = readFilterState(new FormData(filtersForm));
    updatePage();
}, 250);
filtersForm.addEventListener('input', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }
    if (event.target.matches('[name="search"]')) {
        handleSearchInput();
    }
});
filtersForm.addEventListener('change', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }
    if (!event.target.matches('[name="search"]')) {
        state = readFilterState(new FormData(filtersForm));
        updatePage();
    }
});
filtersForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state = readFilterState(new FormData(filtersForm));
    updatePage();
});
filtersForm.addEventListener('reset', () => {
    state = { ...DEFAULT_STATE };
    updatePage();
});
catalogList.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }
    const resetButton = event.target.closest('[data-action="reset-filters"]');
    if (resetButton !== null && catalogList.contains(resetButton)) {
        filtersForm.reset();
        return;
    }
    handleCatalogClick(event, catalogList, favoritesCounter);
});
updatePage();
//# sourceMappingURL=main.js.map