import { requireElement } from './dom.js';
import { FEEDBACK_RULES } from './validators.js';
import { formDataToFeedback } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, validateForm, } from './form-validation.js';
const form = requireElement('#review-form');
const summaryEl = requireElement('#review .form__summary');
const successEl = requireElement('#review .form__success');
attachFormValidation(form, {
    rules: FEEDBACK_RULES,
    getContext: () => ({}),
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { isValid, errors } = validateForm(form, FEEDBACK_RULES, {});
    renderErrorSummary(summaryEl, errors);
    if (!isValid) {
        successEl.hidden = true;
        successEl.textContent = '';
        return;
    }
    const feedback = formDataToFeedback(new FormData(form));
    successEl.textContent = `Дякуємо за відгук! Оцінка: ${feedback.rating} з 5, рекомендація: ${feedback.recommend} з 10.`;
    successEl.hidden = false;
    form.reset();
    clearAllErrors(form, summaryEl);
});
//# sourceMappingURL=feedback.js.map