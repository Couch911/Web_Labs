const collator = new Intl.Collator('uk-UA');
export function normalize(text) {
    return String(text ?? '').trim().toLocaleLowerCase('uk-UA');
}
export function matchesQuery(item, normalizedQuery) {
    if (normalizedQuery === '') {
        return true;
    }
    return normalize(item.title).includes(normalizedQuery)
        || normalize(item.summary).includes(normalizedQuery)
        || normalize(item.description).includes(normalizedQuery);
}
export function filterByQuery(items, query) {
    const needle = normalize(query);
    if (needle === '') {
        return items;
    }
    return items.filter((item) => matchesQuery(item, needle));
}
export function filterByCategory(items, category) {
    if (!category || category === 'all') {
        return items;
    }
    return items.filter((item) => item.category === category);
}
export function filterByWatched(items, watchedOnly) {
    if (!watchedOnly) {
        return items;
    }
    return items.filter((item) => Boolean(item.watched));
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByDurationAsc(a, b) {
    return a.duration - b.duration;
}
export function compareByDurationDesc(a, b) {
    return b.duration - a.duration;
}
export function compareByDateDesc(a, b) {
    return b.releaseDate.localeCompare(a.releaseDate);
}
const COMPARATORS = {
    'title-asc': compareByTitle,
    'duration-asc': compareByDurationAsc,
    'duration-desc': compareByDurationDesc,
    'date-desc': compareByDateDesc,
};
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
export function applyFilters(items, state) {
    const byQuery = filterByQuery(items, state.search);
    const byCategory = filterByCategory(byQuery, state.category);
    const byWatched = filterByWatched(byCategory, state.watched);
    return byWatched.toSorted(getComparator(state.sort));
}
export function calculateStats(items) {
    const initial = {
        count: 0,
        totalDuration: 0,
        minDuration: Infinity,
        maxDuration: -Infinity,
        availableCount: 0,
    };
    const acc = items.reduce((result, item) => ({
        count: result.count + 1,
        totalDuration: result.totalDuration + item.duration,
        minDuration: Math.min(result.minDuration, item.duration),
        maxDuration: Math.max(result.maxDuration, item.duration),
        availableCount: result.availableCount + (item.available ? 1 : 0),
    }), initial);
    return {
        count: acc.count,
        averageDuration: acc.count === 0 ? null : acc.totalDuration / acc.count,
        minDuration: acc.count === 0 ? null : acc.minDuration,
        maxDuration: acc.count === 0 ? null : acc.maxDuration,
        availableCount: acc.availableCount,
    };
}
export function countByCategory(items) {
    return items.reduce((counts, item) => {
        counts[item.category] = (counts[item.category] ?? 0) + 1;
        return counts;
    }, {});
}
//# sourceMappingURL=collection.js.map