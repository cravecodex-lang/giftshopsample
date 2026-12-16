import { randomUUID } from 'node:crypto';
import express from 'express';
import { giftCategories } from '../src/data/giftCategories.js';
import { requireAdmin, requireAdminRole } from './adminAuth.js';
import {
  mergeCategoryCatalog,
  mergeProductCatalog,
  prepareNewArrivalProduct,
  staticCategoriesById,
  staticProductsById,
} from './catalog.js';
import Product from './models/Product.js';
import ProductCategory from './models/ProductCategory.js';
import { parseProductImageDataUrl } from './productImage.js';

const router = express.Router();
const productFields = [
  'name',
  'category',
  'categoryId',
  'catalog',
  'price',
  'originalPrice',
  'description',
  'image',
  'images',
  'sku',
  'stock',
  'lowStockThreshold',
  'trackInventory',
  'isInStock',
  'isActive',
  'isBestSeller',
  'isNewArrival',
  'sortOrder',
];

router.use(requireAdmin);

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

function validImageUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return false;
  if (value === '' || (value.startsWith('/') && !value.startsWith('//'))) return true;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function validCategoryImage(value) {
  if (typeof value !== 'string') return false;
  return value === ''
    || (value.startsWith('data:')
      ? Boolean(parseProductImageDataUrl(value))
      : validImageUrl(value));
}

function publicProduct(product) {
  return mergeProductCatalog([product.toObject()]).find((item) => item.id === product.id);
}

function normalizeProduct(body, current = {}) {
  const updates = {};
  for (const field of productFields) {
    if (Object.hasOwn(body, field)) updates[field] = body[field];
  }
  const product = { ...current, ...updates };

  const validPrice = (value) => (
    (typeof value === 'number' || (typeof value === 'string' && value.trim() !== ''))
    && Number.isFinite(Number(value))
  );
  if (
    typeof product.name !== 'string'
    || product.name.trim().length < 2
    || product.name.trim().length > 160
    || typeof product.category !== 'string'
    || product.category.trim().length < 2
    || product.category.trim().length > 80
    || !validPrice(product.price)
    || Number(product.price) < 0
    || Number(product.price) > 10000000
  ) {
    return { error: 'Enter a product name, category, and valid non-negative price.' };
  }
  if (product.catalog !== undefined && !['featured', 'collections', 'personalized', 'newArrivals'].includes(product.catalog)) {
    return { error: 'Choose a valid product catalog.' };
  }
  if (product.originalPrice !== undefined && product.originalPrice !== null) {
    if (!Number.isFinite(Number(product.originalPrice)) || Number(product.originalPrice) < 0) {
      return { error: 'Original price must be a non-negative number.' };
    }
    product.originalPrice = Number(product.originalPrice);
  }
  const image = product.image || '';
  const validProductImage = image === ''
    || (typeof image === 'string' && (image.startsWith('data:')
      ? Boolean(parseProductImageDataUrl(image))
      : validImageUrl(image)));
  if (!validProductImage) {
    return { error: 'Upload a valid JPG, PNG, or WebP image under 1 MB, or use a valid site image path.' };
  }
  if (product.images === undefined) product.images = [];
  if (!Array.isArray(product.images) || product.images.some((image) => !validImageUrl(image))) {
    return { error: 'Product images must be HTTPS URLs or paths within the site.' };
  }
  for (const field of ['stock', 'lowStockThreshold', 'sortOrder']) {
    if (product[field] !== undefined && product[field] !== null) {
      if (!Number.isInteger(Number(product[field])) || Number(product[field]) < 0) {
        return { error: `${field} must be a non-negative whole number.` };
      }
      product[field] = Number(product[field]);
    }
  }
  for (const field of ['trackInventory', 'isInStock', 'isActive', 'isBestSeller', 'isNewArrival']) {
    if (product[field] !== undefined && typeof product[field] !== 'boolean') {
      return { error: `${field} must be true or false.` };
    }
    if (product.trackInventory && (product.stock === undefined || product.stock === null)) {
      return { error: 'Enter a stock quantity to enable inventory tracking.' };
    }
  }
  if (product.description !== undefined && (typeof product.description !== 'string' || product.description.length > 4000)) {
    return { error: 'Product description must be 4,000 characters or fewer.' };
  }
  if (product.sku !== undefined && (typeof product.sku !== 'string' || product.sku.length > 80)) {
    return { error: 'SKU must be 80 characters or fewer.' };
  }

  const value = {};
  for (const field of productFields) {
    if (product[field] !== undefined) value[field] = product[field];
  }
  value.name = product.name.trim();
  value.category = product.category.trim();
  value.price = Number(product.price);
  value.description = (product.description || '').trim();
  value.image = (product.image || '/gift-box-3d.png').trim();
  return { value };
}

function getCategoryBase(id) {
  return giftCategories.find((category) => category.id === id);
}

router.get('/products', async (request, response) => {
  const records = await Product.find().lean();
  const includeInactive = request.query.includeHidden === 'true';
  const term = typeof request.query.search === 'string' ? request.query.search.trim().toLowerCase() : '';
  const category = typeof request.query.category === 'string' ? request.query.category : '';
  const products = mergeProductCatalog(records, { includeInactive })
    .filter((product) => (!term || `${product.id} ${product.name} ${product.category} ${product.sku || ''}`.toLowerCase().includes(term)))
    .filter((product) => (!category || product.categoryId === category || product.category === category))
    .sort((first, second) => first.name.localeCompare(second.name));
  return response.json({ items: products, total: products.length });
});

router.post('/products', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const body = request.body || {};
  if (typeof body.isInStock !== 'boolean') {
    return response.status(400).json({ error: 'Choose In stock or Out of stock.' });
  }
  const nameSeed = typeof body.name === 'string' && body.name.trim() ? body.name : 'gift';
  const id = typeof body.id === 'string' && body.id.trim()
    ? slugify(body.id)
    : `${slugify(nameSeed)}-${randomUUID().slice(0, 8)}`;
  if (!id) return response.status(400).json({ error: 'Enter a valid product name or ID.' });

  const existing = await Product.findOne({ id }).lean();
  if (existing || staticProductsById.has(id)) {
    return response.status(409).json({ error: 'A product with that ID already exists.' });
  }
  const normalized = normalizeProduct(prepareNewArrivalProduct(body), {
    trackInventory: false,
    isInStock: body.isInStock,
    catalog: 'newArrivals',
    isNewArrival: true,
  });
  if (normalized.error) return response.status(400).json({ error: normalized.error });

  try {
    const product = await Product.create({ ...normalized.value, id });
    return response.status(201).json({ item: publicProduct(product) });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'A product with that ID already exists.' });
    throw error;
  }
});

router.patch('/products/:id', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const { id } = request.params;
  const currentRecord = await Product.findOne({ id }).lean();
  const current = currentRecord || staticProductsById.get(id);
  if (!current) return response.status(404).json({ error: 'Product not found.' });

  const normalized = normalizeProduct(request.body || {}, current);
  if (normalized.error) return response.status(400).json({ error: normalized.error });
  const item = await Product.findOneAndUpdate(
    { id },
    { ...normalized.value, id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return response.json({ item: publicProduct(item) });
});

router.delete('/products/:id', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const { id } = request.params;
  const currentRecord = await Product.findOne({ id }).lean();
  const current = currentRecord || staticProductsById.get(id);
  if (!current) return response.status(404).json({ error: 'Product not found.' });
  if (currentRecord) {
    await Product.deleteOne({ id });
  } else {
    await Product.findOneAndUpdate(
      { id },
      { ...normalizeProduct({ isActive: false }, current).value, id },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }
  return response.json({ message: 'Product removed from the catalog.' });
});

router.patch('/products/:id/inventory', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const { id } = request.params;
  const currentRecord = await Product.findOne({ id }).lean();
  const current = currentRecord || staticProductsById.get(id);
  if (!current) return response.status(404).json({ error: 'Product not found.' });
  const { isInStock } = request.body || {};
  if (typeof isInStock !== 'boolean') {
    return response.status(400).json({ error: 'Choose In stock or Out of stock.' });
  }
  const normalized = normalizeProduct({
    isInStock,
    trackInventory: false,
  }, current);
  if (normalized.error) return response.status(400).json({ error: normalized.error });
  const item = await Product.findOneAndUpdate(
    { id },
    { ...normalized.value, id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return response.json({ item: publicProduct(item) });
});

router.get('/categories', async (request, response) => {
  const storedCategories = await ProductCategory.find().sort({ sortOrder: 1, title: 1 }).lean();
  const items = mergeCategoryCatalog(storedCategories, {
    includeInactive: request.query.includeHidden === 'true',
  });
  return response.json({ items, total: items.length });
});

router.post('/categories', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const { title, subtitle = '', image = '', id: requestedId } = request.body || {};
  if (
    typeof title !== 'string'
    || title.trim().length < 2
    || title.trim().length > 100
    || typeof subtitle !== 'string'
    || subtitle.length > 240
    || !validCategoryImage(image)
  ) {
    return response.status(400).json({ error: 'Enter a category title, subtitle, and valid image path.' });
  }
  const id = slugify(typeof requestedId === 'string' && requestedId.trim() ? requestedId : title);
  if (!id) return response.status(400).json({ error: 'Enter a valid category ID.' });
  if (staticCategoriesById.has(id) || await ProductCategory.exists({ id })) {
    return response.status(409).json({ error: 'A category with that ID already exists.' });
  }
  const item = await ProductCategory.create({ id, title: title.trim(), subtitle: subtitle.trim(), image: image.trim() });
  return response.status(201).json({ item });
});

router.patch('/categories/:id', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const currentRecord = await ProductCategory.findOne({ id: request.params.id }).lean();
  const current = currentRecord || getCategoryBase(request.params.id);
  if (!current) return response.status(404).json({ error: 'Category not found.' });
  const body = request.body || {};
  const title = body.title ?? current.title;
  const subtitle = body.subtitle ?? current.subtitle ?? '';
  const image = body.image ?? current.image ?? '';
  if (
    typeof title !== 'string'
    || title.trim().length < 2
    || title.trim().length > 100
    || typeof subtitle !== 'string'
    || subtitle.length > 240
    || !validCategoryImage(image)
    || (body.isActive !== undefined && typeof body.isActive !== 'boolean')
  ) {
    return response.status(400).json({ error: 'Enter valid category details.' });
  }
  const updates = { title: title.trim(), subtitle: subtitle.trim(), image: image.trim() };
  if (body.isActive !== undefined) updates.isActive = body.isActive;
  if (current.sortOrder !== undefined) updates.sortOrder = current.sortOrder;
  const item = await ProductCategory.findOneAndUpdate(
    { id: request.params.id },
    { ...updates, id: request.params.id },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return response.json({ item });
});

router.delete('/categories/:id', requireAdminRole('super_admin', 'manager'), async (request, response) => {
  const currentRecord = await ProductCategory.findOne({ id: request.params.id }).lean();
  const current = currentRecord || getCategoryBase(request.params.id);
  if (!current) return response.status(404).json({ error: 'Category not found.' });
  if (currentRecord) {
    await ProductCategory.deleteOne({ id: request.params.id });
  } else {
    await ProductCategory.findOneAndUpdate(
      { id: request.params.id },
      { id: request.params.id, isActive: false },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }
  return response.json({ message: 'Category removed from the catalog.' });
});

export default router;
