import { CATEGORIES } from './types/movie.js';
import { SORT_KEYS } from './types/filter-state.js';
export function isCategory(value) {
    return CATEGORIES.some((category) => category === value);
}
export function isCategoryFilter(value) {
    return value === 'all' || isCategory(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
//# sourceMappingURL=guards.js.map