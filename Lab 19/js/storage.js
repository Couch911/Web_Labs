export const FAVORITES_KEY = 'movie-catalog:favorites:v1';
export const THEME_KEY = 'movie-catalog:theme:v1';
export const SEASONS_KEY = 'movie-catalog:seasons:v1';
export const THEMES = ['system', 'light', 'dark'];
export function isTheme(value) {
    return typeof value === 'string' && THEMES.some((theme) => theme === value);
}
function isStringArray(value) {
    return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function isPlainRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function parseFavorites(text) {
    if (text === null) {
        return new Set();
    }
    try {
        const data = JSON.parse(text);
        return isStringArray(data) ? new Set(data) : new Set();
    }
    catch {
        return new Set();
    }
}
export function serializeFavorites(ids) {
    return JSON.stringify([...ids].toSorted());
}
export function toggleFavoriteId(ids, id) {
    const next = new Set(ids);
    if (next.has(id)) {
        next.delete(id);
    }
    else {
        next.add(id);
    }
    return next;
}
export function parseTheme(text) {
    return isTheme(text) ? text : 'system';
}
export function parseWatchedSeasons(text) {
    if (text === null) {
        return {};
    }
    try {
        const data = JSON.parse(text);
        if (!isPlainRecord(data)) {
            return {};
        }
        const result = {};
        for (const [id, value] of Object.entries(data)) {
            if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
                result[id] = value;
            }
        }
        return result;
    }
    catch {
        return {};
    }
}
export function serializeWatchedSeasons(seasons) {
    return JSON.stringify(seasons);
}
export function readItem(storage, key) {
    try {
        return storage.getItem(key);
    }
    catch {
        return null;
    }
}
export function writeItem(storage, key, value) {
    try {
        storage.setItem(key, value);
        return true;
    }
    catch {
        return false;
    }
}
export function loadFavorites(storage) {
    return parseFavorites(readItem(storage, FAVORITES_KEY));
}
export function saveFavorites(storage, ids) {
    return writeItem(storage, FAVORITES_KEY, serializeFavorites(ids));
}
export function loadTheme(storage) {
    return parseTheme(readItem(storage, THEME_KEY));
}
export function saveTheme(storage, theme) {
    return writeItem(storage, THEME_KEY, theme);
}
export function loadWatchedSeasons(storage) {
    return parseWatchedSeasons(readItem(storage, SEASONS_KEY));
}
export function saveWatchedSeasons(storage, seasons) {
    return writeItem(storage, SEASONS_KEY, serializeWatchedSeasons(seasons));
}
//# sourceMappingURL=storage.js.map