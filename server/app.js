import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import AdminAuditLog from './models/AdminAuditLog.js';
import AdminSession from './models/AdminSession.js';
import AdminUser from './models/AdminUser.js';
import {
  clearAdminSessionCookie,
  createAdminSession,
  ensureInitialAdmin,
  hashAdminPassword,
  normalizeAdminEmail,
  performDummyPasswordCheck,
  recordFailedAdminLogin,
  requireAdmin,
  requireAdminRole,
  resolveAdminSession,
  setAdminSessionCookie,
  verifyAdminPassword,
} from './adminAuth.js';
import { connectToDatabase } from './db.js';
import customerAuthRouter from './customerAuth.js';
import { ensureCatalogMigrated } from './catalogMigration.js';
import { parseDateRange } from './dateRange.js';
import { parseProductImageDataUrl } from './productImage.js';
import {
  belongsToCatalog,
  catalogSources,
  filterNewArrivals,
  mergeCategoryCatalog,
  mergeProductCatalog,
} from './catalog.js';
import ContactEnquiry from './models/ContactEnquiry.js';
import Customer from './models/Customer.js';
import Order from './models/Order.js';
import Product from './models/Product.js';
import ProductCategory from './models/ProductCategory.js';
import commerceAdminRouter from './commerceAdmin.js';
import orderRouter from './orders.js';
import publicStoreRouter from './publicStore.js';
import storeAdminRouter from './storeAdmin.js';

const app = express();

app.disable('x-powered-by');
app.use('/api/orders', express.json({ limit: '6mb' }));
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_request, response) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;
  return response
    .status(isDatabaseConnected ? 200 : 503)
    .type('text/plain')
    .send(isDatabaseConnected ? 'status ok' : 'status unavailable');
});

app.use('/api/admin', async (_request, response, next) => {
  response.set('Cache-Control', 'no-store');
  try {
    await connectToDatabase();
    const adminConfigured = await ensureInitialAdmin();
    if (!adminConfigured) {
      return response.status(503).json({
        error: 'Admin sign-in is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD on the server.',
      });
    }
    await ensureCatalogMigrated();
    return next();
  } catch (error) {
    console.error('Admin database or bootstrap setup failed.', error);
    return response.status(503).json({ error: 'The admin service is temporarily unavailable.' });
  }
});

app.use('/api/admin/store', storeAdminRouter);
app.use('/api/admin/commerce', commerceAdminRouter);

async function ensureContactDatabase(_request, response, next) {
  try {
    await connectToDatabase();
    return next();
  } catch (error) {
    console.error('Contact database connection failed.', error);
    return response.status(503).json({
      error: 'The enquiry service is temporarily unavailable. Please try again later.',
    });
  }
}

async function ensureCatalogDatabase(_request, response, next) {
  try {
    await connectToDatabase();
    return next();
  } catch (error) {
    console.error('Product catalog database connection failed.', error);
    return response.status(503).json({
      error: 'The product catalog is temporarily unavailable. Please try again later.',
    });
  }
}

app.use('/api/orders', ensureCatalogDatabase, orderRouter);
app.use('/api/customer-auth', ensureCatalogDatabase, customerAuthRouter);
app.use('/api/store', ensureCatalogDatabase, publicStoreRouter);

app.get('/api/categories', ensureCatalogDatabase, async (_request, response) => {
  response.set('Cache-Control', 'no-store');
  const storedCategories = await ProductCategory.find().sort({ sortOrder: 1, title: 1 }).lean();
  const items = mergeCategoryCatalog(storedCategories);
  return response.json({ items, total: items.length });
});

app.get('/api/categories/:id/image', ensureCatalogDatabase, async (request, response) => {
  const category = await ProductCategory.findOne({ id: request.params.id }).select('image').lean();
  const uploadedImage = parseProductImageDataUrl(category?.image);
  if (!uploadedImage) return response.status(404).json({ error: 'Category image not found.' });
  response.set('Cache-Control', 'public, max-age=31536000, immutable');
  return response.type(uploadedImage.contentType).send(uploadedImage.bytes);
});

app.get('/api/products', ensureCatalogDatabase, async (request, response) => {
  const { catalog = 'all', search = '', category, sort = 'featured', newArrivals = 'false' } = request.query;
  const allowedCatalogs = ['all', ...Object.keys(catalogSources)];
  const allowedSorts = ['featured', 'price-asc', 'price-desc', 'rating', 'name', 'newest'];

  if (typeof catalog !== 'string' || !allowedCatalogs.includes(catalog)) {
    return response.status(400).json({ error: 'Choose a valid product catalog.' });
  }
  if (typeof search !== 'string' || search.length > 100) {
    return response.status(400).json({ error: 'Search must be 100 characters or fewer.' });
  }
  if (category !== undefined && (typeof category !== 'string' || category.length > 80)) {
    return response.status(400).json({ error: 'Choose a valid product category.' });
  }
  if (typeof sort !== 'string' || !allowedSorts.includes(sort)) {
    return response.status(400).json({ error: 'Choose a valid product sort order.' });
  }
  if (typeof newArrivals !== 'string' || !['true', 'false'].includes(newArrivals)) {
    return response.status(400).json({ error: 'newArrivals must be true or false.' });
  }

  const parsePrice = (value, label) => {
    if (value === undefined) return { value: undefined };
    if (typeof value !== 'string' || value.trim() === '') {
      return { error: `${label} must be a non-negative number.` };
    }
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      return { error: `${label} must be a non-negative number.` };
    }
    return { value: parsed };
  };
  const minPriceResult = parsePrice(request.query.minPrice, 'Minimum price');
  const maxPriceResult = parsePrice(request.query.maxPrice, 'Maximum price');
  if (minPriceResult.error) return response.status(400).json({ error: minPriceResult.error });
  if (maxPriceResult.error) return response.status(400).json({ error: maxPriceResult.error });
  if (
    minPriceResult.value !== undefined
    && maxPriceResult.value !== undefined
    && minPriceResult.value > maxPriceResult.value
  ) {
    return response.status(400).json({ error: 'Minimum price cannot exceed maximum price.' });
  }

  const storedProducts = newArrivals === 'true'
    ? await Product.aggregate([
        { $match: { isNewArrival: true } },
        {
          $project: {
            _id: 0,
            id: 1,
            name: 1,
            category: 1,
            categoryId: 1,
            catalog: 1,
            price: 1,
            originalPrice: 1,
            description: 1,
            image: {
              $cond: [
                { $eq: [{ $substrBytes: [{ $ifNull: ['$image', ''] }, 0, 5] }, 'data:'] },
                {
                  $concat: [
                    '/api/products/',
                    '$id',
                    '/image?v=',
                    { $toString: { $toLong: { $ifNull: ['$updatedAt', '$createdAt'] } } },
                  ],
                },
                { $ifNull: ['$image', ''] },
              ],
            },
            images: 1,
            sku: 1,
            stock: 1,
            lowStockThreshold: 1,
            trackInventory: 1,
            isInStock: 1,
            isActive: 1,
            isBestSeller: 1,
            isNewArrival: 1,
            sortOrder: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
      ])
    : await Product.find().lean();
  const catalogProducts = mergeProductCatalog(storedProducts);
  const eligibleProducts = newArrivals === 'true' ? filterNewArrivals(catalogProducts) : catalogProducts;
  const sourceIds = catalog === 'all'
    ? null
    : new Set(catalogSources[catalog].map((product) => product.id));
  const term = search.trim().toLowerCase();
  const products = eligibleProducts.filter((product) => {
    const matchesCatalog = !sourceIds || belongsToCatalog(product, catalog, sourceIds);
    const matchesSearch = !term
      || `${product.name} ${product.category} ${product.description ?? ''} ${product.badge ?? ''}`
        .toLowerCase()
        .includes(term);
    const matchesCategory = !category
      || product.categoryId === category
      || product.category === category
      || product.menuCategoryId === category;
    const matchesMinPrice = minPriceResult.value === undefined || product.price >= minPriceResult.value;
    const matchesMaxPrice = maxPriceResult.value === undefined || product.price <= maxPriceResult.value;
    return matchesCatalog && matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice;
  });

  products.sort((first, second) => {
    if (sort === 'newest') return (Date.parse(second.createdAt) || 0) - (Date.parse(first.createdAt) || 0);
    if (sort === 'price-asc') return first.price - second.price;
    if (sort === 'price-desc') return second.price - first.price;
    if (sort === 'rating') return (second.rating ?? 0) - (first.rating ?? 0);
    if (sort === 'name') return first.name.localeCompare(second.name);
    return 0;
  });

  return response.json({ items: products, total: products.length, catalog });
});

app.get('/api/products/:id/image', ensureCatalogDatabase, async (request, response) => {
  const product = await Product.findOne({ id: request.params.id }).select('image').lean();
  const uploadedImage = parseProductImageDataUrl(product?.image);
  if (!uploadedImage) return response.status(404).json({ error: 'Product image not found.' });
  response.set('Cache-Control', 'public, max-age=31536000, immutable');
  return response.type(uploadedImage.contentType).send(uploadedImage.bytes);
});

app.get('/api/products/:id', ensureCatalogDatabase, async (request, response) => {
  const storedProducts = await Product.find().lean();
  const product = mergeProductCatalog(storedProducts).find((item) => item.id === request.params.id);
  if (!product) return response.status(404).json({ error: 'We could not find that gift.' });
  return response.json({ item: product });
});

app.post('/api/contact', ensureContactDatabase, async (request, response) => {
  const body = request.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Please submit a valid contact enquiry.' });
  }

  const enquiry = new ContactEnquiry({
    fullName: body.fullName,
    email: body.email,
    phone: body.phone,
    subject: body.subject,
    message: body.message,
  });

  try {
    await enquiry.validate();
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({
        error: 'Please check the contact details and message, then try again.',
      });
    }
    console.error('Contact enquiry validation failed.', error);
    return response.status(500).json({ error: 'We could not validate your enquiry.' });
  }

  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({
      error: 'The enquiry service is temporarily unavailable. Please try again later.',
    });
  }

  try {
    await enquiry.save();
    return response.status(201).json({ message: 'Thank you. Your message has been received.' });
  } catch (error) {
    console.error('Contact enquiry could not be saved.', error);
    return response.status(500).json({ error: 'We could not save your message. Please try again.' });
  }
});

app.post('/api/admin/login', async (request, response) => {
  const { email, password } = request.body || {};
  if (
    typeof email !== 'string'
    || email.length > 254
    || typeof password !== 'string'
    || password.length > 1024
  ) {
    return response.status(400).json({ error: 'Enter a valid email address and password.' });
  }

  const adminUser = await AdminUser.findOne({ email: normalizeAdminEmail(email) }).select('+passwordHash');
  if (!adminUser) {
    await performDummyPasswordCheck(password);
    return response.status(401).json({ error: 'The email or password is incorrect.' });
  }

  const now = new Date();
  if (adminUser.lockedUntil && adminUser.lockedUntil > now) {
    return response.status(429).json({ error: 'Too many sign-in attempts. Try again in 15 minutes.' });
  }

  const passwordMatches = await verifyAdminPassword(password, adminUser.passwordHash);
  if (!passwordMatches || !adminUser.isActive) {
    await recordFailedAdminLogin(adminUser);
    await AdminAuditLog.create({
      adminUser: adminUser._id,
      action: 'admin.login_failed',
      ipAddress: String(request.ip || '').slice(0, 64),
      userAgent: String(request.get('user-agent') || '').slice(0, 500),
    });
    return response.status(401).json({ error: 'The email or password is incorrect.' });
  }

  adminUser.failedLoginAttempts = 0;
  adminUser.lockedUntil = null;
  adminUser.lastLoginAt = now;
  await adminUser.save();

  const { token } = await createAdminSession(adminUser, request);
  await AdminAuditLog.create({
    adminUser: adminUser._id,
    action: 'admin.login',
    ipAddress: String(request.ip || '').slice(0, 64),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
  });
  setAdminSessionCookie(response, token);

  return response.json({
    user: {
      id: adminUser.id,
      email: adminUser.email,
      name: adminUser.name,
      role: adminUser.role,
    },
  });
});

app.get('/api/admin/session', requireAdmin, (request, response) => response.json({
  user: {
    id: request.adminUser.id,
    email: request.adminUser.email,
    name: request.adminUser.name,
    role: request.adminUser.role,
  },
  sessionId: request.adminSession.id,
}));

app.post('/api/admin/logout', async (request, response) => {
  const resolved = await resolveAdminSession(request);
  if (resolved) {
    await AdminSession.deleteOne({ _id: resolved.session._id });
    await AdminAuditLog.create({
      adminUser: resolved.adminUser._id,
      action: 'admin.logout',
      ipAddress: String(request.ip || '').slice(0, 64),
      userAgent: String(request.get('user-agent') || '').slice(0, 500),
    });
  }
  clearAdminSessionCookie(response);
  return response.json({ message: 'You have been signed out.' });
});

app.get('/api/admin/overview', requireAdmin, async (request, response) => {
  const range = parseDateRange(request.query.from, request.query.to, undefined, request.query.timeZone);
  if (!range) return response.status(400).json({ error: 'Choose a valid date range of up to 366 days.' });
  const [totalEnquiries, enquiriesInRange, storedProducts, totalOrders, totalCustomers, revenueResult] = await Promise.all([
    ContactEnquiry.countDocuments(),
    ContactEnquiry.countDocuments({
      createdAt: { $gte: range.start, $lte: range.end },
    }),
    Product.find().lean(),
    Order.countDocuments({ status: { $ne: 'cancelled' } }),
    Customer.countDocuments(),
    Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
          status: { $ne: 'cancelled' },
          createdAt: { $gte: range.start, $lte: range.end },
        },
      },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
  ]);
  const products = mergeProductCatalog(storedProducts);
  const outOfStockProducts = products.filter(
    (product) => product.isInStock === false,
  ).length;
  return response.json({
    totalEnquiries,
    enquiriesInRange,
    totalProducts: products.length,
    outOfStockProducts,
    totalOrders,
    totalCustomers,
    revenueInRange: revenueResult[0]?.total || 0,
  });
});

app.get('/api/admin/enquiries', requireAdmin, async (request, response) => {
  const { page = '1', search = '' } = request.query;
  const pageNumber = Number(page);
  if (!Number.isInteger(pageNumber) || pageNumber < 1 || pageNumber > 100000) {
    return response.status(400).json({ error: 'Choose a valid enquiry page.' });
  }
  if (typeof search !== 'string' || search.length > 100) {
    return response.status(400).json({ error: 'Search must be 100 characters or fewer.' });
  }

  const filter = {};
  const term = search.trim();
  if (term) {
    const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const expression = new RegExp(escapedTerm, 'i');
    filter.$or = [
      { fullName: expression },
      { email: expression },
      { subject: expression },
      { message: expression },
    ];
  }

  const pageSize = 25;
  const [items, total] = await Promise.all([
    ContactEnquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize)
      .lean(),
    ContactEnquiry.countDocuments(filter),
  ]);
  return response.json({
    items,
    page: pageNumber,
    pageSize,
    total,
    pages: Math.ceil(total / pageSize),
  });
});

app.get('/api/admin/sessions', requireAdmin, async (request, response) => {
  const sessions = await AdminSession.find({ adminUser: request.adminUser._id })
    .sort({ createdAt: -1 })
    .select('userAgent ipAddress expiresAt createdAt')
    .lean();
  return response.json({
    items: sessions.map((session) => ({
      ...session,
      isCurrent: String(session._id) === String(request.adminSession._id),
    })),
  });
});

app.delete('/api/admin/sessions/:sessionId', requireAdmin, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.sessionId)) {
    return response.status(400).json({ error: 'Choose a valid admin session.' });
  }

  const session = await AdminSession.findOne({
    _id: request.params.sessionId,
    adminUser: request.adminUser._id,
  });
  if (!session) return response.status(404).json({ error: 'That admin session was not found.' });

  await session.deleteOne();
  if (String(session._id) === String(request.adminSession._id)) clearAdminSessionCookie(response);
  return response.json({ message: 'The admin session was revoked.' });
});

app.patch('/api/admin/profile', requireAdmin, async (request, response) => {
  const { name, email } = request.body || {};
  if (
    typeof name !== 'string'
    || name.trim().length < 2
    || name.trim().length > 100
    || typeof email !== 'string'
    || email.trim().length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return response.status(400).json({ error: 'Enter a valid name and email address.' });
  }

  request.adminUser.name = name.trim();
  request.adminUser.email = normalizeAdminEmail(email);
  await request.adminUser.save();
  return response.json({
    user: {
      id: request.adminUser.id,
      email: request.adminUser.email,
      name: request.adminUser.name,
      role: request.adminUser.role,
    },
  });
});

app.post('/api/admin/change-password', requireAdmin, async (request, response) => {
  const { currentPassword, newPassword } = request.body || {};
  if (
    typeof currentPassword !== 'string'
    || typeof newPassword !== 'string'
    || newPassword.length < 12
    || newPassword.length > 1024
  ) {
    return response.status(400).json({ error: 'Enter your current password and a new password of at least 12 characters.' });
  }

  const adminUser = await AdminUser.findById(request.adminUser._id).select('+passwordHash');
  if (!await verifyAdminPassword(currentPassword, adminUser.passwordHash)) {
    return response.status(400).json({ error: 'The current password is incorrect.' });
  }

  adminUser.passwordHash = await hashAdminPassword(newPassword);
  adminUser.failedLoginAttempts = 0;
  adminUser.lockedUntil = null;
  await adminUser.save();
  await AdminSession.deleteMany({ adminUser: adminUser._id });
  await AdminAuditLog.create({
    adminUser: adminUser._id,
    action: 'admin.password_changed',
    ipAddress: String(request.ip || '').slice(0, 64),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
  });
  clearAdminSessionCookie(response);
  return response.json({ message: 'Password changed. Please sign in again.' });
});

app.get('/api/admin/users', requireAdmin, requireAdminRole('super_admin'), async (_request, response) => {
  const items = await AdminUser.find()
    .sort({ createdAt: -1 })
    .select('name email role isActive lastLoginAt createdAt')
    .lean();
  return response.json({ items });
});

app.post('/api/admin/users', requireAdmin, requireAdminRole('super_admin'), async (request, response) => {
  const { name, email, password, role } = request.body || {};
  const allowedRoles = ['super_admin', 'manager', 'staff'];
  if (
    typeof name !== 'string'
    || name.trim().length < 2
    || name.trim().length > 100
    || typeof email !== 'string'
    || email.trim().length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    || typeof password !== 'string'
    || password.length < 12
    || password.length > 1024
    || !allowedRoles.includes(role)
  ) {
    return response.status(400).json({
      error: 'Enter a valid name, email, password of at least 12 characters, and admin role.',
    });
  }

  const adminUser = await AdminUser.create({
    name: name.trim(),
    email: normalizeAdminEmail(email),
    passwordHash: await hashAdminPassword(password),
    role,
  }).catch((error) => {
    if (error.code === 11000) return null;
    throw error;
  });
  if (!adminUser) return response.status(409).json({ error: 'An admin account already uses that email.' });
  await AdminAuditLog.create({
    adminUser: request.adminUser._id,
    action: 'admin.user_created',
    ipAddress: String(request.ip || '').slice(0, 64),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
    metadata: { targetUserId: String(adminUser._id), role },
  });

  return response.status(201).json({
    user: {
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: adminUser.role,
      isActive: adminUser.isActive,
    },
  });
});

app.patch('/api/admin/users/:userId', requireAdmin, requireAdminRole('super_admin'), async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.userId)) {
    return response.status(400).json({ error: 'Choose a valid admin user.' });
  }
  if (String(request.adminUser._id) === request.params.userId) {
    return response.status(400).json({ error: 'Update your own profile from account settings.' });
  }

  const { role, isActive } = request.body || {};
  const allowedRoles = ['super_admin', 'manager', 'staff'];
  if (
    (role !== undefined && !allowedRoles.includes(role))
    || (isActive !== undefined && typeof isActive !== 'boolean')
    || (role === undefined && isActive === undefined)
  ) {
    return response.status(400).json({ error: 'Provide a valid role or active status.' });
  }

  const targetUser = await AdminUser.findById(request.params.userId);
  if (!targetUser) return response.status(404).json({ error: 'That admin user was not found.' });

  const nextRole = role ?? targetUser.role;
  const nextIsActive = isActive ?? targetUser.isActive;
  if (targetUser.role === 'super_admin' && targetUser.isActive && (nextRole !== 'super_admin' || !nextIsActive)) {
    const activeSuperAdmins = await AdminUser.countDocuments({ role: 'super_admin', isActive: true });
    if (activeSuperAdmins <= 1) {
      return response.status(409).json({ error: 'At least one active super administrator must remain.' });
    }
  }

  const previous = { role: targetUser.role, isActive: targetUser.isActive };
  targetUser.role = nextRole;
  targetUser.isActive = nextIsActive;
  await targetUser.save();
  if (!targetUser.isActive) await AdminSession.deleteMany({ adminUser: targetUser._id });
  await AdminAuditLog.create({
    adminUser: request.adminUser._id,
    action: 'admin.user_updated',
    ipAddress: String(request.ip || '').slice(0, 64),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
    metadata: {
      targetUserId: String(targetUser._id),
      previous,
      current: { role: targetUser.role, isActive: targetUser.isActive },
    },
  });

  return response.json({
    user: {
      id: targetUser.id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      isActive: targetUser.isActive,
    },
  });
});

app.use((error, request, response, _next) => {
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Your request is too large. Reduce the image size or remove an attachment and try again.' });
  }
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Please submit valid JSON data.' });
  }
  if (error.code === 11000) {
    return response.status(409).json({ error: 'That email address is already in use.' });
  }
  console.error('Unexpected API error.', error);
  return response.status(500).json({ error: 'The service encountered an error.' });
});

export default app;
