import type { MovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import type { MovieService } from './movie-service.js';

export interface DetailsData {
  item: MovieItem;
  reviews: readonly Review[] | null;
  related: readonly MovieItem[];
}

export async function loadDetails(
  service: MovieService,
  id: string,
  signal?: AbortSignal,
): Promise<DetailsData> {
  const [itemResult, reviewsResult] = await Promise.allSettled([
    service.getItem(id, signal),
    service.getReviews(id, signal),
  ]);

  if (itemResult.status === 'rejected') {
    throw itemResult.reason;
  }

  const item = itemResult.value;
  const sameCategory = await service.getItemsByCategory(item.category, signal);

  return {
    item,
    reviews: reviewsResult.status === 'fulfilled' ? reviewsResult.value : null,
    related: sameCategory.filter((other) => other.id !== item.id).slice(0, 3),
  };
}
