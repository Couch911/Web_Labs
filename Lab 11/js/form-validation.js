import { getNativeMessage } from './messages.js';
function getErrorContainer(field) {
    const group = field.closest('.form__group');
    if (group !== null) {
        return group.querySelector('.form__error');
    }
    const fieldset = field.closest('.form__fieldset');
    if (fieldset !== null) {
        return fieldset.querySelector('.form__error');
    }
    return null;
}
function getFieldLabel(field, form) {
    if (field.type === 'radio') {
        const legend = field.closest('.form__fieldset')?.querySelector('.form__legend');
        if (legend !== null) {
            return legend.textContent.trim();
        }
    }
    if (field.id) {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label !== null) {
            return label.textContent.trim();
        }
    }
    return field.name;
}
function getTargetId(field) {
    if (field.type === 'radio') {
        const fieldset = field.closest('.form__fieldset');
        if (fieldset?.id) {
            return fieldset.id;
        }
    }
    return field.id || '';
}
export function validateField(field, rules, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = rules[field.name] ?? [];
    for (const rule of fieldRules) {
        const message = rule(field.value, context);
        if (message !== '') {
            field.setCustomValidity(message);
            return message;
        }
    }
    return '';
}
export function showFieldError(field, message) {
    const errorEl = getErrorContainer(field);
    if (errorEl !== null) {
        errorEl.textContent = message;
    }
    if (field.type === 'radio') {
        const fieldset = field.closest('.form__fieldset');
        if (fieldset !== null) {
            fieldset.setAttribute('aria-invalid', 'true');
        }
    }
    else {
        field.setAttribute('aria-invalid', 'true');
    }
}
export function clearFieldError(field) {
    const errorEl = getErrorContainer(field);
    if (errorEl !== null) {
        errorEl.textContent = '';
    }
    if (field.type === 'radio') {
        const fieldset = field.closest('.form__fieldset');
        if (fieldset !== null) {
            fieldset.removeAttribute('aria-invalid');
        }
    }
    else {
        field.removeAttribute('aria-invalid');
    }
}
export function hasShownError(field) {
    const errorEl = getErrorContainer(field);
    return errorEl !== null && errorEl.textContent !== '';
}
export function renderErrorSummary(summaryEl, errors) {
    if (errors.length === 0) {
        summaryEl.replaceChildren();
        summaryEl.hidden = true;
        return;
    }
    const title = document.createElement('p');
    title.className = 'form__summary-title';
    title.textContent = `У формі є помилки: ${errors.length}`;
    const list = document.createElement('ul');
    list.className = 'form__summary-list';
    for (const error of errors) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = error.targetId ? `#${error.targetId}` : '#';
        link.textContent = `${error.label}: ${error.message}`;
        li.append(link);
        list.append(li);
    }
    summaryEl.replaceChildren(title, list);
    summaryEl.hidden = false;
    summaryEl.focus();
}
function getValidatableFields(form) {
    const seenRadioNames = new Set();
    const fields = [];
    for (const el of form.elements) {
        if (el.disabled || el.tagName === 'FIELDSET' || el.tagName === 'BUTTON') {
            continue;
        }
        if (el.type === 'hidden' || el.type === 'submit' || el.type === 'reset' || el.type === 'button') {
            continue;
        }
        if (el.type === 'radio') {
            if (seenRadioNames.has(el.name)) {
                continue;
            }
            seenRadioNames.add(el.name);
        }
        fields.push(el);
    }
    return fields;
}
export function validateForm(form, rules, context) {
    const fields = getValidatableFields(form);
    const errors = [];
    for (const field of fields) {
        const message = validateField(field, rules, context);
        if (message !== '') {
            showFieldError(field, message);
            errors.push({
                field,
                targetId: getTargetId(field),
                label: getFieldLabel(field, form),
                message,
            });
        }
        else {
            clearFieldError(field);
        }
    }
    return {
        isValid: errors.length === 0,
        errors,
    };
}
export function clearAllErrors(form, summaryEl) {
    for (const field of getValidatableFields(form)) {
        field.setCustomValidity('');
        clearFieldError(field);
    }
    if (summaryEl !== null) {
        summaryEl.replaceChildren();
        summaryEl.hidden = true;
    }
}
export function attachFormValidation(form, { rules, getContext, dependentFields = {} }) {
    form.noValidate = true;
    function checkSingleField(field) {
        const message = validateField(field, rules, getContext());
        if (message !== '') {
            showFieldError(field, message);
        }
        else {
            clearFieldError(field);
        }
        const dependentName = dependentFields[field.name];
        if (dependentName) {
            const dependentField = form.elements[dependentName];
            if (dependentField && hasShownError(dependentField)) {
                const depMessage = validateField(dependentField, rules, getContext());
                if (depMessage !== '') {
                    showFieldError(dependentField, depMessage);
                }
                else {
                    clearFieldError(dependentField);
                }
            }
        }
    }
    form.addEventListener('focusout', (event) => {
        const field = event.target;
        if (!field.name || field.type === 'checkbox' || field.type === 'radio' || field.tagName === 'SELECT') {
            return;
        }
        checkSingleField(field);
    });
    form.addEventListener('input', (event) => {
        const field = event.target;
        if (!field.name || field.type === 'checkbox' || field.type === 'radio' || field.tagName === 'SELECT') {
            return;
        }
        if (hasShownError(field)) {
            checkSingleField(field);
        }
    });
    form.addEventListener('change', (event) => {
        const field = event.target;
        if (!field.name) {
            return;
        }
        if (field.type === 'checkbox' || field.type === 'radio' || field.tagName === 'SELECT' || field.type === 'date' || field.type === 'file') {
            checkSingleField(field);
        }
    });
}
//# sourceMappingURL=form-validation.js.map