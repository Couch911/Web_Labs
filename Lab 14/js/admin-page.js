import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { createCard } from './card.js';
import { ADMIN_RULES } from './validators.js';
import { isFormField } from './form-fields.js';
import { formDataToItem } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, showFieldError, validateForm, } from './form-validation.js';
const form = requireElement('#item-form', HTMLFormElement);
const summaryEl = requireElement('.form__summary', HTMLElement);
const previewSection = requireElement('.form-preview', HTMLElement);
const previewCards = requireElement('.form-preview__cards', HTMLUListElement);
const previewJson = requireElement('.form-preview__json', HTMLPreElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
function getContext() {
    const codeEl = form.elements.namedItem('code');
    return {
        items: catalogItems,
        currentId: null,
        today: new Date().toISOString().slice(0, 10),
        values: {
            code: codeEl instanceof HTMLInputElement ? codeEl.value : '',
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
    const result = formDataToItem(new FormData(form));
    if (!result.ok) {
        const fieldEl = form.elements.namedItem(result.field);
        if (fieldEl instanceof Element && isFormField(fieldEl)) {
            showFieldError(fieldEl, result.message);
        }
        previewSection.hidden = true;
        return;
    }
    previewCards.replaceChildren(createCard(result.item, cardTemplate));
    previewJson.textContent = JSON.stringify(result.item, null, 2);
    previewSection.hidden = false;
});
form.addEventListener('reset', () => {
    clearAllErrors(form, summaryEl);
    previewCards.replaceChildren();
    previewJson.textContent = '';
    previewSection.hidden = true;
});
//# sourceMappingURL=admin-page.js.map