import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { ADMIN_RULES } from './validators.js';
import { isFormField } from './form-fields.js';
import { formDataToNewItem } from './form-data.js';
import { attachFormValidation, clearAllErrors, renderErrorSummary, showFieldError, validateForm, } from './form-validation.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';
import { fillItemForm, setPending } from './form-state.js';
import { diffItem, isEmptyPatch } from './item-diff.js';
import { initThemeSwitcher } from './theme.js';
initThemeSwitcher(window.localStorage);
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const form = requireElement('#edit-form', HTMLFormElement);
const notFoundEl = requireElement('.edit-not-found', HTMLElement);
const summaryEl = requireElement('.form__summary', HTMLElement);
const statusEl = requireElement('.form__status', HTMLElement);
const requestErrorBox = requireElement('.form__request-error', HTMLElement);
const requestErrorMessage = requireElement('.form__request-error .catalog-error__message', HTMLParagraphElement);
const deleteBtn = requireElement('[data-action="open-delete"]', HTMLButtonElement);
const deleteDialog = requireElement('#delete-dialog', HTMLDialogElement);
const service = createService(readDataSource(new URL(window.location.href)), window.location.search);
const itemId = readItemId(window.location.search);
let currentItem = null;
let allItems = [];
function getContext() {
    const codeEl = form.elements.namedItem('code');
    return {
        items: allItems,
        currentId: currentItem?.id ?? null,
        today: new Date().toISOString().slice(0, 10),
        values: {
            code: codeEl instanceof HTMLInputElement ? codeEl.value : '',
        },
    };
}
function showNotFoundState() {
    notFoundEl.hidden = false;
    form.hidden = true;
    summaryEl.hidden = true;
    statusEl.hidden = true;
    requestErrorBox.hidden = true;
}
async function initEditPage(id) {
    form.hidden = true;
    notFoundEl.hidden = true;
    statusEl.textContent = 'Завантаження…';
    statusEl.hidden = false;
    try {
        const [loadedItem, itemsList] = await Promise.all([
            retry(() => service.getItem(id, AbortSignal.timeout(REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500 }),
            retry(() => service.getItems(AbortSignal.timeout(REQUEST_TIMEOUT_MS)), { attempts: 3, baseDelayMs: 500 }),
        ]);
        currentItem = loadedItem;
        allItems = itemsList;
        statusEl.hidden = true;
        form.hidden = false;
        fillItemForm(form, loadedItem);
        attachFormValidation(form, {
            rules: ADMIN_RULES,
            getContext,
            dependentFields: { code: 'duration' },
        });
    }
    catch (error) {
        console.error(error);
        statusEl.hidden = true;
        if (error instanceof NotFoundError) {
            showNotFoundState();
        }
        else {
            requestErrorMessage.textContent = describeError(error).message;
            requestErrorBox.hidden = false;
        }
    }
}
async function submitUpdate() {
    if (currentItem === null) {
        return;
    }
    requestErrorBox.hidden = true;
    const { isValid, errors } = validateForm(form, ADMIN_RULES, getContext());
    renderErrorSummary(summaryEl, errors);
    if (!isValid) {
        return;
    }
    const parsed = formDataToNewItem(new FormData(form), currentItem);
    if (!parsed.ok) {
        const fieldEl = form.elements.namedItem(parsed.field);
        if (fieldEl instanceof Element && isFormField(fieldEl)) {
            showFieldError(fieldEl, parsed.message);
        }
        return;
    }
    const patch = diffItem(currentItem, parsed.item);
    if (isEmptyPatch(patch)) {
        statusEl.textContent = 'Змін немає';
        statusEl.hidden = false;
        return;
    }
    setPending(form, statusEl, true, 'Збереження…');
    try {
        const updated = await service.updateItem(currentItem.id, patch, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
        currentItem = updated;
        fillItemForm(form, updated);
        statusEl.textContent = 'Зміни збережено';
        statusEl.hidden = false;
    }
    catch (error) {
        console.error(error);
        if (error instanceof NotFoundError) {
            showNotFoundState();
        }
        else {
            requestErrorMessage.textContent = describeError(error).message;
            requestErrorBox.hidden = false;
        }
    }
    finally {
        if (!form.hidden) {
            setPending(form, statusEl, false, statusEl.textContent === 'Збереження…' ? '' : statusEl.textContent);
        }
    }
}
async function removeItem() {
    if (currentItem === null) {
        return;
    }
    requestErrorBox.hidden = true;
    setPending(form, statusEl, true, 'Видалення…');
    try {
        await service.deleteItem(currentItem.id, AbortSignal.timeout(REQUEST_TIMEOUT_MS));
        const targetUrl = new URL('index.html', window.location.href);
        targetUrl.searchParams.set('notice', 'deleted');
        window.location.assign(targetUrl.href);
    }
    catch (error) {
        console.error(error);
        if (error instanceof NotFoundError) {
            showNotFoundState();
        }
        else {
            requestErrorMessage.textContent = describeError(error).message;
            requestErrorBox.hidden = false;
        }
    }
    finally {
        if (!form.hidden) {
            setPending(form, statusEl, false);
        }
    }
}
form.addEventListener('submit', (event) => {
    event.preventDefault();
    void submitUpdate();
});
form.addEventListener('reset', (event) => {
    event.preventDefault();
    if (currentItem !== null) {
        fillItemForm(form, currentItem);
    }
    clearAllErrors(form, summaryEl);
    requestErrorBox.hidden = true;
    statusEl.hidden = true;
});
deleteBtn.addEventListener('click', () => {
    deleteDialog.showModal();
});
deleteDialog.addEventListener('close', () => {
    if (deleteDialog.returnValue === 'confirm') {
        void removeItem();
    }
});
if (itemId === null || itemId.trim() === '') {
    showNotFoundState();
}
else {
    void initEditPage(itemId);
}
//# sourceMappingURL=admin-edit-page.js.map