import type { Category, MovieItem, NewMovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import {
  PER_PAGE,
  type CatalogQuery,
  type Page,
} from './types/catalog-query.js';
import type { MovieItemPatch } from './types/movie-patch.js';
import type { MovieService } from './movie-service.js';
import { normalize } from './collection.js';
import { buildCatalogParams } from './catalog-query.js';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
  isAbortError,
} from './errors.js';
import {
  isMovieItem,
  isReview,
  parseList,
  parseOne,
  parsePageResponse,
} from './parse.js';

export type FetchFn = typeof fetch;
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export function buildUrl(
  baseUrl: string,
  path: string,
  params: Readonly<Record<string, string>> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}

export function buildSearchParams(query: string): Record<string, string> {
  const needle = normalize(query);
  if (needle === '') {
    return {};
  }
  const where = {
    or: [
      { title: { contains: needle } },
      { description: { contains: needle } },
    ],
  };
  return { _where: JSON.stringify(where) };
}

export function createRequestInit(
  method: HttpMethod,
  body: unknown,
  signal?: AbortSignal,
): RequestInit {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body === undefined) {
    return { method, headers, signal };
  }
  headers['Content-Type'] = 'application/json';
  return { method, headers, body: JSON.stringify(body), signal };
}

export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  init: RequestInit,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, init);
  } catch (error: unknown) {
    if (isAbortError(error)) {
      throw error;
    }
    throw new NetworkError({ cause: error });
  }

  if (!response.ok) {
    throw new HttpError(response.status, url.pathname);
  }

  return response.text();
}

function parseOrThrow<T>(parseFn: () => T): T {
  try {
    return parseFn();
  } catch (error: unknown) {
    throw new ParseError({ cause: error });
  }
}

export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): MovieService {
  async function getList<T>(
    path: string,
    params: Readonly<Record<string, string>>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
    const url = buildUrl(baseUrl, path, params);
    const text = await requestText(
      fetchFn,
      url,
      createRequestInit('GET', undefined, signal),
    );
    return parseOrThrow(() => parseList(text, isItem));
  }

  async function requestItem(
    url: URL,
    init: RequestInit,
    idForNotFound: string,
  ): Promise<MovieItem> {
    let text: string;
    try {
      text = await requestText(fetchFn, url, init);
    } catch (error: unknown) {
      if (error instanceof HttpError && error.status === 404) {
        throw new NotFoundError(idForNotFound);
      }
      throw error;
    }

    const item = parseOrThrow(() => parseOne(text, isMovieItem));
    if (item === null) {
      throw new ParseError();
    }
    return item;
  }

  return {
    getItems(signal?: AbortSignal): Promise<readonly MovieItem[]> {
      return getList('items', {}, isMovieItem, signal);
    },

    async getPage(
      query: CatalogQuery,
      signal?: AbortSignal,
    ): Promise<Page<MovieItem>> {
      const url = buildUrl(
        baseUrl,
        'items',
        buildCatalogParams(query, PER_PAGE),
      );
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('GET', undefined, signal),
      );
      const page = parseOrThrow(() => parsePageResponse(text, isMovieItem));
      if (page === null) {
        throw new ParseError();
      }
      return page;
    },

    getItem(id: string, signal?: AbortSignal): Promise<MovieItem> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      return requestItem(url, createRequestInit('GET', undefined, signal), id);
    },

    getItemsByCategory(
      category: Category,
      signal?: AbortSignal,
    ): Promise<readonly MovieItem[]> {
      return getList('items', { category }, isMovieItem, signal);
    },

    searchItems(
      query: string,
      signal?: AbortSignal,
    ): Promise<readonly MovieItem[]> {
      return getList('items', buildSearchParams(query), isMovieItem, signal);
    },

    getReviews(
      itemId: string,
      signal?: AbortSignal,
    ): Promise<readonly Review[]> {
      return getList('reviews', { itemId }, isReview, signal);
    },

    async createItem(
      item: NewMovieItem,
      signal?: AbortSignal,
    ): Promise<MovieItem> {
      const url = buildUrl(baseUrl, 'items');
      const text = await requestText(
        fetchFn,
        url,
        createRequestInit('POST', item, signal),
      );
      const created = parseOrThrow(() => parseOne(text, isMovieItem));
      if (created === null) {
        throw new ParseError();
      }
      return created;
    },

    updateItem(
      id: string,
      patch: MovieItemPatch,
      signal?: AbortSignal,
    ): Promise<MovieItem> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      return requestItem(url, createRequestInit('PATCH', patch, signal), id);
    },

    async deleteItem(id: string, signal?: AbortSignal): Promise<void> {
      const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
      try {
        await requestText(
          fetchFn,
          url,
          createRequestInit('DELETE', undefined, signal),
        );
      } catch (error: unknown) {
        if (error instanceof HttpError && error.status === 404) {
          throw new NotFoundError(id);
        }
        throw error;
      }
    },
  };
}
