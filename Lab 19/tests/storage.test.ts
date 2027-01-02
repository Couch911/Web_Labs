import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FAVORITES_KEY,
  SEASONS_KEY,
  THEME_KEY,
  loadFavorites,
  loadTheme,
  loadWatchedSeasons,
  parseFavorites,
  parseTheme,
  parseWatchedSeasons,
  saveFavorites,
  saveTheme,
  saveWatchedSeasons,
  serializeFavorites,
  toggleFavoriteId,
} from '../src/storage.js';

describe('storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    ['null', null],
    ['некоректний JSON', '{broken'],
    ['не масив', '{"a":1}'],
    ['масив не рядків', '[1, 2, true]'],
  ])('parseFavorites повертає порожню множину: %s', (_label, text) => {
    expect(parseFavorites(text).size).toBe(0);
  });

  it('серіалізує вибране у відсортований JSON і перемикає ідентифікатор', () => {
    const start = new Set(['fm-002', 'fm-001']);
    expect(serializeFavorites(start)).toBe('["fm-001","fm-002"]');

    const added = toggleFavoriteId(start, 'fm-003');
    expect(added.has('fm-003')).toBe(true);
    expect(start.has('fm-003')).toBe(false);

    const removed = toggleFavoriteId(added, 'fm-001');
    expect(removed.has('fm-001')).toBe(false);
  });

  it.each([
    ['light', 'light'],
    ['dark', 'dark'],
    ['system', 'system'],
    ['невідоме значення', 'system'],
    [null, 'system'],
  ])('parseTheme(%s) -> %s', (input, expected) => {
    expect(parseTheme(input)).toBe(expected);
  });

  it.each([
    ['null', null, {}],
    ['некоректний JSON', '{bad', {}],
    ['масив замість об’єкта', '[1,2]', {}],
    [
      'відкидає нецілі, від’ємні й рядкові значення',
      '{"sr-001":3,"sr-002":0,"sr-003":-1,"sr-004":1.5,"sr-005":"2"}',
      { 'sr-001': 3 },
    ],
  ])('parseWatchedSeasons: %s', (_label, text, expected) => {
    expect(parseWatchedSeasons(text)).toEqual(expected);
  });

  it('зберігає та завантажує вибране, тему й переглянуті сезони', () => {
    expect(saveFavorites(window.localStorage, new Set(['fm-001']))).toBe(true);
    expect(window.localStorage.getItem(FAVORITES_KEY)).toBe('["fm-001"]');
    expect([...loadFavorites(window.localStorage)]).toEqual(['fm-001']);

    expect(saveTheme(window.localStorage, 'dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(loadTheme(window.localStorage)).toBe('dark');

    expect(saveWatchedSeasons(window.localStorage, { 'sr-001': 2 })).toBe(true);
    expect(window.localStorage.getItem(SEASONS_KEY)).toBe('{"sr-001":2}');
    expect(loadWatchedSeasons(window.localStorage)).toEqual({ 'sr-001': 2 });
  });

  it('повертає false при QuotaExceededError і не кидає виняток', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(saveFavorites(window.localStorage, new Set(['fm-001']))).toBe(false);
    expect(saveTheme(window.localStorage, 'light')).toBe(false);
  });

  it('повертає значення за замовчуванням, якщо getItem кидає виняток', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage disabled');
    });
    expect(loadFavorites(window.localStorage).size).toBe(0);
    expect(loadTheme(window.localStorage)).toBe('system');
    expect(loadWatchedSeasons(window.localStorage)).toEqual({});
  });
});
