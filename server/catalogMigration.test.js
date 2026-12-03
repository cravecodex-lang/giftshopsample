import assert from 'node:assert/strict';
import test from 'node:test';
import { createCatalogUpsertOperations, runCatalogMigration } from './catalogMigration.js';
import { catalogSources, staticCategoriesById, staticProducts } from './catalog.js';

test('built-in catalog upserts preserve existing records and map source catalogs', () => {
  const operations = createCatalogUpsertOperations();
  const products = operations.products.map((operation) => operation.updateOne);
  const categories = operations.categories.map((operation) => operation.updateOne);

  assert.deepEqual(products.map(({ filter }) => filter.id), staticProducts.map((product) => product.id));
  assert.deepEqual(categories.map(({ filter }) => filter.id), [...staticCategoriesById.keys()]);
  assert.ok([...products, ...categories].every(({ upsert, update }) => (
    upsert === true && Object.hasOwn(update, '$setOnInsert') && !Object.hasOwn(update, '$set')
  )));

  const personalized = products.find(({ filter }) => filter.id === 'personalized-photo-mug');
  assert.equal(personalized.update.$setOnInsert.catalog, 'personalized');
  assert.equal(personalized.update.$setOnInsert.isBestSeller, true);
  assert.equal(catalogSources.collections.some((product) => product.id === personalized.filter.id), false);
});

test('catalog migration writes idempotent upserts to both MongoDB models', async () => {
  const writes = [];
  const model = (name) => ({
    async bulkWrite(operations, options) {
      writes.push({ name, operations, options });
      return { upsertedCount: operations.length };
    },
  });

  const result = await runCatalogMigration({
    productModel: model('products'),
    categoryModel: model('categories'),
  });

  assert.equal(writes.length, 2);
  assert.deepEqual(writes.map(({ name }) => name), ['products', 'categories']);
  assert.ok(writes.every(({ options }) => options.ordered === false && options.timestamps === false));
  assert.equal(result.productsInserted, staticProducts.length);
  assert.equal(result.categoriesInserted, staticCategoriesById.size);
});
