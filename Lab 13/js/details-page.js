import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { lookupItem } from './collection.js';
import { renderDetails, renderNotFound } from './details.js';
function readItemId(search) {
    return new URLSearchParams(search).get('id');
}
const detailsContainer = requireElement('#movie-details', HTMLElement);
const detailsTemplate = requireElement('#details-template', HTMLTemplateElement);
const breadcrumbCurrent = requireElement('.breadcrumbs__item[aria-current="page"]', HTMLElement);
const reviewSection = requireElement('#review', HTMLElement);
const result = lookupItem(catalogItems, readItemId(window.location.search));
switch (result.status) {
    case 'not-found':
        renderNotFound(detailsContainer, breadcrumbCurrent);
        reviewSection.hidden = true;
        break;
    case 'found':
        renderDetails(result.item, detailsContainer, detailsTemplate, breadcrumbCurrent);
        reviewSection.hidden = false;
        break;
}
//# sourceMappingURL=details-page.js.map