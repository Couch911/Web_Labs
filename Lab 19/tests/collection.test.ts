import { describe, expect, it } from 'vitest';
import {
  applyFilters,
  calculateStats,
  countByCategory,
  filterByCategory,
  filterByQuery,
  filterByWatched,
  findById,
  lookupItem,
  normalize,
} from '../src/collection.js';
import { catalogItems } from '../src/data.js';
import { paginate } from '../src/paginate.js';
import {
  buildDetailsUrl,
  formatDate,
  formatDuration,
  formatPrice,
  pluralize,
} from '../src/format.js';
import { diffItem, isEmptyPatch } from '../src/item-diff.js';
import {
  buildCatalogParams,
  readCatalogQuery,
  writeCatalogQuery,
} from '../src/catalog-query.js';
import { DEFAULT_QUERY } from '../src/types/catalog-query.js';

describe('collection', () => {
  it('нормалізує пробіли та регістр рядка', () => {
    expect(normalize('  ІНТЕРСТЕЛЛАР  ')).toBe('інтерстеллар');
  });

  it('фільтрує позиції за пошуковим запитом без урахування регістру', () => {
    const found = filterByQuery(catalogItems, 'матриця');
    expect(found.length).toBeGreaterThan(0);
    expect(found.some((item) => item.id === 'fm-002')).toBe(true);
  });

  it('фільтрує позиції за категорією та повертає всі для all', () => {
    const all = filterByCategory(catalogItems, 'all');
    expect(all).toHaveLength(catalogItems.length);
    const scifi = filterByCategory(catalogItems, 'scifi');
    expect(scifi.every((item) => item.category === 'scifi')).toBe(true);
  });

  it('фільтрує лише переглянуті позиції', () => {
    const watched = filterByWatched(catalogItems, true);
    expect(watched.every((item) => item.watched)).toBe(true);
    expect(filterByWatched(catalogItems, false)).toHaveLength(
      catalogItems.length,
    );
  });

  it('застосовує фільтри та сортування за тривалістю', () => {
    const sorted = applyFilters(catalogItems, {
      search: '',
      category: 'all',
      watched: false,
      sort: 'duration-asc',
    });
    const first = sorted[0];
    const last = sorted.at(-1);
    expect(first).toBeDefined();
    expect(last).toBeDefined();
    if (first !== undefined && last !== undefined) {
      expect(first.duration).toBeLessThanOrEqual(last.duration);
    }
  });

  it('обчислює статистику каталогу для непорожнього списку', () => {
    const stats = calculateStats(catalogItems);
    expect(stats.count).toBe(catalogItems.length);
    expect(stats.averageDuration).not.toBeNull();
    expect(stats.minDuration).not.toBeNull();
    expect(stats.maxDuration).not.toBeNull();
  });

  it('повертає null для середньої, мінімальної й максимальної тривалості порожнього списку', () => {
    expect(calculateStats([])).toEqual({
      count: 0,
      averageDuration: null,
      minDuration: null,
      maxDuration: null,
      availableCount: 0,
    });
  });

  it('рахує кількість позицій за категоріями', () => {
    const counts = countByCategory(catalogItems);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    expect(total).toBe(catalogItems.length);
  });

  it('знаходить позицію через findById і lookupItem', () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first !== undefined) {
      expect(findById(catalogItems, first.id)?.id).toBe(first.id);
      expect(lookupItem(catalogItems, first.id)).toEqual({
        status: 'found',
        item: first,
      });
    }
    expect(lookupItem(catalogItems, 'missing')).toEqual({
      status: 'not-found',
      id: 'missing',
    });
  });
});

describe('paginate', () => {
  it('ділить масив на сторінки та обмежує номер сторінки', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    expect(paginate(items, 1, 2)).toEqual({
      data: ['a', 'b'],
      page: 1,
      pages: 3,
      total: 5,
    });
    expect(paginate(items, 99, 2).page).toBe(3);
    expect(paginate(items, -5, 2).page).toBe(1);
    expect(paginate([], 1, 6)).toEqual({
      data: [],
      page: 1,
      pages: 1,
      total: 0,
    });
  });
});

describe('format', () => {
  const forms = {
    one: 'позиція',
    few: 'позиції',
    many: 'позицій',
    other: 'позиції',
  };

  it.each([
    [1, 'позиція'],
    [2, 'позиції'],
    [5, 'позицій'],
    [21, 'позиція'],
    [0, 'позицій'],
  ])('відмінює слово для числа %i -> %s', (count, expected) => {
    expect(pluralize(count, forms)).toBe(expected);
  });

  it('форматує ціну, тривалість, дату й адресу деталей', () => {
    expect(formatPrice(250)).toContain('250');
    expect(formatDuration(148)).toBe('148 хв');
    expect(formatDate('2026-10-01')).toContain('2026');
    expect(buildDetailsUrl('fm-001', 'https://example.com/index.html')).toBe(
      'https://example.com/details.html?id=fm-001',
    );
  });
});

describe('item-diff і catalog-query', () => {
  it('повертає лише змінені поля у diffItem', () => {
    const original = catalogItems[0];
    expect(original).toBeDefined();
    if (original === undefined) {
      return;
    }
    const { id, ...asNew } = original;
    expect(id).toBe(original.id);
    expect(isEmptyPatch(diffItem(original, asNew))).toBe(true);

    const patch = diffItem(original, { ...asNew, title: 'Нова назва' });
    expect(patch).toEqual({ title: 'Нова назва' });
    expect(isEmptyPatch(patch)).toBe(false);
  });

  it('читає, записує й будує серверні параметри запиту каталогу', () => {
    const parsed = readCatalogQuery(
      new URLSearchParams('q=дюна&category=scifi&sort=duration-desc&page=2'),
    );
    expect(parsed).toEqual({
      query: 'дюна',
      category: 'scifi',
      sort: 'duration-desc',
      page: 2,
    });
    expect(writeCatalogQuery(DEFAULT_QUERY)).toBe('');
    expect(writeCatalogQuery(parsed)).toContain('category=scifi');

    const apiParams = buildCatalogParams(parsed, 6);
    expect(apiParams._sort).toBe('-duration');
    expect(apiParams._page).toBe('2');
    expect(apiParams._where).toContain('scifi');
  });

  it('повертає значення за замовчуванням для некоректних параметрів URL', () => {
    expect(
      readCatalogQuery(
        new URLSearchParams('category=unknown&sort=bad&page=-3'),
      ),
    ).toEqual(DEFAULT_QUERY);
  });
});
