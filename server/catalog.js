import { products as featuredProducts } from '../src/data/mockData.js';
import { ourCollectionProducts } from '../src/data/ourCollectionProducts.js';
import { personalizedProducts } from '../src/data/personalizedData.js';
import { giftCategories } from '../src/data/giftCategories.js';

export const catalogSources = {
  featured: featuredProducts,
  collections: ourCollectionProducts,
  personalized: personalizedProducts,
};

export const staticProducts = [...new Map(
  Object.values(catalogSources).flat().map((product) => [product.id, product]),
).values()];

export const staticProductsById = new Map(staticProducts.map((product) => [product.id, product]));
export const staticCategoriesById = new Map(giftCategories.map((category) => [category.id, category]));

export function prepareNewCollectionProduct(product) {
  return { ...product, catalog: 'collections', isNewArrival: true };
}

export function filterNewArrivals(products) {
  return products.filter((product) => product.isNewArrival === true);
}

export function mergeProductCatalog(storedProducts, { includeInactive = false } = {}) {
  const overrides = new Map(storedProducts.map((product) => [product.id, product]));
  const merged = staticProducts
    .map((product) => ({ ...product, ...overrides.get(product.id), id: product.id }))
    .filter((product) => includeInactive || product.isActive !== false);
  const staticIds = new Set(staticProductsById.keys());

  return [
    ...merged,
    ...storedProducts.filter((product) => !staticIds.has(product.id) && (includeInactive || product.isActive !== false)),
  ];
}

export function mergeCategoryCatalog(storedCategories, { includeInactive = false } = {}) {
  const overrides = new Map(storedCategories.map((category) => [category.id, category]));
  const merged = giftCategories
    .map((category) => ({ ...category, ...overrides.get(category.id), id: category.id }))
    .filter((category) => includeInactive || category.isActive !== false);
  const staticIds = new Set(staticCategoriesById.keys());

  return [
    ...merged,
    ...storedCategories.filter((category) => !staticIds.has(category.id) && (includeInactive || category.isActive !== false)),
  ];
}
