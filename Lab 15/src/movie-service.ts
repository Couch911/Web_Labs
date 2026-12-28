import type { Category, MovieItem, NewMovieItem } from './types/movie.js';
import type { Review } from './types/review.js';
import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { MovieItemPatch } from './types/movie-patch.js';

export interface MovieService {
  getItems(signal?: AbortSignal): Promise<readonly MovieItem[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<MovieItem>>;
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
  createItem(item: NewMovieItem, signal?: AbortSignal): Promise<MovieItem>;
  updateItem(
    id: string,
    patch: MovieItemPatch,
    signal?: AbortSignal,
  ): Promise<MovieItem>;
  deleteItem(id: string, signal?: AbortSignal): Promise<void>;
}
