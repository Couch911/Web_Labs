import { DEFAULT_STATE } from './types/filter-state.js';
import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';
export const CATEGORY_LABELS = {
    all: 'Усі жанри',
    action: 'Бойовик',
    scifi: 'Фантастика',
    drama: 'Драма',
    adventure: 'Пригоди',
    history: 'Історія',
    thriller: 'Трилер',
    comedy: 'Комедія',
};
export function readFilterState(data) {
    const category = readText(data, 'category');
    const sort = readText(data, 'sort');
    return {
        search: readText(data, 'search'),
        category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
        sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
        watched: data.has('watched'),
    };
}
//# sourceMappingURL=filters.js.map