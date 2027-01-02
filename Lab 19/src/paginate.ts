import type { Page } from './types/catalog-query.js';

export function paginate<T>(
  items: readonly T[],
  requestedPage: number,
  perPage: number,
): Page<T> {
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const safeRequested = Number.isFinite(requestedPage)
    ? Math.trunc(requestedPage)
    : 1;
  const page = Math.min(Math.max(1, safeRequested), pages);
  const start = (page - 1) * perPage;

  return {
    data: items.slice(start, start + perPage),
    page,
    pages,
    total,
  };
}
