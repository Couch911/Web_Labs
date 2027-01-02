import type { FormField } from './form-fields.js';

type ValidityKey =
  | 'valueMissing'
  | 'typeMismatch'
  | 'patternMismatch'
  | 'tooShort'
  | 'tooLong'
  | 'rangeUnderflow'
  | 'rangeOverflow'
  | 'stepMismatch'
  | 'badInput';

const VALIDITY_KEYS: readonly ValidityKey[] = [
  'valueMissing',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'badInput',
];

const MESSAGES: Record<ValidityKey, (field: FormField) => string> = {
  valueMissing: (field) => {
    if (field instanceof HTMLInputElement && field.type === 'checkbox') {
      return 'Підтвердьте згоду з правилами публікації відгуку';
    }
    if (field instanceof HTMLInputElement && field.type === 'radio') {
      return 'Оберіть оцінку';
    }
    if (field instanceof HTMLSelectElement) {
      return 'Оберіть категорію зі списку';
    }
    return 'Заповніть це поле';
  },
  typeMismatch: (field) =>
    field.type === 'email'
      ? 'Введіть електронну пошту у форматі name@example.com'
      : 'Введіть значення у правильному форматі',
  patternMismatch: (field) =>
    field.dataset.patternMessage ||
    'Значення не відповідає очікуваному формату',
  tooShort: (field) =>
    field instanceof HTMLSelectElement
      ? 'Значення занадто коротке'
      : `Введіть щонайменше ${String(field.minLength)} символів`,
  tooLong: (field) =>
    field instanceof HTMLSelectElement
      ? 'Значення занадто довге'
      : `Введіть не більше ${String(field.maxLength)} символів`,
  rangeUnderflow: (field) =>
    field instanceof HTMLInputElement
      ? `Значення має бути не менше ${field.min}`
      : 'Значення менше за мінімальне',
  rangeOverflow: (field) =>
    field instanceof HTMLInputElement
      ? `Значення має бути не більше ${field.max}`
      : 'Значення більше за максимальне',
  stepMismatch: (field) =>
    field instanceof HTMLInputElement
      ? `Введіть числове значення з кроком ${field.step || '1'}`
      : 'Некоректний крок значення',
  badInput: () => 'Введіть коректне число',
};

export function getNativeMessage(field: FormField): string {
  const failedKey = VALIDITY_KEYS.find((key) => field.validity[key]);
  return failedKey === undefined ? '' : MESSAGES[failedKey](field);
}
