import type { Category, MovieItem } from './types/movie.js';
import type { Review } from './types/review.js';

export interface MovieService {
  getItems(signal?: AbortSignal): Promise<readonly MovieItem[]>;
  getItem(id: string, signal?: AbortSignal): Promise<MovieItem>;
  getItemsByCategory(
    category: Category,
    signal?: AbortSignal,
  ): Promise<readonly MovieItem[]>;
  searchItems(
    query: string,
    signal?: AbortSignal,
  ): Promise<readonly MovieItem[]>;
  getReviews(itemId: string, signal?: AbortSignal): Promise<readonly Review[]>;
}
