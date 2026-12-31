import { PER_PAGE } from './types/catalog-query.js';
import { normalize } from './collection.js';
import { buildCatalogParams } from './catalog-query.js';
import { HttpError, NetworkError, NotFoundError, ParseError, isAbortError } from './errors.js';
import { isMovieItem, isReview, parseList, parseOne, parsePageResponse } from './parse.js';
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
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
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    if (body === undefined) {
        return { method, headers, signal };
    }
    headers['Content-Type'] = 'application/json';
    return { method, headers, body: JSON.stringify(body), signal };
}
export async function requestText(fetchFn, url, init) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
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
function parseOrThrow(parseFn) {
    try {
        return parseFn();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function requestItem(url, init, idForNotFound) {
        let text;
        try {
            text = await requestText(fetchFn, url, init);
        }
        catch (error) {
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
        getItems(signal) {
            return getList('items', {}, isMovieItem, signal);
        },
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'items', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => parsePageResponse(text, isMovieItem));
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        getItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            return requestItem(url, createRequestInit('GET', undefined, signal), id);
        },
        getItemsByCategory(category, signal) {
            return getList('items', { category }, isMovieItem, signal);
        },
        searchItems(query, signal) {
            return getList('items', buildSearchParams(query), isMovieItem, signal);
        },
        getReviews(itemId, signal) {
            return getList('reviews', { itemId }, isReview, signal);
        },
        async createItem(item, signal) {
            const url = buildUrl(baseUrl, 'items');
            const text = await requestText(fetchFn, url, createRequestInit('POST', item, signal));
            const created = parseOrThrow(() => parseOne(text, isMovieItem));
            if (created === null) {
                throw new ParseError();
            }
            return created;
        },
        updateItem(id, patch, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            return requestItem(url, createRequestInit('PATCH', patch, signal), id);
        },
        async deleteItem(id, signal) {
            const url = buildUrl(baseUrl, `items/${encodeURIComponent(id)}`);
            try {
                await requestText(fetchFn, url, createRequestInit('DELETE', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
        },
    };
}
//# sourceMappingURL=http-service.js.map