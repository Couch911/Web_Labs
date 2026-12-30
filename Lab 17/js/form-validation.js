import { getFields, isFormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';
export function buildRuleMap(rules) {
    const map = new Map();
    for (const [key, value] of Object.entries(rules)) {
        if (value !== undefined) {
            map.set(key, value);
        }
    }
    return map;
}
export function getRules(ruleMap, name) {
    return ruleMap.get(name) ?? [];
}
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
        if (legend !== null && legend !== undefined) {
            return legend.textContent?.trim() ?? field.name;
        }
    }
    if (field.id) {
        const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (label !== null) {
            return label.textContent?.trim() ?? field.name;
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
export function validateField(field, ruleMap, context) {
    field.setCustomValidity('');
    const nativeMessage = getNativeMessage(field);
    if (nativeMessage !== '') {
        return nativeMessage;
    }
    const fieldRules = getRules(ruleMap, field.name);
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
    return errorEl !== null && (errorEl.textContent ?? '') !== '';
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
    for (const el of getFields(form)) {
        if (el.disabled) {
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
    const ruleMap = buildRuleMap(rules);
    const fields = getValidatableFields(form);
    const errors = [];
    for (const field of fields) {
        const message = validateField(field, ruleMap, context);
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
    const ruleMap = buildRuleMap(rules);
    const dependentMap = new Map(Object.entries(dependentFields));
    function checkSingleField(field) {
        const message = validateField(field, ruleMap, getContext());
        if (message !== '') {
            showFieldError(field, message);
        }
        else {
            clearFieldError(field);
        }
        const dependentName = dependentMap.get(field.name);
        if (dependentName !== undefined) {
            const dependentField = form.elements.namedItem(dependentName);
            if (dependentField instanceof Element
                && isFormField(dependentField)
                && hasShownError(dependentField)) {
                const depMessage = validateField(dependentField, ruleMap, getContext());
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
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (!field.name || field.type === 'checkbox' || field.type === 'radio' || field instanceof HTMLSelectElement) {
            return;
        }
        checkSingleField(field);
    });
    form.addEventListener('input', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (!field.name || field.type === 'checkbox' || field.type === 'radio' || field instanceof HTMLSelectElement) {
            return;
        }
        if (hasShownError(field)) {
            checkSingleField(field);
        }
    });
    form.addEventListener('change', (event) => {
        if (!(event.target instanceof Element) || !isFormField(event.target)) {
            return;
        }
        const field = event.target;
        if (!field.name) {
            return;
        }
        if (field.type === 'checkbox'
            || field.type === 'radio'
            || field instanceof HTMLSelectElement
            || field.type === 'date'
            || field.type === 'file') {
            checkSingleField(field);
        }
    });
}
//# sourceMappingURL=form-validation.js.map