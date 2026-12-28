const currencyFormatter = new Intl.NumberFormat('uk-UA', {
    style: 'currency',
    currency: 'UAH',
});
const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
    dateStyle: 'long',
    timeZone: 'UTC',
});
const durationFormatter = new Intl.NumberFormat('uk-UA', {
    maximumFractionDigits: 1,
});
const pluralRules = new Intl.PluralRules('uk-UA');
function assertNever(value) {
    throw new Error(`Unexpected value: ${String(value)}`);
}
export function formatPrice(amount) {
    return currencyFormatter.format(amount);
}
export function formatDuration(minutes) {
    return `${durationFormatter.format(minutes)} хв`;
}
export function formatDate(isoDate) {
    return dateFormatter.format(new Date(isoDate));
}
export function pluralize(count, forms) {
    const rule = pluralRules.select(count);
    switch (rule) {
        case 'one':
        case 'few':
        case 'many':
            return forms[rule];
        default:
            return forms.other;
    }
}
export function buildDetailsUrl(id, baseUrl = window.location.href) {
    const url = new URL('details.html', baseUrl);
    url.searchParams.set('id', id);
    return url.href;
}
export function categoryLabel(category) {
    switch (category) {
        case 'action':
            return 'Бойовик';
        case 'scifi':
            return 'Фантастика';
        case 'drama':
            return 'Драма';
        case 'adventure':
            return 'Пригоди';
        case 'history':
            return 'Історія';
        case 'thriller':
            return 'Трилер';
        case 'comedy':
            return 'Комедія';
        default:
            return assertNever(category);
    }
}
//# sourceMappingURL=format.js.map