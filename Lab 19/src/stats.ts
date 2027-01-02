import type { CatalogStats } from './collection.js';
import { formatDuration } from './format.js';

function createStatItem(term: string, value: string): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'stats__item';

  const dt = document.createElement('dt');
  dt.className = 'stats__term';
  dt.textContent = term;

  const dd = document.createElement('dd');
  dd.className = 'stats__value';
  dd.textContent = value;

  wrapper.append(dt, dd);
  return wrapper;
}

export function renderStats(stats: CatalogStats, container: HTMLElement): void {
  const items = [
    createStatItem('Знайдено позицій', String(stats.count)),
    createStatItem(
      'Середня тривалість',
      stats.averageDuration === null
        ? '—'
        : formatDuration(stats.averageDuration),
    ),
    createStatItem(
      'Мінімальна',
      stats.minDuration === null ? '—' : formatDuration(stats.minDuration),
    ),
    createStatItem(
      'Максимальна',
      stats.maxDuration === null ? '—' : formatDuration(stats.maxDuration),
    ),
    createStatItem('Доступно', String(stats.availableCount)),
  ];

  container.replaceChildren(...items);
}
