import type { MovieItem } from './types/movie.js';
import type { ValidationContext } from './types/validation.js';
import { REQUEST_TIMEOUT_MS, readDataSource } from './config.js';
import { requireElement } from './dom.js';
import { ADMIN_RULES } from './validators.js';
import { isFormField } from './form-fields.js';
import { formDataToNewItem } from './form-data.js';
import {
  attachFormValidation,
  clearAllErrors,
  renderErrorSummary,
  showFieldError,
  validateForm,
} from './form-validation.js';
import { createService } from './create-service.js';
import { retry } from './retry.js';
import { describeError } from './load-state.js';
import { setPending } from './form-state.js';
import { initThemeSwitcher } from './theme.js';

initThemeSwitcher(window.localStorage);

const form = requireElement('#item-form', HTMLFormElement);
const summaryEl = requireElement('.form__summary', HTMLElement);
const statusEl = requireElement('.form__status', HTMLElement);
const requestErrorBox = requireElement('.form__request-error', HTMLElement);
const requestErrorMessage = requireElement(
  '.form__request-error .catalog-error__message',
  HTMLParagraphElement,
);
const tableBody = requireElement('.data-table__body', HTMLTableSectionElement);

const service = createService(
  readDataSource(new URL(window.location.href)),
  window.location.search,
);

let existingItems: readonly MovieItem[] = [];

function renderAdminTable(items: readonly MovieItem[]): void {
  const rows = items.map((item) => {
    const tr = document.createElement('tr');

    const titleTh = document.createElement('th');
    titleTh.scope = 'row';
    titleTh.textContent = item.title;

    const genreTd = document.createElement('td');
    genreTd.textContent = item.categoryLabel;

    const durationTd = document.createElement('td');
    durationTd.className = 'data-table__num';
    durationTd.textContent = String(item.duration);

    const watchedTd = document.createElement('td');
    watchedTd.textContent = item.watched ? 'так' : 'ні';

    const actionTd = document.createElement('td');
    const wrap = document.createElement('div');
    wrap.className = 'table-actions';
    const link = document.createElement('a');
    link.href = `admin-edit.html?id=${encodeURIComponent(item.id)}`;
    link.textContent = `Редагувати ${item.title}`;
    wrap.append(link);
    actionTd.append(wrap);

    tr.append(titleTh, genreTd, durationTd, watchedTd, actionTd);
    return tr;
  });

  tableBody.replaceChildren(...rows);
}

async function loadExistingItems(): Promise<void> {
  try {
    const items = await retry(
      () => service.getItems(AbortSignal.timeout(REQUEST_TIMEOUT_MS)),
      { attempts: 3, baseDelayMs: 500 },
    );
    existingItems = items;
    renderAdminTable(items);
  } catch (error: unknown) {
    console.error(error);
  }
}

function getContext(): ValidationContext {
  const codeEl = form.elements.namedItem('code');
  return {
    items: existingItems,
    currentId: null,
    today: new Date().toISOString().slice(0, 10),
    values: {
      code: codeEl instanceof HTMLInputElement ? codeEl.value : '',
    },
  };
}

attachFormValidation(form, {
  rules: ADMIN_RULES,
  getContext,
  dependentFields: { code: 'duration' },
});

async function submitCreate(): Promise<void> {
  requestErrorBox.hidden = true;

  const { isValid, errors } = validateForm(form, ADMIN_RULES, getContext());
  renderErrorSummary(summaryEl, errors);
  if (!isValid) {
    return;
  }

  const parsed = formDataToNewItem(new FormData(form));
  if (!parsed.ok) {
    const fieldEl = form.elements.namedItem(parsed.field);
    if (fieldEl instanceof Element && isFormField(fieldEl)) {
      showFieldError(fieldEl, parsed.message);
    }
    return;
  }

  setPending(form, statusEl, true, 'Збереження…');
  try {
    const created = await service.createItem(
      parsed.item,
      AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    );
    const targetUrl = new URL('details.html', window.location.href);
    targetUrl.searchParams.set('id', created.id);
    targetUrl.searchParams.set('notice', 'created');
    window.location.assign(targetUrl.href);
  } catch (error: unknown) {
    console.error(error);
    requestErrorMessage.textContent = describeError(error).message;
    requestErrorBox.hidden = false;
  } finally {
    setPending(form, statusEl, false);
  }
}

form.addEventListener('submit', (event: SubmitEvent) => {
  event.preventDefault();
  void submitCreate();
});

form.addEventListener('reset', () => {
  clearAllErrors(form, summaryEl);
  requestErrorBox.hidden = true;
});

void loadExistingItems();
