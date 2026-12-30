import { readFilterState } from './filters.js';
export function readQueryFromForm(form, page = 1) {
    const filterState = readFilterState(new FormData(form));
    return {
        query: filterState.search,
        category: filterState.category,
        sort: filterState.sort,
        page,
    };
}
export function fillFilterForm(form, query) {
    const searchEl = form.elements.namedItem('search');
    if (searchEl instanceof HTMLInputElement) {
        searchEl.value = query.query;
    }
    const categoryEl = form.elements.namedItem('category');
    if (categoryEl instanceof RadioNodeList) {
        categoryEl.value = query.category;
    }
    const sortEl = form.elements.namedItem('sort');
    if (sortEl instanceof HTMLSelectElement) {
        sortEl.value = query.sort;
    }
}
//# sourceMappingURL=filter-form.js.map