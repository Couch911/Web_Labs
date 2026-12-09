import { catalogItems } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { handleCatalogClick, updateFavoritesCounter } from './actions.js';

const catalogList = requireElement('.catalog-list');
const cardTemplate = requireElement('#card-template');
const favoritesCounter = requireElement('.site-header__favorites');

renderCatalog(catalogItems, catalogList, cardTemplate);
updateFavoritesCounter(catalogList, favoritesCounter);

catalogList.addEventListener('click', (event) => {
  handleCatalogClick(event, favoritesCounter);
});
