import type { MovieItem } from './movie.js';

export interface ValidationContext {
  items?: readonly MovieItem[];
  currentId?: string | null;
  today?: string;
  values?: {
    code?: string;
  };
}

export type Validator = (value: string, context: ValidationContext) => string;
