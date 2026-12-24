export const CATEGORIES = [
  'action',
  'scifi',
  'drama',
  'adventure',
  'history',
  'thriller',
  'comedy',
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Edition {
  format: string;
  resolution: string;
  subtitles: string;
  price: number;
}

export interface MovieItem {
  readonly id: string;
  title: string;
  code: string;
  category: Category;
  categoryLabel: string;
  year: number;
  releaseDate: string;
  duration: number;
  addedAt: string;
  poster: string;
  posterAlt: string;
  director: string;
  cast: string;
  summary: string;
  description: string;
  watched: boolean;
  available: boolean;
  editions: readonly Edition[];
}

export type NewMovieItem = Omit<MovieItem, 'id'>;

export interface FeedbackData {
  authorName: string | null;
  email: string;
  phone: string | null;
  rating: number | null;
  recommend: number | null;
  comment: string | null;
  agree: boolean;
}
