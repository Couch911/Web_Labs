const currencyFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
});

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

const pluralRules = new Intl.PluralRules('uk-UA');

export function formatPrice(amount) {
  return currencyFormatter.format(amount);
}

export function formatDate(isoDate) {
  return dateFormatter.format(new Date(isoDate));
}

export function pluralize(count, forms) {
  return forms[pluralRules.select(count)] ?? forms.many;
}

export function buildDetailsUrl(id, baseUrl = window.location.href) {
  const url = new URL('details.html', baseUrl);
  url.searchParams.set('id', id);
  return url.href;
}
