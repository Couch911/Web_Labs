import type { Category } from './movie.js';

export const SORT_KEYS = [
  'title-asc',
  'duration-asc',
  'duration-desc',
  'date-desc',
] as const;

export type SortKey = (typeof SORT_KEYS)[number];

export interface FilterState {
  search: string;
  category: Category | 'all';
  sort: SortKey;
  watched: boolean;
}

export const DEFAULT_STATE: FilterState = {
  search: '',
  category: 'all',
  sort: 'title-asc',
  watched: false,
};
