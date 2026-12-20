import { normalize } from './collection.js';
import type { FeedbackData, NewMovieItem } from './types/movie.js';
import type { ValidationContext, Validator } from './types/validation.js';

export function validateTrimmedMinLength(min: number): Validator {
  return (value: string): string => {
    const trimmed = String(value ?? '').trim();
    if (trimmed.length < min) {
      return `Введіть щонайменше ${min} символів без урахування крайніх пробілів`;
    }
    return '';
  };
}

export function validateOptionalTrimmedMinLength(min: number): Validator {
  return (value: string): string => {
    const trimmed = String(value ?? '').trim();
    if (trimmed !== '' && trimmed.length < min) {
      return `Коментар має містити щонайменше ${min} символів без урахування пробілів`;
    }
    return '';
  };
}

export function validateTitleUnique(
  value: string,
  context: ValidationContext,
): string {
  const needle = normalize(value);
  if (needle === '') {
    return '';
  }

  const items = context.items ?? [];
  const duplicate = items.some(
    (item) => item.id !== context.currentId && normalize(item.title) === needle,
  );
  return duplicate ? 'Позиція з такою назвою вже є в каталозі' : '';
}

export function validateNotInFuture(
  value: string,
  context: ValidationContext,
): string {
  if (value !== '' && context.today && value > context.today) {
    return 'Дата додавання не може бути в майбутньому';
  }
  return '';
}

export function validateSeriesDuration(
  value: string,
  context: ValidationContext,
): string {
  const code = String(context.values?.code ?? '').trim();
  const duration = Number(value);
  if (code.startsWith('SR-') && Number.isFinite(duration) && duration < 60) {
    return 'Для серіалу (код SR-...) тривалість має бути щонайменше 60 хв';
  }
  return '';
}

export const ADMIN_RULES = {
  title: [validateTrimmedMinLength(2), validateTitleUnique],
  duration: [validateSeriesDuration],
  addedAt: [validateNotInFuture],
} satisfies Partial<Record<keyof NewMovieItem, readonly Validator[]>>;

export const FEEDBACK_RULES = {
  comment: [validateOptionalTrimmedMinLength(10)],
} satisfies Partial<Record<keyof FeedbackData, readonly Validator[]>>;
