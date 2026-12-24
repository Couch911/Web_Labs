import { requireElement } from './dom.js';
import { NotFoundError } from './errors.js';
import { loadDetails } from './details-loader.js';
import { createMockService, readMockOptions } from './mock-service.js';
import { renderDetails, renderDetailsError, renderDetailsLoading, renderNotFound, } from './details.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const detailsContainer = requireElement('#movie-details', HTMLElement);
const detailsTemplate = requireElement('#details-template', HTMLTemplateElement);
const cardTemplate = requireElement('#card-template', HTMLTemplateElement);
const breadcrumbCurrent = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLElement);
const reviewSection = requireElement('#review', HTMLElement);
const service = createMockService(readMockOptions(window.location.search));
const itemId = readItemId(window.location.search);
async function initDetailsPage(id) {
    renderDetailsLoading(detailsContainer);
    reviewSection.hidden = true;
    const start = performance.now();
    try {
        const data = await loadDetails(service, id);
        renderDetails(data, detailsContainer, detailsTemplate, cardTemplate, breadcrumbCurrent);
        reviewSection.hidden = false;
        const elapsed = Math.round(performance.now() - start);
        console.log(`Сторінку деталей завантажено за ${elapsed} мс`);
    }
    catch (error) {
        console.error(error);
        reviewSection.hidden = true;
        if (error instanceof NotFoundError) {
            renderNotFound(detailsContainer, breadcrumbCurrent);
        }
        else {
            renderDetailsError(detailsContainer, breadcrumbCurrent, 'Не вдалося завантажити дані позиції. Спробуйте оновити сторінку.');
        }
    }
}
if (itemId === null || itemId.trim() === '') {
    renderNotFound(detailsContainer, breadcrumbCurrent);
    reviewSection.hidden = true;
}
else {
    void initDetailsPage(itemId);
}
//# sourceMappingURL=details-page.js.map