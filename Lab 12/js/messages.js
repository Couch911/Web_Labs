const MESSAGES = {
    valueMissing: (field) => {
        if (field.type === 'checkbox') {
            return 'Підтвердьте згоду з правилами публікації відгуку';
        }
        if (field.type === 'radio') {
            return 'Оберіть оцінку';
        }
        if (field.tagName === 'SELECT') {
            return 'Оберіть категорію зі списку';
        }
        return 'Заповніть це поле';
    },
    typeMismatch: (field) => (field.type === 'email'
        ? 'Введіть електронну пошту у форматі name@example.com'
        : 'Введіть значення у правильному форматі'),
    patternMismatch: (field) => field.dataset.patternMessage || 'Значення не відповідає очікуваному формату',
    tooShort: (field) => `Введіть щонайменше ${field.minLength} символів`,
    tooLong: (field) => `Введіть не більше ${field.maxLength} символів`,
    rangeUnderflow: (field) => `Значення має бути не менше ${field.min}`,
    rangeOverflow: (field) => `Значення має бути не більше ${field.max}`,
    stepMismatch: (field) => `Введіть числове значення з кроком ${field.step || 1}`,
    badInput: () => 'Введіть коректне число',
};
export function getNativeMessage(field) {
    const failedKey = Object.keys(MESSAGES).find((key) => field.validity[key]);
    return failedKey === undefined ? '' : MESSAGES[failedKey](field);
}
//# sourceMappingURL=messages.js.map