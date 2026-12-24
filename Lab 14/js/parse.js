import { isCategory } from './guards.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function isEdition(value) {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.format === 'string'
        && typeof value.resolution === 'string'
        && typeof value.subtitles === 'string'
        && typeof value.price === 'number'
        && Number.isFinite(value.price);
}
export function isMovieItem(value) {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.id === 'string'
        && typeof value.title === 'string'
        && typeof value.code === 'string'
        && typeof value.category === 'string'
        && isCategory(value.category)
        && typeof value.categoryLabel === 'string'
        && typeof value.year === 'number'
        && Number.isFinite(value.year)
        && typeof value.releaseDate === 'string'
        && typeof value.duration === 'number'
        && Number.isFinite(value.duration)
        && typeof value.addedAt === 'string'
        && typeof value.poster === 'string'
        && typeof value.posterAlt === 'string'
        && typeof value.director === 'string'
        && typeof value.cast === 'string'
        && typeof value.summary === 'string'
        && typeof value.description === 'string'
        && typeof value.watched === 'boolean'
        && typeof value.available === 'boolean'
        && Array.isArray(value.editions)
        && value.editions.every(isEdition);
}
export function isReview(value) {
    if (!isRecord(value)) {
        return false;
    }
    return typeof value.id === 'string'
        && typeof value.itemId === 'string'
        && typeof value.author === 'string'
        && typeof value.rating === 'number'
        && Number.isFinite(value.rating)
        && typeof value.comment === 'string'
        && typeof value.createdAt === 'string';
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
//# sourceMappingURL=parse.js.map