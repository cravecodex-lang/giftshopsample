import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterNewArrivals,
  mergeCategoryCatalog,
  mergeProductCatalog,
  prepareNewCollectionProduct,
  staticProductsById,
} from './catalog.js';
import { giftCategories } from '../src/data/giftCategories.js';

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

test('new-arrival listings include only products flagged for the section', () => {
  const products = filterNewArrivals([
    { id: 'arrival-gift', isNewArrival: true },
    { id: 'regular-gift', isNewArrival: false },
    { id: 'legacy-gift' },
  ]);

  assert.deepEqual(products.map((product) => product.id), ['arrival-gift']);
});

test('new products are assigned to Collection products and New Arrivals', () => {
  const product = prepareNewCollectionProduct({
    catalog: 'featured',
    isNewArrival: false,
  });

  assert.equal(product.catalog, 'collections');
  assert.equal(product.isNewArrival, true);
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
