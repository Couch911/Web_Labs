import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { ADMIN_RULES } from './validators.js';
import { formDataToItem } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, validateForm, } from './form-validation.js';
const form = requireElement('#item-form');
const summaryEl = requireElement('.form__summary');
const previewSection = requireElement('.form-preview');
const previewCards = requireElement('.form-preview__cards');
const previewJson = requireElement('.form-preview__json');
const cardTemplate = requireElement('#card-template');
function getContext() {
    return {
        items: catalogItems,
        currentId: null,
        today: new Date().toISOString().slice(0, 10),
        values: {
            code: form.elements.code.value,
        },
    };
}
attachFormValidation(form, {
    rules: ADMIN_RULES,
    getContext,
    dependentFields: { code: 'duration' },
});
form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { isValid, errors } = validateForm(form, ADMIN_RULES, getContext());
    renderErrorSummary(summaryEl, errors);
    if (!isValid) {
        previewSection.hidden = true;
        return;
    }
    const item = formDataToItem(new FormData(form));
    previewCards.replaceChildren(createCard(item, cardTemplate));
    previewJson.textContent = JSON.stringify(item, null, 2);
    previewSection.hidden = false;
});
form.addEventListener('reset', () => {
    clearAllErrors(form, summaryEl);
    previewCards.replaceChildren();
    previewJson.textContent = '';
    previewSection.hidden = true;
});
//# sourceMappingURL=admin-page.js.map