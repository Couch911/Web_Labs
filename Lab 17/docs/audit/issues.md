# Журнал зауважень аудиту (Лабораторна робота №17)

| № | Сторінка | Джерело | Опис | Порушена вимога | Виправлення | Статус після повторного аудиту |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | Lighthouse (`color-contrast`) | Недостатній контраст неактивної кнопки пагінації `.pagination__disabled` | WCAG 2.2 AA (1.4.3) | Прибрано `opacity: 0.6`, задано `background-color: var(--color-surface-alt)` і `color: var(--color-text-muted)` у `css/main.css` | Виправлено (потребує повторного аудиту) |
| 2 | Усі сторінки | Lighthouse (`unsized-images`) | У `<img class="site-header__photo">` вказано `width="200"`, але відсутній атрибут `height` | `unsized-images`, Core Web Vitals (CLS) | Заплановано (Етап 4) | Очікує виправлення |
| 3 | Усі сторінки | Lighthouse (`errors-in-console`) | Помилка 404 у консолі при запиті `/favicon.ico` | Best Practices (`errors-in-console`) | Заплановано (Етап 3/4) | Очікує виправлення |
| 4 | `admin.html` | Lighthouse (`errors-in-console`) | Помилка виконання `Error: Не знайдено елемент .data-table__body потрібного типу` (`admin-page.js:16`) | Best Practices (`errors-in-console`) | Заплановано (Етап 4) | Очікує виправлення |
| 5 | `details.html` | Lighthouse (`cumulative-layout-shift`) | Високий зсув макета `CLS = 0.386` через порожній `#movie-details` до завершення асинхронного завантаження | Core Web Vitals (`CLS <= 0.1`) | Заплановано (Етап 4) | Очікує виправлення |
| 6 | Усі сторінки | Ручна перевірка | Відсутнє посилання швидкого переходу «Перейти до змісту» (`skip-link`) | WCAG 2.2 AA (2.4.1) | Додано `<a class="skip-link" href="#main-content">` та `id="main-content"` на `<main>` у всіх HTML-сторінках і стилі `.skip-link` у `css/main.css` | Виправлено (потребує повторного аудиту) |
| 7 | `index.html` | Ручна перевірка | Однакові видимі підписи посилань «Детальніше» у картках без уточнення назви фільму для скрінрідерів | WCAG 2.2 AA (2.4.4), `link-name` | У `src/card.ts` додано `aria-label="Детальніше про ${item.title}"` для `.card__link` | Виправлено (потребує повторного аудиту) |
| 8 | Усі сторінки | Ручна перевірка SEO | Відсутні `rel="canonical"`, Open Graph, JSON-LD (`schema.org`), `robots.txt` та `sitemap.xml` | SEO, структуровані дані | Заплановано (Етап 3) | Очікує виправлення |
| 9 | `index.html` | Lighthouse (`lcp-discovery-insight`, `cache-insight`) | `loading="lazy"` на зображеннях першого екрана; короткі заголовки кешування локального сервера / GitHub Pages | Продуктивність (LCP / кешування) | Заплановано (Етап 4) / обмеження хостингу | Очікує виправлення |
