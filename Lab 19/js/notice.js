export const NOTICES = {
    created: 'Позицію додано',
    deleted: 'Позицію видалено',
    updated: 'Зміни збережено',
};
export function isNotice(value) {
    return value === 'created' || value === 'deleted' || value === 'updated';
}
export function readNotice(params) {
    const raw = params.get('notice');
    if (raw === null) {
        return null;
    }
    return isNotice(raw) ? raw : null;
}
//# sourceMappingURL=notice.js.map