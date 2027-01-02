import { requireElement } from './dom.js';
import { FEEDBACK_RULES } from './validators.js';
import { formDataToFeedback } from './form-data.js';
import {
  attachFormValidation,
  clearAllErrors,
  renderErrorSummary,
  validateForm,
} from './form-validation.js';

const form = requireElement('#review-form', HTMLFormElement);
const summaryEl = requireElement('#review .form__summary', HTMLElement);
const successEl = requireElement(
  '#review .form__success',
  HTMLParagraphElement,
);

attachFormValidation(form, {
  rules: FEEDBACK_RULES,
  getContext: () => ({}),
});

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();

  const { isValid, errors } = validateForm(form, FEEDBACK_RULES, {});
  renderErrorSummary(summaryEl, errors);

  if (!isValid) {
    successEl.hidden = true;
    successEl.textContent = '';
    return;
  }

  const feedback = formDataToFeedback(new FormData(form));
  const ratingText = feedback.rating === null ? '—' : String(feedback.rating);
  const recommendText =
    feedback.recommend === null ? '—' : String(feedback.recommend);
  successEl.textContent = `Дякуємо за відгук! Оцінка: ${ratingText} з 5, рекомендація: ${recommendText} з 10.`;
  successEl.hidden = false;

  form.reset();
  clearAllErrors(form, summaryEl);
});
