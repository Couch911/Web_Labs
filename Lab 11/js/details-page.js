import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { findItemById, renderDetails, renderNotFound } from './details.js';
const detailsContainer = requireElement('#movie-details');
const detailsTemplate = requireElement('#details-template');
const breadcrumbCurrent = requireElement('.breadcrumbs__item[aria-current="page"]');
const reviewSection = requireElement('#review');
const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const item = findItemById(catalogItems, itemId);
if (item === null) {
    renderNotFound(detailsContainer, breadcrumbCurrent);
    reviewSection.hidden = true;
}
else {
    renderDetails(item, detailsContainer, detailsTemplate, breadcrumbCurrent);
    reviewSection.hidden = false;
}
//# sourceMappingURL=details-page.js.map