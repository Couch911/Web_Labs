import { DEFAULT_STATE, type FilterState } from './types/filter-state.js';
import type { Category } from './types/movie.js';
import { readText } from './form-values.js';
import { isCategoryFilter, isSortKey } from './guards.js';

export const CATEGORY_LABELS: Record<Category | 'all', string> = {
  all: 'Усі жанри',
  action: 'Бойовик',
  scifi: 'Фантастика',
  drama: 'Драма',
  adventure: 'Пригоди',
  history: 'Історія',
  thriller: 'Трилер',
  comedy: 'Комедія',
};

export function readFilterState(data: FormData): FilterState {
  const category = readText(data, 'category');
  const sort = readText(data, 'sort');
  return {
    search: readText(data, 'search'),
    category: isCategoryFilter(category) ? category : DEFAULT_STATE.category,
    sort: isSortKey(sort) ? sort : DEFAULT_STATE.sort,
    watched: data.has('watched'),
  };
}
