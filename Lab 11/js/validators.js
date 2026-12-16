import { normalize } from './collection.js';
export function validateTrimmedMinLength(min) {
    return (value) => {
        const trimmed = String(value ?? '').trim();
        if (trimmed.length < min) {
            return `Введіть щонайменше ${min} символів без урахування крайніх пробілів`;
        }
        return '';
    };
}
export function validateOptionalTrimmedMinLength(min) {
    return (value) => {
        const trimmed = String(value ?? '').trim();
        if (trimmed !== '' && trimmed.length < min) {
            return `Коментар має містити щонайменше ${min} символів без урахування пробілів`;
        }
        return '';
    };
}
export function validateTitleUnique(value, context) {
    const needle = normalize(value);
    if (needle === '') {
        return '';
    }
    const items = context.items ?? [];
    const duplicate = items.some((item) => item.id !== context.currentId && normalize(item.title) === needle);
    return duplicate ? 'Позиція з такою назвою вже є в каталозі' : '';
}
export function validateNotInFuture(value, context) {
    if (value !== '' && context.today && value > context.today) {
        return 'Дата додавання не може бути в майбутньому';
    }
    return '';
}
export function validateSeriesDuration(value, context) {
    const code = String(context.values?.code ?? '').trim();
    const duration = Number(value);
    if (code.startsWith('SR-') && Number.isFinite(duration) && duration < 60) {
        return 'Для серіалу (код SR-...) тривалість має бути щонайменше 60 хв';
    }
    return '';
}
export const ADMIN_RULES = {
    title: [validateTrimmedMinLength(2), validateTitleUnique],
    duration: [validateSeriesDuration],
    addedAt: [validateNotInFuture],
};
export const FEEDBACK_RULES = {
    comment: [validateOptionalTrimmedMinLength(10)],
};
//# sourceMappingURL=validators.js.map