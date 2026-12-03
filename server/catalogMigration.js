import Product from './models/Product.js';
import ProductCategory from './models/ProductCategory.js';
import {
  catalogSources,
  staticCategoriesById,
  staticProducts,
} from './catalog.js';

let catalogMigrationPromise;

export function createCatalogUpsertOperations() {
  const catalogByProductId = new Map();
  for (const [catalog, products] of Object.entries(catalogSources)) {
    for (const product of products) {
      if (!catalogByProductId.has(product.id)) catalogByProductId.set(product.id, catalog);
    }
  }

  const products = staticProducts.map((product) => {
    const badge = typeof product.badge === 'string' ? product.badge.toLowerCase() : '';
    const document = {
      id: product.id,
      name: product.name,
      category: product.category,
      catalog: catalogByProductId.get(product.id) || 'collections',
      price: Number(product.price),
      originalPrice: product.originalPrice ?? null,
      description: product.description || '',
      image: product.image || '',
      images: Array.isArray(product.images) ? product.images : [],
      sku: product.sku || '',
      stock: product.stock ?? null,
      lowStockThreshold: product.lowStockThreshold ?? 10,
      trackInventory: product.trackInventory ?? false,
      isActive: product.isActive !== false,
      isBestSeller: product.isBestSeller ?? badge === 'bestseller',
      isNewArrival: product.isNewArrival ?? badge === 'new',
      sortOrder: product.sortOrder ?? 0,
    };
    if (product.categoryId) document.categoryId = product.categoryId;

    return {
      updateOne: {
        filter: { id: product.id },
        update: { $setOnInsert: document },
        upsert: true,
      },
    };
  });

  const categories = [...staticCategoriesById.values()].map((category, index) => ({
    updateOne: {
      filter: { id: category.id },
      update: {
        $setOnInsert: {
          id: category.id,
          title: category.title,
          subtitle: category.subtitle || '',
          image: category.image || '',
          isActive: category.isActive !== false,
          sortOrder: category.sortOrder ?? index,
        },
      },
      upsert: true,
    },
  }));

  return { products, categories };
}

export async function runCatalogMigration({
  productModel = Product,
  categoryModel = ProductCategory,
} = {}) {
  const operations = createCatalogUpsertOperations();
  const [productResult, categoryResult] = await Promise.all([
    productModel.bulkWrite(operations.products, { ordered: false, timestamps: false }),
    categoryModel.bulkWrite(operations.categories, { ordered: false, timestamps: false }),
  ]);
  return {
    productsInserted: productResult.upsertedCount || 0,
    categoriesInserted: categoryResult.upsertedCount || 0,
  };
}

export function ensureCatalogMigrated() {
  if (!catalogMigrationPromise) {
    catalogMigrationPromise = runCatalogMigration()
      .then((result) => {
        if (result.productsInserted || result.categoriesInserted) {
          console.info(
            `Imported ${result.productsInserted} built-in products and ${result.categoriesInserted} built-in categories into MongoDB.`,
          );
        }
        return result;
      })
      .catch((error) => {
        catalogMigrationPromise = undefined;
        throw error;
      });
  }
  return catalogMigrationPromise;
}
