import type { FeedbackData, MovieItem, NewMovieItem } from './types/movie.js';
import { CATEGORY_LABELS } from './filters.js';
import { isCategory } from './guards.js';
import { parseOptionalNumber, readText } from './form-values.js';

export type ParseResult =
  | { ok: true; item: MovieItem }
  | { ok: false; field: keyof NewMovieItem; message: string };

export type NewItemParseResult =
  | { ok: true; item: NewMovieItem }
  | { ok: false; field: keyof NewMovieItem; message: string };

export interface FormDataToItemOptions {
  id?: string;
  existingItem?: MovieItem | null;
}

export function normalizeWhitespace(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function formDataToNewItem(
  formData: FormData,
  existingItem: MovieItem | null = null,
): NewItemParseResult {
  const title = normalizeWhitespace(readText(formData, 'title'));
  const code = normalizeWhitespace(readText(formData, 'code'));
  const category = readText(formData, 'category');
  if (!isCategory(category)) {
    return {
      ok: false,
      field: 'category',
      message: 'Оберіть коректну категорію зі списку',
    };
  }

  const duration = parseOptionalNumber(readText(formData, 'duration'));
  if (duration === null) {
    return {
      ok: false,
      field: 'duration',
      message: 'Вкажіть коректну тривалість у хвилинах',
    };
  }

  const addedAt = readText(formData, 'addedAt');
  const description = normalizeWhitespace(readText(formData, 'description'));
  const watched = formData.has('watched');

  const posterFile = formData.get('poster');
  const poster =
    posterFile instanceof File && posterFile.name !== ''
      ? posterFile.name
      : (existingItem?.poster ?? 'interstellar.jpg');

  const parsedYear = addedAt.length >= 4 ? Number(addedAt.slice(0, 4)) : 2026;

  return {
    ok: true,
    item: {
      title,
      code,
      category,
      categoryLabel: CATEGORY_LABELS[category],
      year: existingItem?.year ?? parsedYear,
      releaseDate: existingItem?.releaseDate ?? addedAt,
      duration,
      addedAt,
      poster,
      posterAlt: existingItem?.posterAlt ?? `Постер «${title}»`,
      director: existingItem?.director ?? 'Не вказано',
      cast: existingItem?.cast ?? 'Не вказано',
      summary:
        description !== ''
          ? description
          : (existingItem?.summary ?? 'Опис відсутній.'),
      description,
      watched,
      available: existingItem?.available ?? true,
      editions: existingItem?.editions ?? [],
    },
  };
}

export function formDataToItem(
  formData: FormData,
  options: FormDataToItemOptions = {},
): ParseResult {
  const { id = crypto.randomUUID(), existingItem = null } = options;
  const result = formDataToNewItem(formData, existingItem);
  if (!result.ok) {
    return result;
  }

  const rawId = readText(formData, 'id').trim();
  return {
    ok: true,
    item: {
      id: rawId !== '' ? rawId : id,
      ...result.item,
    },
  };
}

export function formDataToFeedback(formData: FormData): FeedbackData {
  const authorName = normalizeWhitespace(readText(formData, 'authorName'));
  const phone = normalizeWhitespace(readText(formData, 'phone'));
  const comment = normalizeWhitespace(readText(formData, 'comment'));

  return {
    authorName: authorName !== '' ? authorName : null,
    email: normalizeWhitespace(readText(formData, 'email')),
    phone: phone !== '' ? phone : null,
    rating: parseOptionalNumber(readText(formData, 'rating')),
    recommend: parseOptionalNumber(readText(formData, 'recommend')),
    comment: comment !== '' ? comment : null,
    agree: formData.has('agree'),
  };
}

export function fillForm(form: HTMLFormElement, item: MovieItem): void {
  for (const [key, value] of Object.entries(item)) {
    const control = form.elements.namedItem(key);
    if (control === null) {
      continue;
    }

    if (control instanceof RadioNodeList) {
      control.value = String(value ?? '');
    } else if (control instanceof HTMLInputElement) {
      if (control.type === 'checkbox') {
        control.checked = Boolean(value);
      } else if (control.type !== 'file') {
        control.value = String(value ?? '');
      }
    } else if (
      control instanceof HTMLSelectElement ||
      control instanceof HTMLTextAreaElement
    ) {
      control.value = String(value ?? '');
    }
  }
}
