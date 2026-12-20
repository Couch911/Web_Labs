import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { createCard } from './card.js';
import { ADMIN_RULES } from './validators.js';
import { isFormField } from './form-fields.js';
import { fillForm, formDataToItem } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, showFieldError, validateForm, } from './form-validation.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const form = requireElement('#edit-form', HTMLFormElement);
const notFoundEl = requireElement('.edit-not-found', HTMLElement);
const summaryEl = requireElement('.form__summary', HTMLElement);
const previewSection = requireElement('.form-preview', HTMLElement);
const previewCards = requireElement('.form-preview__cards', HTMLUListElement);
const previewJson = requireElement('.form-preview__json', HTMLPreElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const lookup = lookupItem(catalogItems, readItemId(window.location.search));
if (lookup.status === 'not-found') {
    notFoundEl.hidden = false;
    form.hidden = true;
    summaryEl.hidden = true;
    previewSection.hidden = true;
}
else {
    const item = lookup.item;
    notFoundEl.hidden = true;
    form.hidden = false;
    fillForm(form, item);
    const getContext = () => {
        const codeEl = form.elements.namedItem('code');
        return {
            items: catalogItems,
            currentId: item.id,
            today: new Date().toISOString().slice(0, 10),
            values: {
                code: codeEl instanceof HTMLInputElement ? codeEl.value : '',
            },
        };
    };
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
        const result = formDataToItem(new FormData(form), {
            id: item.id,
            existingItem: item,
        });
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