import type { Edition, MovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import type { Page } from './types/catalog-query.js';
import { isCategory } from './guards.js';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isEdition(value: unknown): value is Edition {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.format === 'string' &&
    typeof value.resolution === 'string' &&
    typeof value.subtitles === 'string' &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price)
  );
}

export function isMovieItem(value: unknown): value is MovieItem {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.code === 'string' &&
    typeof value.category === 'string' &&
    isCategory(value.category) &&
    typeof value.categoryLabel === 'string' &&
    typeof value.year === 'number' &&
    Number.isFinite(value.year) &&
    typeof value.releaseDate === 'string' &&
    typeof value.duration === 'number' &&
    Number.isFinite(value.duration) &&
    typeof value.addedAt === 'string' &&
    typeof value.poster === 'string' &&
    typeof value.posterAlt === 'string' &&
    typeof value.director === 'string' &&
    typeof value.cast === 'string' &&
    typeof value.summary === 'string' &&
    typeof value.description === 'string' &&
    typeof value.watched === 'boolean' &&
    typeof value.available === 'boolean' &&
    Array.isArray(value.editions) &&
    value.editions.every(isEdition)
  );
}

export function isReview(value: unknown): value is Review {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.itemId === 'string' &&
    typeof value.author === 'string' &&
    typeof value.rating === 'number' &&
    Number.isFinite(value.rating) &&
    typeof value.comment === 'string' &&
    typeof value.createdAt === 'string'
  );
}

export function parseList<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}

export function parseOne<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}

interface RawPageResponse {
  first: number;
  prev: number | null;
  pages: number;
  items: number;
  data: readonly unknown[];
}

export function isPageResponse(value: unknown): value is RawPageResponse {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.first === 'number' &&
    (value.prev === null || typeof value.prev === 'number') &&
    typeof value.pages === 'number' &&
    typeof value.items === 'number' &&
    Array.isArray(value.data)
  );
}

export function parsePageResponse<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): Page<T> | null {
  const data: unknown = JSON.parse(json);
  if (!isPageResponse(data)) {
    return null;
  }
  const page = data.prev === null ? data.first : data.prev + 1;
  return {
    data: data.data.filter(isItem),
    page,
    pages: data.pages,
    total: data.items,
  };
}
