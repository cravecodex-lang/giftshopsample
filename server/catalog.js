import { products as featuredProducts } from '../src/data/mockData.js';
import { ourCollectionProducts } from '../src/data/ourCollectionProducts.js';
import { categoryOnlyProducts } from '../src/data/categoryOnlyProducts.js';
import { personalizedProducts } from '../src/data/personalizedData.js';
import { bestSellingProducts } from '../src/data/bestSellingProducts.js';
import { giftCategories } from '../src/data/giftCategories.js';

const defaultProductImage = '/gift-box-3d.png';
const excludedNewArrivalProductIds = new Set([
  'photo-clock-c25cfdc9',
  'eye-portrait-silver-pendant-duo-98d49627',
  'acrylic-print-mockup-767c91f6',
  'acrylic-print-mockup-370dac0c',
  'photo-frame',
]);

export const catalogSources = {
  featured: featuredProducts,
  collections: ourCollectionProducts,
  personalized: personalizedProducts,
  bestSellers: bestSellingProducts,
  newArrivals: [],
};

export const staticProducts = [...new Map(
  [...Object.values(catalogSources).flat(), ...categoryOnlyProducts].map((product) => [product.id, product]),
).values()];

export const staticProductsById = new Map(staticProducts.map((product) => [product.id, product]));
export const staticCategoriesById = new Map(giftCategories.map((category) => [category.id, category]));

export function prepareNewArrivalProduct(product) {
  return { ...product, catalog: 'newArrivals', isNewArrival: true };
}

function withProductDefaults(product) {
  const uploadedImage = /^data:image\/(?:jpeg|png|webp);base64,/.test(product.image || '');
  const imageVersion = Date.parse(product.updatedAt);
  return {
    ...product,
    image: uploadedImage
      ? `/api/products/${encodeURIComponent(product.id)}/image${Number.isFinite(imageVersion) ? `?v=${imageVersion}` : ''}`
      : product.image?.trim() || defaultProductImage,
    isInStock: typeof product.isInStock === 'boolean'
      ? product.isInStock
      : !product.trackInventory || Number(product.stock) > 0,
  };
}

export function filterNewArrivals(products) {
  return products.filter((product) => (
    product.isNewArrival === true && !excludedNewArrivalProductIds.has(product.id)
  ));
}

export function belongsToCatalog(product, catalog, sourceIds) {
  return sourceIds.has(product.id)
    || (catalog !== 'collections' && !staticProductsById.has(product.id) && product.catalog === catalog);
}

export function mergeProductCatalog(storedProducts, { includeInactive = false } = {}) {
  const overrides = new Map(storedProducts.map((product) => [product.id, product]));
  const merged = staticProducts
    .map((product) => ({ ...product, ...overrides.get(product.id), id: product.id }))
    .filter((product) => includeInactive || product.isActive !== false)
    .map(withProductDefaults);
  const staticIds = new Set(staticProductsById.keys());

  return [
    ...merged,
    ...storedProducts
      .filter((product) => !staticIds.has(product.id) && (includeInactive || product.isActive !== false))
      .map(withProductDefaults),
  ];
}

export function mergeCategoryCatalog(storedCategories, { includeInactive = false } = {}) {
  const overrides = new Map(storedCategories.map((category) => [category.id, category]));
  const merged = giftCategories
    .map((category) => ({ ...category, ...overrides.get(category.id), id: category.id }))
    .filter((category) => includeInactive || category.isActive !== false);
  const staticIds = new Set(staticCategoriesById.keys());

  const withCategoryImageUrl = (category) => {
    const uploadedImage = /^data:image\/(?:jpeg|png|webp);base64,/.test(category.image || '');
    const imageVersion = Date.parse(category.updatedAt);
    return {
      ...category,
      image: uploadedImage
        ? `/api/categories/${encodeURIComponent(category.id)}/image${Number.isFinite(imageVersion) ? `?v=${imageVersion}` : ''}`
        : category.image || '',
    };
  };

  return [
    ...merged.map(withCategoryImageUrl),
    ...storedCategories
      .filter((category) => !staticIds.has(category.id) && (includeInactive || category.isActive !== false))
      .map(withCategoryImageUrl),
  ];
}
