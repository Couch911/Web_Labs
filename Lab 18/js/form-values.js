export function readText(data, name) {
    const value = data.get(name);
    return typeof value === 'string' ? value : '';
}
export function parseOptionalNumber(raw) {
    const trimmed = raw.trim();
    if (trimmed === '') {
        return null;
    }
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : null;
}
//# sourceMappingURL=form-values.js.map