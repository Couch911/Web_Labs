export const DEFAULT_STATE = {
    search: '',
    category: 'all',
    sort: 'title-asc',
    watched: false,
};
export const CATEGORY_LABELS = {
    all: 'Усі жанри',
    action: 'Бойовик',
    scifi: 'Фантастика',
    drama: 'Драма',
    adventure: 'Пригоди',
    history: 'Історія',
    thriller: 'Трилер',
    comedy: 'Комедія',
};
export function readFilterState(form) {
    const data = new FormData(form);
    return {
        search: String(data.get('search') ?? DEFAULT_STATE.search),
        category: String(data.get('category') ?? DEFAULT_STATE.category),
        sort: String(data.get('sort') ?? DEFAULT_STATE.sort),
        watched: data.has('watched'),
    };
}
//# sourceMappingURL=filters.js.map