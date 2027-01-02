import {
  THEME_KEY,
  isTheme,
  loadTheme,
  saveTheme,
  type Theme,
} from './storage.js';

export function applyTheme(
  theme: Theme,
  root: HTMLElement = document.documentElement,
): void {
  if (theme === 'system') {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = theme;
  }
}

function syncSwitcherRadios(container: Element, theme: Theme): void {
  const inputs = container.querySelectorAll('input[name="theme"]');
  for (const input of inputs) {
    if (input instanceof HTMLInputElement) {
      input.checked = input.value === theme;
    }
  }
}

export function initThemeSwitcher(
  storage: Storage,
  root: HTMLElement = document.documentElement,
  onSaveError?: () => void,
): void {
  const initialTheme = loadTheme(storage);
  applyTheme(initialTheme, root);

  const switcher = document.querySelector('.theme-switcher');
  if (switcher !== null) {
    syncSwitcherRadios(switcher, initialTheme);

    switcher.addEventListener('change', (event: Event) => {
      if (!(event.target instanceof HTMLInputElement)) {
        return;
      }
      const next = event.target.value;
      if (!isTheme(next)) {
        return;
      }
      applyTheme(next, root);
      const saved = saveTheme(storage, next);
      if (!saved && onSaveError !== undefined) {
        onSaveError();
      }
    });
  }

  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key !== THEME_KEY) {
      return;
    }
    const updated = loadTheme(storage);
    applyTheme(updated, root);
    if (switcher !== null) {
      syncSwitcherRadios(switcher, updated);
    }
  });
}
