import type { MovieItem, NewMovieItem } from './types/movie.js';
import type { MovieItemPatch } from './types/movie-patch.js';

export const EDITABLE_FIELDS: readonly (keyof NewMovieItem)[] = [
  'title',
  'code',
  'category',
  'categoryLabel',
  'year',
  'releaseDate',
  'duration',
  'addedAt',
  'poster',
  'posterAlt',
  'director',
  'cast',
  'summary',
  'description',
  'watched',
  'available',
  'editions',
];

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- K узгоджує тип значення для одного ключа у patch та source
function copyField<K extends keyof NewMovieItem>(
  patch: MovieItemPatch,
  source: NewMovieItem,
  key: K,
): void {
  patch[key] = source[key];
}

export function diffItem(
  original: MovieItem,
  edited: NewMovieItem,
): MovieItemPatch {
  const patch: MovieItemPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}

export function isEmptyPatch(patch: MovieItemPatch): boolean {
  return Object.keys(patch).length === 0;
}
