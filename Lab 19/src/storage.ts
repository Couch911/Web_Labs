export const FAVORITES_KEY = 'movie-catalog:favorites:v1';
export const THEME_KEY = 'movie-catalog:theme:v1';
export const SEASONS_KEY = 'movie-catalog:seasons:v1';

export const THEMES = ['system', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && THEMES.some((theme) => theme === value);
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseFavorites(text: string | null): ReadonlySet<string> {
  if (text === null) {
    return new Set();
  }
  try {
    const data: unknown = JSON.parse(text);
    return isStringArray(data) ? new Set(data) : new Set();
  } catch {
    return new Set();
  }
}

export function serializeFavorites(ids: ReadonlySet<string>): string {
  return JSON.stringify([...ids].toSorted());
}

export function toggleFavoriteId(
  ids: ReadonlySet<string>,
  id: string,
): ReadonlySet<string> {
  const next = new Set(ids);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return next;
}

export function parseTheme(text: string | null): Theme {
  return isTheme(text) ? text : 'system';
}

export function parseWatchedSeasons(
  text: string | null,
): Readonly<Record<string, number>> {
  if (text === null) {
    return {};
  }
  try {
    const data: unknown = JSON.parse(text);
    if (!isPlainRecord(data)) {
      return {};
    }
    const result: Record<string, number> = {};
    for (const [id, value] of Object.entries(data)) {
      if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
        result[id] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function serializeWatchedSeasons(
  seasons: Readonly<Record<string, number>>,
): string {
  return JSON.stringify(seasons);
}

export function readItem(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

export function writeItem(
  storage: Storage,
  key: string,
  value: string,
): boolean {
  try {
    storage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadFavorites(storage: Storage): ReadonlySet<string> {
  return parseFavorites(readItem(storage, FAVORITES_KEY));
}

export function saveFavorites(
  storage: Storage,
  ids: ReadonlySet<string>,
): boolean {
  return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}

export function loadTheme(storage: Storage): Theme {
  return parseTheme(readItem(storage, THEME_KEY));
}

export function saveTheme(storage: Storage, theme: Theme): boolean {
  return writeItem(storage, THEME_KEY, theme);
}

export function loadWatchedSeasons(
  storage: Storage,
): Readonly<Record<string, number>> {
  return parseWatchedSeasons(readItem(storage, SEASONS_KEY));
}

export function saveWatchedSeasons(
  storage: Storage,
  seasons: Readonly<Record<string, number>>,
): boolean {
  return writeItem(storage, SEASONS_KEY, serializeWatchedSeasons(seasons));
}
