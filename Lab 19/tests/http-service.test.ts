import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpService, type FetchFn } from '../src/http-service.js';
import { catalogItems } from '../src/data.js';
import {
  HttpError,
  NetworkError,
  NotFoundError,
  ParseError,
} from '../src/errors.js';
import { retry } from '../src/retry.js';
import { debounce } from '../src/debounce.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('createHttpService', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('отримує список позицій і окрему позицію', async () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }

    const fetchMock: FetchFn = (input) => {
      const url =
        input instanceof URL
          ? input.href
          : typeof input === 'string'
            ? input
            : input.url;
      if (url.endsWith(`/items/${first.id}`)) {
        return Promise.resolve(jsonResponse(first));
      }
      return Promise.resolve(jsonResponse([first]));
    };

    const service = createHttpService('http://localhost:3000', fetchMock);
    expect(await service.getItems()).toEqual([first]);
    expect(await service.getItem(first.id)).toEqual(first);
  });

  it('перетворює 404 на NotFoundError для getItem', async () => {
    const fetchMock: FetchFn = () =>
      Promise.resolve(new Response('Not found', { status: 404 }));
    const service = createHttpService('http://localhost:3000', fetchMock);
    await expect(service.getItem('missing')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it('перетворює помилку мережі на NetworkError', async () => {
    const fetchMock: FetchFn = () =>
      Promise.reject(new TypeError('Failed to fetch'));
    const service = createHttpService('http://localhost:3000', fetchMock);
    await expect(service.getItems()).rejects.toBeInstanceOf(NetworkError);
  });

  it('кидає ParseError при некоректному JSON у відповіді', async () => {
    const fetchMock: FetchFn = () =>
      Promise.resolve(new Response('{invalid', { status: 200 }));
    const service = createHttpService('http://localhost:3000', fetchMock);
    await expect(service.getItems()).rejects.toBeInstanceOf(ParseError);
  });

  it('підтримує getPage, createItem (POST), updateItem (PATCH) і deleteItem (DELETE)', async () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const calls: { method: string; body: string | null }[] = [];
    const fetchMock: FetchFn = (_input, init) => {
      const method = init?.method ?? 'GET';
      const body = typeof init?.body === 'string' ? init.body : null;
      calls.push({ method, body });

      if (method === 'GET') {
        return Promise.resolve(
          jsonResponse({
            first: 1,
            prev: null,
            data: [first],
            pages: 1,
            items: 1,
          }),
        );
      }
      if (method === 'POST') {
        return Promise.resolve(jsonResponse(first, 201));
      }
      if (method === 'PATCH') {
        return Promise.resolve(jsonResponse({ ...first, title: 'Оновлено' }));
      }
      return Promise.resolve(jsonResponse(first));
    };

    const service = createHttpService('http://localhost:3000', fetchMock);
    const page = await service.getPage(DEFAULT_QUERY);
    expect(page.data).toHaveLength(1);

    const { id, ...newItem } = first;
    expect(id).toBe(first.id);
    const created = await service.createItem(newItem);
    expect(created.id).toBe(first.id);

    const updated = await service.updateItem(first.id, { title: 'Оновлено' });
    expect(updated.title).toBe('Оновлено');

    await service.deleteItem(first.id);

    expect(calls.map((c) => c.method)).toEqual([
      'GET',
      'POST',
      'PATCH',
      'DELETE',
    ]);
    expect(calls[2]?.body).toBe('{"title":"Оновлено"}');
  });

  it('повторює запит після 503 за допомогою retry', async () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    let attempt = 0;
    const fetchMock: FetchFn = () => {
      attempt += 1;
      if (attempt === 1) {
        return Promise.resolve(new Response('Busy', { status: 503 }));
      }
      return Promise.resolve(jsonResponse([first]));
    };

    const service = createHttpService('http://localhost:3000', fetchMock);
    const result = await retry(() => service.getItems(), {
      attempts: 3,
      baseDelayMs: 1,
    });
    expect(result).toEqual([first]);
    expect(attempt).toBe(2);
  });

  it('не повторює запит після 400 (HttpError)', async () => {
    let attempt = 0;
    const fetchMock: FetchFn = () => {
      attempt += 1;
      return Promise.resolve(new Response('Bad request', { status: 400 }));
    };
    const service = createHttpService('http://localhost:3000', fetchMock);
    await expect(
      retry(() => service.getItems(), { attempts: 3, baseDelayMs: 1 }),
    ).rejects.toBeInstanceOf(HttpError);
    expect(attempt).toBe(1);
  });

  it('підтримує searchItems, getItemsByCategory та getReviews', async () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const review = {
      id: 'r1',
      itemId: first.id,
      author: 'Іван',
      rating: 5,
      comment: 'Гарно',
      createdAt: '2026-10-01',
    };

    const fetchMock: FetchFn = (input) => {
      const url =
        input instanceof URL
          ? input.href
          : typeof input === 'string'
            ? input
            : input.url;
      if (url.includes('/reviews')) {
        return Promise.resolve(jsonResponse([review]));
      }
      return Promise.resolve(jsonResponse([first]));
    };

    const service = createHttpService('http://localhost:3000', fetchMock);
    expect(await service.searchItems('інтер')).toEqual([first]);
    expect(await service.searchItems('   ')).toEqual([first]);
    expect(await service.getItemsByCategory('scifi')).toEqual([first]);
    expect(await service.getReviews(first.id)).toEqual([review]);
  });
});

describe('debounce', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('викликає колбек один раз після завершення паузи', () => {
    vi.useFakeTimers();
    const fn = vi.fn();
    const debounced = debounce(fn, 200);

    debounced('a');
    vi.advanceTimersByTime(100);
    debounced('b');
    vi.advanceTimersByTime(199);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });
});
