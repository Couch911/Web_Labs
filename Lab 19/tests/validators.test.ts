import { describe, expect, it } from 'vitest';
import {
  validateNotInFuture,
  validateOptionalTrimmedMinLength,
  validateSeriesDuration,
  validateTitleUnique,
  validateTrimmedMinLength,
} from '../src/validators.js';
import { catalogItems } from '../src/data.js';
import {
  isEdition,
  isMovieItem,
  isReview,
  parseList,
  parseOne,
  parsePageResponse,
} from '../src/parse.js';
import { isCategory, isCategoryFilter, isSortKey } from '../src/guards.js';

describe('validators', () => {
  it('перевіряє мінімальну довжину без крайніх пробілів', () => {
    const rule = validateTrimmedMinLength(3);
    expect(rule('   аб  ', {})).not.toBe('');
    expect(rule('  абв  ', {})).toBe('');
  });

  it('перевіряє необов’язковий коментар мінімальної довжини', () => {
    const rule = validateOptionalTrimmedMinLength(10);
    expect(rule('   ', {})).toBe('');
    expect(rule('короткий', {})).not.toBe('');
    expect(rule('Достатньо довгий коментар', {})).toBe('');
  });

  it('перевіряє унікальність назви з урахуванням currentId', () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    expect(validateTitleUnique(first.title, { items: catalogItems })).not.toBe(
      '',
    );
    expect(
      validateTitleUnique(first.title, {
        items: catalogItems,
        currentId: first.id,
      }),
    ).toBe('');
    expect(
      validateTitleUnique('Унікальний фільм 2027', { items: catalogItems }),
    ).toBe('');
  });

  it('відхиляє дату додавання в майбутньому', () => {
    expect(validateNotInFuture('2027-02-01', { today: '2027-01-02' })).not.toBe(
      '',
    );
    expect(validateNotInFuture('2027-01-02', { today: '2027-01-02' })).toBe('');
  });

  it('вимагає тривалість не менше 60 хв для серіалів (код SR-...)', () => {
    expect(
      validateSeriesDuration('45', { values: { code: 'SR-101' } }),
    ).not.toBe('');
    expect(validateSeriesDuration('120', { values: { code: 'SR-101' } })).toBe(
      '',
    );
    expect(validateSeriesDuration('45', { values: { code: 'FM-101' } })).toBe(
      '',
    );
  });
});

describe('guards і parse', () => {
  it.each([
    ['scifi', true],
    ['action', true],
    ['unknown', false],
  ])('isCategory(%s) -> %s', (value, expected) => {
    expect(isCategory(value)).toBe(expected);
  });

  it('перевіряє фільтр категорій і ключ сортування', () => {
    expect(isCategoryFilter('all')).toBe(true);
    expect(isCategoryFilter('drama')).toBe(true);
    expect(isCategoryFilter('invalid')).toBe(false);
    expect(isSortKey('title-asc')).toBe(true);
    expect(isSortKey('bad-sort')).toBe(false);
  });

  it('розбирає коректний список і відкидає пошкоджені елементи', () => {
    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first === undefined) {
      return;
    }
    const json = JSON.stringify([first, { id: 'bad' }, 42]);
    expect(parseList(json, isMovieItem)).toHaveLength(1);
    expect(parseList('{"not":"array"}', isMovieItem)).toEqual([]);
  });

  it('перевіряє видання, відгук і сторінку відповіді', () => {
    expect(
      isEdition({
        format: '4K UHD',
        resolution: '3840x2160',
        subtitles: 'UK',
        price: 250,
      }),
    ).toBe(true);
    expect(isEdition({ format: '4K', price: Number.NaN })).toBe(false);

    const review = {
      id: 'r1',
      itemId: 'fm-001',
      author: 'Олена',
      rating: 5,
      comment: 'Чудовий фільм',
      createdAt: '2026-10-01',
    };
    expect(parseOne(JSON.stringify(review), isReview)).toEqual(review);
    expect(parseOne('{"bad":true}', isReview)).toBeNull();

    const first = catalogItems[0];
    expect(first).toBeDefined();
    if (first !== undefined) {
      const pageJson = JSON.stringify({
        first: 1,
        prev: null,
        data: [first],
        pages: 2,
        items: 10,
      });
      expect(parsePageResponse(pageJson, isMovieItem)).toEqual({
        data: [first],
        page: 1,
        pages: 2,
        total: 10,
      });
    }
  });
});
