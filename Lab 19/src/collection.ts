import type { Category, MovieItem } from './types/movie.js';
import type { FilterState, SortKey } from './types/filter-state.js';

export type Comparator<T> = (a: T, b: T) => number;

export interface CatalogStats {
  count: number;
  averageDuration: number | null;
  minDuration: number | null;
  maxDuration: number | null;
  availableCount: number;
}

export type LookupResult =
  | { status: 'found'; item: MovieItem }
  | { status: 'not-found'; id: string | null };

const collator = new Intl.Collator('uk-UA');

export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase('uk-UA');
}

export function matchesQuery(
  item: MovieItem,
  normalizedQuery: string,
): boolean {
  if (normalizedQuery === '') {
    return true;
  }

  return (
    normalize(item.title).includes(normalizedQuery) ||
    normalize(item.summary).includes(normalizedQuery) ||
    normalize(item.description).includes(normalizedQuery)
  );
}

export function filterByQuery(
  items: readonly MovieItem[],
  query: string,
): MovieItem[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...items];
  }
  return items.filter((item) => matchesQuery(item, needle));
}

export function filterByCategory(
  items: readonly MovieItem[],
  category: Category | 'all',
): MovieItem[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function filterByWatched(
  items: readonly MovieItem[],
  watchedOnly: boolean,
): MovieItem[] {
  if (!watchedOnly) {
    return [...items];
  }
  return items.filter((item) => item.watched);
}

export function compareByTitle(a: MovieItem, b: MovieItem): number {
  return collator.compare(a.title, b.title);
}

export function compareByDurationAsc(a: MovieItem, b: MovieItem): number {
  return a.duration - b.duration;
}

export function compareByDurationDesc(a: MovieItem, b: MovieItem): number {
  return b.duration - a.duration;
}

export function compareByDateDesc(a: MovieItem, b: MovieItem): number {
  return b.releaseDate.localeCompare(a.releaseDate);
}

const COMPARATORS = {
  'title-asc': compareByTitle,
  'duration-asc': compareByDurationAsc,
  'duration-desc': compareByDurationDesc,
  'date-desc': compareByDateDesc,
} satisfies Record<SortKey, Comparator<MovieItem>>;

export function getComparator(sortKey: SortKey): Comparator<MovieItem> {
  return COMPARATORS[sortKey];
}

export function applyFilters(
  items: readonly MovieItem[],
  state: FilterState,
): MovieItem[] {
  const byQuery = filterByQuery(items, state.search);
  const byCategory = filterByCategory(byQuery, state.category);
  const byWatched = filterByWatched(byCategory, state.watched);
  return byWatched.toSorted(getComparator(state.sort));
}

export function calculateStats(items: readonly MovieItem[]): CatalogStats {
  const initial = {
    count: 0,
    totalDuration: 0,
    minDuration: Infinity,
    maxDuration: -Infinity,
    availableCount: 0,
  };

  const acc = items.reduce(
    (result, item) => ({
      count: result.count + 1,
      totalDuration: result.totalDuration + item.duration,
      minDuration: Math.min(result.minDuration, item.duration),
      maxDuration: Math.max(result.maxDuration, item.duration),
      availableCount: result.availableCount + (item.available ? 1 : 0),
    }),
    initial,
  );

  return {
    count: acc.count,
    averageDuration: acc.count === 0 ? null : acc.totalDuration / acc.count,
    minDuration: acc.count === 0 ? null : acc.minDuration,
    maxDuration: acc.count === 0 ? null : acc.maxDuration,
    availableCount: acc.availableCount,
  };
}

function createEmptyCounts(): Record<Category, number> {
  return {
    action: 0,
    scifi: 0,
    drama: 0,
    adventure: 0,
    history: 0,
    thriller: 0,
    comedy: 0,
  };
}

export function countByCategory(
  items: readonly MovieItem[],
): Record<Category, number> {
  const counts = createEmptyCounts();
  for (const item of items) {
    counts[item.category] += 1;
  }
  return counts;
}

export function findById<T extends { id: string }>(
  items: readonly T[],
  id: string,
): T | undefined {
  return items.find((item) => item.id === id);
}

export function lookupItem(
  items: readonly MovieItem[],
  id: string | null,
): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
