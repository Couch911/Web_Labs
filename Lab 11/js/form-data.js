import { CATEGORY_LABELS } from './filters.js';
export function normalizeWhitespace(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ');
}
export function toNullableNumber(value) {
    const trimmed = String(value ?? '').trim();
    return trimmed === '' ? null : Number(trimmed);
}
export function formDataToItem(formData, options = {}) {
    const { id = crypto.randomUUID(), existingItem = null } = options;
    const rawId = String(formData.get('id') ?? '').trim();
    const title = normalizeWhitespace(formData.get('title'));
    const code = normalizeWhitespace(formData.get('code'));
    const category = String(formData.get('category') ?? '');
    const duration = toNullableNumber(formData.get('duration'));
    const addedAt = String(formData.get('addedAt') ?? '');
    const description = normalizeWhitespace(formData.get('description'));
    const watched = formData.has('watched');
    const posterFile = formData.get('poster');
    const poster = posterFile instanceof File && posterFile.name !== ''
        ? posterFile.name
        : (existingItem?.poster ?? 'interstellar.jpg');
    const parsedYear = addedAt.length >= 4 ? Number(addedAt.slice(0, 4)) : 2026;
    return {
        id: rawId !== '' ? rawId : id,
        title,
        code,
        category,
        categoryLabel: CATEGORY_LABELS[category] ?? existingItem?.categoryLabel ?? category,
        year: existingItem?.year ?? parsedYear,
        releaseDate: existingItem?.releaseDate ?? addedAt,
        duration,
        addedAt,
        poster,
        posterAlt: existingItem?.posterAlt ?? `Постер «${title}»`,
        director: existingItem?.director ?? 'Не вказано',
        cast: existingItem?.cast ?? 'Не вказано',
        summary: description !== '' ? description : (existingItem?.summary ?? 'Опис відсутній.'),
        description,
        watched,
        available: existingItem?.available ?? true,
        editions: existingItem?.editions ?? [],
    };
}
export function formDataToFeedback(formData) {
    const authorName = normalizeWhitespace(formData.get('authorName'));
    const phone = normalizeWhitespace(formData.get('phone'));
    const comment = normalizeWhitespace(formData.get('comment'));
    return {
        authorName: authorName !== '' ? authorName : null,
        email: normalizeWhitespace(formData.get('email')),
        phone: phone !== '' ? phone : null,
        rating: toNullableNumber(formData.get('rating')),
        recommend: toNullableNumber(formData.get('recommend')),
        comment: comment !== '' ? comment : null,
        agree: formData.has('agree'),
    };
}
export function fillForm(form, item) {
    for (const [key, value] of Object.entries(item)) {
        const control = form.elements[key];
        if (!control) {
            continue;
        }
        if (control instanceof RadioNodeList) {
            control.value = String(value ?? '');
        }
        else if (control.type === 'checkbox') {
            control.checked = Boolean(value);
        }
        else if (control.type !== 'file') {
            control.value = value ?? '';
        }
    }
}
//# sourceMappingURL=form-data.js.map