import type { ValidationContext, Validator } from './types/validation.js';
import { getFields, isFormField, type FormField } from './form-fields.js';
import { getNativeMessage } from './messages.js';

export type RulesInput = Readonly<
  Record<string, readonly Validator[] | undefined>
>;
export type RuleMap = ReadonlyMap<string, readonly Validator[]>;

export interface FieldError {
  field: FormField;
  targetId: string;
  label: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: FieldError[];
}

export interface AttachValidationOptions {
  rules: RulesInput;
  getContext: () => ValidationContext;
  dependentFields?: Readonly<Record<string, string>>;
}

export function buildRuleMap(rules: RulesInput): RuleMap {
  const map = new Map<string, readonly Validator[]>();
  for (const [key, value] of Object.entries(rules)) {
    if (value !== undefined) {
      map.set(key, value);
    }
  }
  return map;
}

export function getRules(ruleMap: RuleMap, name: string): readonly Validator[] {
  return ruleMap.get(name) ?? [];
}

function getErrorContainer(field: FormField): Element | null {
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

function getFieldLabel(field: FormField, form: HTMLFormElement): string {
  if (field.type === 'radio') {
    const legend = field
      .closest('.form__fieldset')
      ?.querySelector('.form__legend');
    if (legend !== null && legend !== undefined) {
      const text = legend.textContent.trim();
      return text === '' ? field.name : text;
    }
  }

  if (field.id) {
    const label = form.querySelector(`label[for="${CSS.escape(field.id)}"]`);
    if (label !== null) {
      const text = label.textContent.trim();
      return text === '' ? field.name : text;
    }
  }

  return field.name;
}

function getTargetId(field: FormField): string {
  if (field.type === 'radio') {
    const fieldset = field.closest('.form__fieldset');
    if (fieldset?.id) {
      return fieldset.id;
    }
  }
  return field.id;
}

export function validateField(
  field: FormField,
  ruleMap: RuleMap,
  context: ValidationContext,
): string {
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

export function showFieldError(field: FormField, message: string): void {
  const errorEl = getErrorContainer(field);
  if (errorEl !== null) {
    errorEl.textContent = message;
  }

  if (field.type === 'radio') {
    const fieldset = field.closest('.form__fieldset');
    if (fieldset !== null) {
      fieldset.setAttribute('aria-invalid', 'true');
    }
  } else {
    field.setAttribute('aria-invalid', 'true');
  }
}

export function clearFieldError(field: FormField): void {
  const errorEl = getErrorContainer(field);
  if (errorEl !== null) {
    errorEl.textContent = '';
  }

  if (field.type === 'radio') {
    const fieldset = field.closest('.form__fieldset');
    if (fieldset !== null) {
      fieldset.removeAttribute('aria-invalid');
    }
  } else {
    field.removeAttribute('aria-invalid');
  }
}

export function hasShownError(field: FormField): boolean {
  const errorEl = getErrorContainer(field);
  return errorEl !== null && errorEl.textContent !== '';
}

export function renderErrorSummary(
  summaryEl: HTMLElement,
  errors: readonly FieldError[],
): void {
  if (errors.length === 0) {
    summaryEl.replaceChildren();
    summaryEl.hidden = true;
    return;
  }

  const title = document.createElement('p');
  title.className = 'form__summary-title';
  title.textContent = `У формі є помилки: ${String(errors.length)}`;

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

function getValidatableFields(form: HTMLFormElement): FormField[] {
  const seenRadioNames = new Set<string>();
  const fields: FormField[] = [];

  for (const el of getFields(form)) {
    if (el.disabled) {
      continue;
    }
    if (
      el.type === 'hidden' ||
      el.type === 'submit' ||
      el.type === 'reset' ||
      el.type === 'button'
    ) {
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

export function validateForm(
  form: HTMLFormElement,
  rules: RulesInput,
  context: ValidationContext,
): FormValidationResult {
  const ruleMap = buildRuleMap(rules);
  const fields = getValidatableFields(form);
  const errors: FieldError[] = [];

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
    } else {
      clearFieldError(field);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

export function clearAllErrors(
  form: HTMLFormElement,
  summaryEl: HTMLElement | null,
): void {
  for (const field of getValidatableFields(form)) {
    field.setCustomValidity('');
    clearFieldError(field);
  }
  if (summaryEl !== null) {
    summaryEl.replaceChildren();
    summaryEl.hidden = true;
  }
}

export function attachFormValidation(
  form: HTMLFormElement,
  { rules, getContext, dependentFields = {} }: AttachValidationOptions,
): void {
  form.noValidate = true;
  const ruleMap = buildRuleMap(rules);
  const dependentMap = new Map<string, string>(Object.entries(dependentFields));

  function checkSingleField(field: FormField): void {
    const message = validateField(field, ruleMap, getContext());
    if (message !== '') {
      showFieldError(field, message);
    } else {
      clearFieldError(field);
    }

    const dependentName = dependentMap.get(field.name);
    if (dependentName !== undefined) {
      const dependentField = form.elements.namedItem(dependentName);
      if (
        dependentField instanceof Element &&
        isFormField(dependentField) &&
        hasShownError(dependentField)
      ) {
        const depMessage = validateField(dependentField, ruleMap, getContext());
        if (depMessage !== '') {
          showFieldError(dependentField, depMessage);
        } else {
          clearFieldError(dependentField);
        }
      }
    }
  }

  form.addEventListener('focusout', (event: FocusEvent) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    const field = event.target;
    if (
      !field.name ||
      field.type === 'checkbox' ||
      field.type === 'radio' ||
      field instanceof HTMLSelectElement
    ) {
      return;
    }
    checkSingleField(field);
  });

  form.addEventListener('input', (event: Event) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    const field = event.target;
    if (
      !field.name ||
      field.type === 'checkbox' ||
      field.type === 'radio' ||
      field instanceof HTMLSelectElement
    ) {
      return;
    }
    if (hasShownError(field)) {
      checkSingleField(field);
    }
  });

  form.addEventListener('change', (event: Event) => {
    if (!(event.target instanceof Element) || !isFormField(event.target)) {
      return;
    }
    const field = event.target;
    if (!field.name) {
      return;
    }
    if (
      field.type === 'checkbox' ||
      field.type === 'radio' ||
      field instanceof HTMLSelectElement ||
      field.type === 'date' ||
      field.type === 'file'
    ) {
      checkSingleField(field);
    }
  });
}
