import { PER_PAGE } from './types/catalog-query.js';
import { catalogItems } from './data.js';
import { reviewsData } from './reviews-data.js';
import { applyFilters, filterByCategory, filterByQuery } from './collection.js';
import { paginate } from './paginate.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isMovieItem, isReview, parseList, parseOne } from './parse.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
    generateId: () => crypto.randomUUID(),
};
function parseValidNumber(raw) {
    if (raw === null || raw.trim() === '') {
        return null;
    }
    const value = Number(raw);
    return Number.isFinite(value) ? value : null;
}
export function readMockOptions(search) {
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
        generateId: DEFAULT_MOCK_OPTIONS.generateId,
    };
}
function pickDelay(options) {
    const span = Math.max(0, options.maxDelayMs - options.minDelayMs);
    return options.minDelayMs + options.random() * span;
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
    const store = [...catalogItems];
    const nextId = options.generateId ?? (() => crypto.randomUUID());
    return {
        async getItems(signal) {
            const json = await respond(store, options, signal);
            return parseList(json, isMovieItem);
        },
        async getPage(query, signal) {
            const filtered = applyFilters(store, {
                search: query.query,
                category: query.category,
                sort: query.sort,
                watched: false,
            });
            const json = await respond(filtered, options, signal);
            const parsed = parseList(json, isMovieItem);
            return paginate(parsed, query.page, PER_PAGE);
        },
        async getItem(id, signal) {
            const found = store.find((entry) => entry.id === id) ?? null;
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
        async getItemsByCategory(category, signal) {
            const matched = filterByCategory(store, category);
            const json = await respond(matched, options, signal);
            return parseList(json, isMovieItem);
        },
        async searchItems(query, signal) {
            const matched = filterByQuery(store, query);
            const json = await respond(matched, options, signal);
            return parseList(json, isMovieItem);
        },
        async getReviews(itemId, signal) {
            const matched = reviewsData.filter((review) => review.itemId === itemId);
            const json = await respond(matched, options, signal);
            return parseList(json, isReview);
        },
        async createItem(item, signal) {
            const created = { id: nextId(), ...item };
            const json = await respond(created, options, signal);
            const parsed = parseOne(json, isMovieItem);
            if (parsed === null) {
                throw new ServiceError('Некоректний формат даних позиції');
            }
            store.push(parsed);
            return parsed;
        },
        async updateItem(id, patch, signal) {
            const index = store.findIndex((entry) => entry.id === id);
            if (index === -1) {
                await respond(null, options, signal);
                throw new NotFoundError(id);
            }
            const current = store[index];
            if (current === undefined) {
                throw new NotFoundError(id);
            }
            const updated = { ...current, ...patch, id: current.id };
            const json = await respond(updated, options, signal);
            const parsed = parseOne(json, isMovieItem);
            if (parsed === null) {
                throw new ServiceError('Некоректний формат даних позиції');
            }
            store[index] = parsed;
            return parsed;
        },
        async deleteItem(id, signal) {
            const index = store.findIndex((entry) => entry.id === id);
            if (index === -1) {
                await respond(null, options, signal);
                throw new NotFoundError(id);
            }
            await respond({ id }, options, signal);
            store.splice(index, 1);
        },
    };
}
//# sourceMappingURL=mock-service.js.map