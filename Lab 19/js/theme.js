import { THEME_KEY, isTheme, loadTheme, saveTheme, } from './storage.js';
export function applyTheme(theme, root = document.documentElement) {
    if (theme === 'system') {
        delete root.dataset.theme;
    }
    else {
        root.dataset.theme = theme;
    }
}
function syncSwitcherRadios(container, theme) {
    const inputs = container.querySelectorAll('input[name="theme"]');
    for (const input of inputs) {
        if (input instanceof HTMLInputElement) {
            input.checked = input.value === theme;
        }
    }
}
export function initThemeSwitcher(storage, root = document.documentElement, onSaveError) {
    const initialTheme = loadTheme(storage);
    applyTheme(initialTheme, root);
    const switcher = document.querySelector('.theme-switcher');
    if (switcher !== null) {
        syncSwitcherRadios(switcher, initialTheme);
        switcher.addEventListener('change', (event) => {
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
    window.addEventListener('storage', (event) => {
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
//# sourceMappingURL=theme.js.map