import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { findItemById } from './details.js';
import { createCard } from './card.js';
import { ADMIN_RULES } from './validators.js';
import { fillForm, formDataToItem } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, validateForm, } from './form-validation.js';
const form = requireElement('#edit-form');
const notFoundEl = requireElement('.edit-not-found');
const summaryEl = requireElement('.form__summary');
const previewSection = requireElement('.form-preview');
const previewCards = requireElement('.form-preview__cards');
const previewJson = requireElement('.form-preview__json');
const cardTemplate = requireElement('#card-template');
const params = new URLSearchParams(window.location.search);
const item = findItemById(catalogItems, params.get('id'));
if (item === null) {
    notFoundEl.hidden = false;
    form.hidden = true;
    summaryEl.hidden = true;
    previewSection.hidden = true;
}
else {
    notFoundEl.hidden = true;
    form.hidden = false;
    fillForm(form, item);
    const getContext = () => ({
        items: catalogItems,
        currentId: item.id,
        today: new Date().toISOString().slice(0, 10),
        values: {
            code: form.elements.code.value,
        },
    });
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
        const updatedItem = formDataToItem(new FormData(form), {
            id: item.id,
            existingItem: item,
        });
        previewCards.replaceChildren(createCard(updatedItem, cardTemplate));
        previewJson.textContent = JSON.stringify(updatedItem, null, 2);
        previewSection.hidden = false;
    });
    form.addEventListener('reset', (event) => {
        event.preventDefault();
        fillForm(form, item);
        clearAllErrors(form, summaryEl);
        previewCards.replaceChildren();
        previewJson.textContent = '';
        previewSection.hidden = true;
    });
}
//# sourceMappingURL=admin-edit-page.js.map