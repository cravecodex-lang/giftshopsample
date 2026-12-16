import assert from 'node:assert/strict';
import test from 'node:test';
import {
  belongsToCatalog,
  filterNewArrivals,
  mergeCategoryCatalog,
  mergeProductCatalog,
  prepareNewArrivalProduct,
  staticProductsById,
  catalogSources,
} from './catalog.js';
import { giftCategories } from '../src/data/giftCategories.js';
import { recipientCategories } from '../src/data/personalizedData.js';

test('stored product edits override static catalog values without removing other products', () => {
  const original = staticProductsById.get('luxury-hamper');
  const products = mergeProductCatalog([
    { id: 'luxury-hamper', name: original.name, category: original.category, price: 2500, stock: 4 },
  ]);
  const edited = products.find((product) => product.id === 'luxury-hamper');

  assert.equal(edited.price, 2500);
  assert.equal(edited.stock, 4);
  assert.equal(products.some((product) => product.id === 'photo-frame'), true);
});

test('best-selling products are available in the order catalog', () => {
  const products = mergeProductCatalog([]);

  assert.equal(products.some((product) => product.id === 'best-seller-horse-figurine-gift-box'), true);
  assert.equal(products.some((product) => product.id === 'best-seller-personalized-couple-photo-magazine'), true);
});

test('category-only Crystal Keepsake products are orderable without joining Our Collections', () => {
  const products = mergeProductCatalog([]);
  const product = products.find((item) => item.id === 'ultrasound-amber-crystal-globe');
  const engravedGlobe = products.find((item) => item.id === 'yazhinis-ultrasound-crystal-ball');
  const indianPortraitGlobe = products.find((item) => item.id === 'engraved-indian-portrait-crystal-ball');
  const couplePortraitKeepsake = products.find((item) => item.id === 'glowing-crystal-couple-portrait-keepsake');
  const collectionIds = new Set(catalogSources.collections.map((item) => item.id));

  assert.equal(product.price, 1600);
  assert.equal(product.categoryId, 'crystal-keepsake-lamp');
  assert.equal(belongsToCatalog(product, 'collections', collectionIds), false);
  assert.equal(engravedGlobe.price, 1800);
  assert.equal(engravedGlobe.categoryId, 'crystal-keepsake-lamp');
  assert.equal(belongsToCatalog(engravedGlobe, 'collections', collectionIds), false);
  assert.equal(indianPortraitGlobe.price, 1200);
  assert.equal(indianPortraitGlobe.categoryId, 'crystal-keepsake-lamp');
  assert.equal(belongsToCatalog(indianPortraitGlobe, 'collections', collectionIds), false);
  assert.equal(couplePortraitKeepsake.price, 1400);
  assert.equal(couplePortraitKeepsake.categoryId, 'crystal-keepsake-lamp');
  assert.equal(belongsToCatalog(couplePortraitKeepsake, 'collections', collectionIds), false);
});

test('category-only crystal keychains are orderable without joining Our Collections', () => {
  const products = mergeProductCatalog([]);
  const collectionIds = new Set(catalogSources.collections.map((item) => item.id));
  const keychains = [
    ['cube-crystal-keychain', 'Cube Crystal Keychain'],
    ['heart-crystal-keychain', 'Heart Crystal Keychain'],
    ['round-crystal-keychain', 'Round Crystal Keychain'],
  ].map(([id, name]) => products.find((product) => product.id === id && product.name === name));

  assert.ok(keychains.every(Boolean));
  for (const product of keychains) {
    assert.equal(product.price, 500);
    assert.equal(product.categoryId, 'crystal-keychain');
    assert.equal(belongsToCatalog(product, 'collections', collectionIds), false);
  }
});

test('hidden products are excluded and newly created products are included', () => {
  const storedProducts = [
    { id: 'luxury-hamper', isActive: false },
    { id: 'new-gift', name: 'New gift', category: 'Gifts', price: 100 },
  ];
  const products = mergeProductCatalog(storedProducts);
  const withHidden = mergeProductCatalog(storedProducts, { includeInactive: true });

  assert.equal(products.some((product) => product.id === 'luxury-hamper'), false);
  assert.equal(products.some((product) => product.id === 'new-gift'), true);
  assert.equal(withHidden.some((product) => product.id === 'luxury-hamper'), true);
});

test('products without an image use the storefront gift image', () => {
  const product = mergeProductCatalog([
    { id: 'new-gift', name: 'New gift', category: 'Gifts', price: 100, image: '' },
  ]).find((item) => item.id === 'new-gift');

  assert.equal(product.image, '/gift-box-3d.png');
});

test('uploaded product images are served through a versioned image URL', () => {
  const product = mergeProductCatalog([{
    id: 'uploaded-gift',
    image: 'data:image/png;base64,iVBORw0KGgo=',
    updatedAt: '2026-12-04T06:09:00.000Z',
  }]).find((item) => item.id === 'uploaded-gift');

  assert.equal(product.image, '/api/products/uploaded-gift/image?v=1796364540000');
});

test('availability uses binary status and derives it for legacy quantity-tracked products', () => {
  const products = mergeProductCatalog([
    { id: 'legacy-out', trackInventory: true, stock: 0 },
    { id: 'legacy-in', trackInventory: true, stock: 2 },
    { id: 'manual-out', isInStock: false },
  ]);

  assert.equal(products.find((product) => product.id === 'legacy-out').isInStock, false);
  assert.equal(products.find((product) => product.id === 'legacy-in').isInStock, true);
  assert.equal(products.find((product) => product.id === 'manual-out').isInStock, false);
});

test('new-arrival listings include only products flagged for the section', () => {
  const products = filterNewArrivals([
    { id: 'arrival-gift', isNewArrival: true },
    { id: 'regular-gift', isNewArrival: false },
    { id: 'legacy-gift' },
  ]);

  assert.deepEqual(products.map((product) => product.id), ['arrival-gift']);
});

test('removed products stay out of New Arrivals without being deleted from the catalog', () => {
  const products = [
    { id: 'photo-clock-c25cfdc9', isNewArrival: true },
    { id: 'eye-portrait-silver-pendant-duo-98d49627', isNewArrival: true },
    { id: 'acrylic-print-mockup-767c91f6', isNewArrival: true },
    { id: 'acrylic-print-mockup-370dac0c', isNewArrival: true },
    { id: 'photo-frame', isNewArrival: true },
    { id: 'another-arrival', isNewArrival: true },
  ];

  assert.deepEqual(filterNewArrivals(products).map((product) => product.id), ['another-arrival']);
});

test('new products are assigned to New Arrivals, not Collections', () => {
  const product = prepareNewArrivalProduct({
    catalog: 'featured',
    isNewArrival: false,
  });

  assert.equal(product.catalog, 'newArrivals');
  assert.equal(product.isNewArrival, true);
  assert.equal(
    mergeProductCatalog([product]).find((item) => item.id === product.id).catalog,
    'newArrivals',
  );
  assert.equal(
    belongsToCatalog(product, 'collections', new Set(catalogSources.collections.map((item) => item.id))),
    false,
  );
  assert.equal(
    belongsToCatalog(product, 'newArrivals', new Set()),
    true,
  );
});

test('Our Collections contains only its original twelve catalog products', () => {
  const collectionIds = new Set(catalogSources.collections.map((product) => product.id));
  const products = mergeProductCatalog([
    { id: 'legacy-new-gift', name: 'Legacy new gift', category: 'Gifts', price: 100, catalog: 'collections' },
  ]);
  const collection = products.filter((product) => belongsToCatalog(product, 'collections', collectionIds));

  assert.equal(collection.length, 12);
  assert.ok(collection.every((product) => collectionIds.has(product.id)));
});

test('recipient gift pages use distinct, available products', () => {
  const availableProductIds = new Set(Object.values(catalogSources).flat().map((product) => product.id));
  const productSelections = recipientCategories.map((category) => category.productIds.join(','));

  assert.equal(new Set(productSelections).size, recipientCategories.length);
  for (const category of recipientCategories) {
    assert.ok(category.description);
    assert.ok(category.productIds.length >= 5);
    assert.equal(new Set(category.productIds).size, category.productIds.length);
    assert.ok(category.productIds.every((productId) => availableProductIds.has(productId)));
  }
});

test('stored category values overlay static categories and inactive categories are hidden', () => {
  const original = giftCategories[0];
  const categories = mergeCategoryCatalog([
    { id: original.id, title: 'Updated anniversary gifts' },
    { id: giftCategories[1].id, isActive: false },
    { id: 'custom-category', title: 'Custom category' },
  ]);
  const withHidden = mergeCategoryCatalog([
    { id: giftCategories[1].id, isActive: false },
  ], { includeInactive: true });

  assert.equal(categories.find((category) => category.id === original.id).title, 'Updated anniversary gifts');
  assert.equal(categories.some((category) => category.id === giftCategories[1].id), false);
  assert.equal(withHidden.some((category) => category.id === giftCategories[1].id), true);
  assert.equal(categories.some((category) => category.id === 'custom-category'), true);
});
