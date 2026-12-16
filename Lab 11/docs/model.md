# Словник полів моделі елемента каталогу

Єдиний словник полів моделі (у стилі `camelCase`), узгоджений між формами, даними `js/data.js`, правилами валідації та динамічним рендером сторінок.

## Поля моделі каталогу та їх обмеження

| Поле | Тип | Вбудовані обмеження HTML | Власні правила JS |
| --- | --- | --- | --- |
| `id` | `string` | `input type="hidden"` у формі редагування | Ідентифікатор запису (для нового генерується `crypto.randomUUID()`) |
| `title` | `string` | `required`, `minlength="2"`, `maxlength="100"` | Мінімальна довжина 2 символи після `trim()`; унікальність у каталозі з урахуванням `normalize()` (без перевірки на дублікат самого себе при редагуванні) |
| `code` | `string` | `required`, `pattern="(FM\|SR)-[0-9]{3}"` | Пояснення формату `FM-001` або `SR-001` |
| `category` | `string` | `select`, `required` | Обов’язковий вибір зі списку допустимих категорій |
| `duration` | `number` | `required`, `min="1"`, `max="1000"`, `step="1"` | Залежність від коду: для серіалів (`SR-XXX`) тривалість має бути не менше `60` хв |
| `addedAt` | `string` | `required`, `type="date"`, `min="2024-01-01"`, `max="2026-12-31"` | Дата не може бути пізнішою за поточну дату `context.today` |
| `poster` | `string` | `type="file"`, `accept="image/jpeg,image/png,image/webp"` | Необов’язкове поле; ім’я обраного файлу або значення за замовчуванням |
| `description` | `string` | `textarea`, `maxlength="500"` | Необов’язкове; якщо заповнене після `trim()`, довжина не більше `500` символів |
| `watched` | `boolean` | `type="checkbox"`, `value="true"` | Логічне значення через `formData.has('watched')` |
| `categoryLabel` | `string` | — | Текстова назва категорії |
| `year` | `number` | — | Рік виходу |
| `releaseDate` | `string` | — | Дата виходу у форматі ISO (`YYYY-MM-DD`) |
| `posterAlt` | `string` | — | Альтернативний текст постера |
| `director` | `string` | — | Режисер або творець |
| `cast` | `string` | — | Виконавці головних ролей |
| `summary` | `string` | — | Короткий анонс для картки |
| `available` | `boolean` | — | Доступність позиції |
| `editions` | `Array<Object>` | — | Вкладений масив видань (`format`, `resolution`, `subtitles`, `price`) |

## Поля форми відгуку (`details.html`)

| Поле | Тип | Вбудовані обмеження HTML | Власні правила JS |
| --- | --- | --- | --- |
| `authorName` | `string` | `maxlength="50"` | Необов’язкове; нормалізація пробілів |
| `email` | `string` | `required`, `type="email"` | Повідомлення для порожнього поля та формату `name@example.com` |
| `phone` | `string` | `type="tel"`, `pattern="\+380[0-9]{9}"` | Необов’язкове; перевіряється лише якщо заповнене |
| `rating` | `number` | `type="radio"`, `required` | Обов’язковий вибір оцінки від 1 до 5 із показом помилки біля групи |
| `recommend` | `number` | `type="range"`, `min="0"`, `max="10"` | Числове значення рекомендації |
| `comment` | `string` | `minlength="10"`, `maxlength="500"` | Необов’язкове; якщо заповнене, довжина після `trim()` щонайменше 10 символів |
| `agree` | `boolean` | `type="checkbox"`, `required` | Обов’язкова згода з правилами публікації відгуку |
