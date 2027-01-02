import type { Review } from './types/review.js';

export const reviewsData: readonly Review[] = [
  {
    id: 'rev-001',
    itemId: 'fm-001',
    author: 'Олександр',
    rating: 5,
    comment:
      'Масштабна наукова фантастика з потужним саундтреком та сильною драмою.',
    createdAt: '2025-10-12',
  },
  {
    id: 'rev-002',
    itemId: 'fm-001',
    author: 'Марія',
    rating: 5,
    comment:
      'Чудова візуалізація космосу та чорної діри, переглядаю вже втретє.',
    createdAt: '2025-11-03',
  },
  {
    id: 'rev-003',
    itemId: 'fm-001',
    author: 'Ігор',
    rating: 4,
    comment:
      'Фінал трохи заплутаний, але атмосфера фільму тримає до останньої хвилини.',
    createdAt: '2026-01-18',
  },
  {
    id: 'rev-004',
    itemId: 'fm-002',
    author: 'Дмитро',
    rating: 5,
    comment: 'Культовий кіберпанк, який досі виглядає стильно та актуально.',
    createdAt: '2025-09-20',
  },
  {
    id: 'rev-005',
    itemId: 'fm-002',
    author: 'Олена',
    rating: 5,
    comment: 'Неймовірна постановка бойових сцен і глибока філософія сюжету.',
    createdAt: '2025-12-01',
  },
  {
    id: 'rev-006',
    itemId: 'fm-003',
    author: 'Богдан',
    rating: 5,
    comment: 'Відмінна екранізація роману з неймовірною операторською роботою.',
    createdAt: '2026-02-05',
  },
  {
    id: 'rev-007',
    itemId: 'fm-003',
    author: 'Наталія',
    rating: 4,
    comment: 'Повільний темп, проте звук і масштаб пустелі Арракіс вражають.',
    createdAt: '2026-02-14',
  },
];
