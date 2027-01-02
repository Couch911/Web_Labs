import type { MovieItem } from './types/movie.js';
import { fillForm } from './form-data.js';

export function setPending(
  form: HTMLFormElement,
  statusEl: HTMLElement,
  pending: boolean,
  message = '',
): void {
  if (pending) {
    form.setAttribute('aria-busy', 'true');
  } else {
    form.removeAttribute('aria-busy');
  }

  for (const el of form.elements) {
    if (el instanceof HTMLButtonElement) {
      el.disabled = pending;
    }
  }

  statusEl.textContent = message;
  statusEl.hidden = message === '';
}

export function fillItemForm(form: HTMLFormElement, item: MovieItem): void {
  fillForm(form, item);
}
