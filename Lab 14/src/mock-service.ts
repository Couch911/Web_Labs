import type { Category, MovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import type { MovieService } from './movie-service.js';
import { catalogItems } from './data.js';
import { reviewsData } from './reviews-data.js';
import { filterByCategory, filterByQuery } from './collection.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isMovieItem, isReview, parseList, parseOne } from './parse.js';

export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};

function parseValidNumber(raw: string | null): number | null {
  if (raw === null || raw.trim() === '') {
    return null;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const fixedDelay = parseValidNumber(params.get('delay'));
  const failureRate = parseValidNumber(params.get('failureRate'));

  const hasValidDelay = fixedDelay !== null && fixedDelay >= 0;
  const hasValidFailure = failureRate !== null && failureRate >= 0 && failureRate <= 1;

  return {
    minDelayMs: hasValidDelay ? fixedDelay : DEFAULT_MOCK_OPTIONS.minDelayMs,
    maxDelayMs: hasValidDelay ? fixedDelay : DEFAULT_MOCK_OPTIONS.maxDelayMs,
    failureRate: hasValidFailure ? failureRate : DEFAULT_MOCK_OPTIONS.failureRate,
    random: DEFAULT_MOCK_OPTIONS.random,
  };
}

function pickDelay(options: MockOptions): number {
  const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
  return options.minDelayMs + options.random() * span;
}

async function respond(
  body: unknown,
  options: MockOptions,
  signal?: AbortSignal,
): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}

export function createMockService(
  options: MockOptions = DEFAULT_MOCK_OPTIONS,
): MovieService {
  return {
    async getItems(signal?: AbortSignal): Promise<readonly MovieItem[]> {
      const json = await respond(catalogItems, options, signal);
      return parseList(json, isMovieItem);
    },

    async getItem(id: string, signal?: AbortSignal): Promise<MovieItem> {
      const found = catalogItems.find((entry) => entry.id === id) ?? null;
      if (found === null) {
        await respond(null, options, signal);
        throw new NotFoundError(id);
      }
      const json = await respond(found, options, signal);
      const item = parseOne(json, isMovieItem);
      if (item === null) {
        throw new ServiceError('Некоректний формат даних позиції');
      }
      return item;
    },

    async getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly MovieItem[]> {
      const matched = filterByCategory(catalogItems, category);
      const json = await respond(matched, options, signal);
      return parseList(json, isMovieItem);
    },

    async searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly MovieItem[]> {
      const matched = filterByQuery(catalogItems, query);
      const json = await respond(matched, options, signal);
      return parseList(json, isMovieItem);
    },

    async getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      const matched = reviewsData.filter((review) => review.itemId === itemId);
      const json = await respond(matched, options, signal);
      return parseList(json, isReview);
    },
  };
}
