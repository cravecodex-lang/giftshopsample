import express from 'express';
import mongoose from 'mongoose';
import { requireAdmin, requireAdminRole } from './adminAuth.js';
import Customer from './models/Customer.js';
import Discount from './models/Discount.js';
import Order from './models/Order.js';
import Product from './models/Product.js';
import Review from './models/Review.js';
import StoreSettings from './models/StoreSettings.js';

const router = express.Router();
const canManage = requireAdminRole('super_admin', 'manager');
const orderStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
const orderTransitions = {
  pending_payment: ['cancelled'],
  placed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};
const defaultSettings = {
  key: 'store',
  storeName: "Lina's Mr & Mrs Gifts",
  contactEmail: '',
  contactPhone: '',
  address: '',
  workingHours: '',
  shippingFee: 0,
  freeShippingThreshold: 0,
  allowCashOnDelivery: true,
  allowRazorpay: true,
};

router.use(requireAdmin);

function parsePage(query) {
  const page = Number(query.page || 1);
  return Number.isInteger(page) && page >= 1 && page <= 10000 ? page : null;
}

function escapedSearch(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/orders', async (request, response) => {
  const page = parsePage(request.query);
  const { search = '', status = '' } = request.query;
  if (!page || typeof search !== 'string' || search.length > 100) {
    return response.status(400).json({ error: 'Choose a valid order page and search term.' });
  }
  if (status && !['pending_payment', ...orderStatuses].includes(status)) {
    return response.status(400).json({ error: 'Choose a valid order status.' });
  }
  const filter = {};
  if (status) filter.status = status;
  if (search.trim()) {
    const expression = new RegExp(escapedSearch(search.trim()), 'i');
    filter.$or = [
      { orderNumber: expression },
      { 'customer.name': expression },
      { 'customer.email': expression },
      { 'customer.phone': expression },
    ];
  }
  const pageSize = 25;
  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Order.countDocuments(filter),
  ]);
  return response.json({ items, page, pageSize, total, pages: Math.ceil(total / pageSize) });
});

router.patch('/orders/:orderId', canManage, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.orderId)) {
    return response.status(400).json({ error: 'Choose a valid order.' });
  }
  const { status, paymentStatus } = request.body || {};
  if (
    (status !== undefined && !orderStatuses.includes(status))
    || (paymentStatus !== undefined && paymentStatus !== 'paid')
    || (status === undefined && paymentStatus === undefined)
  ) {
    return response.status(400).json({ error: 'Provide a valid order status or payment confirmation.' });
  }
  if (paymentStatus === 'paid' && status !== undefined) {
    return response.status(400).json({ error: 'Update the order status and payment confirmation separately.' });
  }
  if (paymentStatus === 'paid') {
    const order = await Order.findById(request.params.orderId);
    if (!order) return response.status(404).json({ error: 'Order not found.' });
    if (order.paymentMethod !== 'cod' || order.status !== 'delivered') {
      return response.status(409).json({ error: 'Only delivered cash-on-delivery orders can be marked paid.' });
    }
    order.paymentStatus = 'paid';
    await order.save();
    return response.json({ item: order });
  }

  const session = await mongoose.startSession();
  let updatedOrder;
  try {
    await session.withTransaction(async () => {
      const order = await Order.findById(request.params.orderId).session(session);
      if (!order) {
        const error = new Error('Order not found.');
        error.status = 404;
        throw error;
      }
      if (status === order.status) {
        updatedOrder = order;
        return;
      }
      if (!orderTransitions[order.status]?.includes(status)) {
        const error = new Error(`Order cannot move from ${order.status} to ${status}.`);
        error.status = 409;
        throw error;
      }
      if (status === 'cancelled' && order.paymentStatus === 'paid') {
        const error = new Error('This paid order must be refunded through Razorpay before cancellation.');
        error.status = 409;
        throw error;
      }
      if (status === 'cancelled' && order.inventoryReserved) {
        for (const item of order.items) {
          if (!item.inventoryTracked) continue;
          await Product.updateOne({ id: item.productId }, { $inc: { stock: item.quantity } }, { session });
        }
        order.inventoryReserved = false;
      }
      if (status === 'cancelled' && order.couponCode) {
        await Discount.updateOne(
          { code: order.couponCode, redeemedCount: { $gt: 0 } },
          { $inc: { redeemedCount: -1 } },
          { session },
        );
      }
      if (status === 'cancelled') {
        await Customer.updateOne(
          { email: order.customer.email, orderCount: { $gt: 0 } },
          { $inc: { orderCount: -1, lifetimeValue: -order.total } },
          { session },
        );
      }
      order.status = status;
      await order.save({ session });
      updatedOrder = order;
    });
  } catch (error) {
    if (error.status) return response.status(error.status).json({ error: error.message });
    throw error;
  } finally {
    await session.endSession();
  }
  return response.json({ item: updatedOrder });
});

router.get('/customers', async (request, response) => {
  const page = parsePage(request.query);
  const { search = '' } = request.query;
  if (!page || typeof search !== 'string' || search.length > 100) {
    return response.status(400).json({ error: 'Choose a valid customer page and search term.' });
  }
  const filter = {};
  if (search.trim()) {
    const expression = new RegExp(escapedSearch(search.trim()), 'i');
    filter.$or = [{ name: expression }, { email: expression }, { phone: expression }];
  }
  const pageSize = 25;
  const [items, total] = await Promise.all([
    Customer.find(filter).sort({ lastOrderAt: -1, createdAt: -1 }).skip((page - 1) * pageSize).limit(pageSize).lean(),
    Customer.countDocuments(filter),
  ]);
  return response.json({ items, page, pageSize, total, pages: Math.ceil(total / pageSize) });
});

function validateDiscount(body, current = {}) {
  const code = body.code ?? current.code ?? '';
  const type = body.type ?? current.type;
  const value = body.value ?? current.value;
  const minimumSubtotal = body.minimumSubtotal ?? current.minimumSubtotal ?? 0;
  const maxRedemptions = body.maxRedemptions === undefined ? current.maxRedemptions ?? null : body.maxRedemptions;
  const startsAt = body.startsAt === undefined ? current.startsAt ?? null : body.startsAt;
  const expiresAt = body.expiresAt === undefined ? current.expiresAt ?? null : body.expiresAt;
  const isActive = body.isActive === undefined ? current.isActive ?? true : body.isActive;
  const parsedStart = startsAt ? new Date(startsAt) : null;
  const parsedEnd = expiresAt ? new Date(expiresAt) : null;
  if (
    typeof code !== 'string'
    || !/^[A-Z0-9_-]{3,40}$/.test(code.trim().toUpperCase())
    || !['percentage', 'fixed'].includes(type)
    || !Number.isFinite(Number(value))
    || Number(value) <= 0
    || (type === 'percentage' && Number(value) > 100)
    || !Number.isFinite(Number(minimumSubtotal))
    || Number(minimumSubtotal) < 0
    || (maxRedemptions !== null && (!Number.isInteger(Number(maxRedemptions)) || Number(maxRedemptions) < 1))
    || (startsAt && Number.isNaN(parsedStart.getTime()))
    || (expiresAt && Number.isNaN(parsedEnd.getTime()))
    || (parsedStart && parsedEnd && parsedStart >= parsedEnd)
    || typeof isActive !== 'boolean'
  ) {
    return { error: 'Enter a valid discount code, value, limits, and optional date range.' };
  }
  return {
    value: {
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      minimumSubtotal: Number(minimumSubtotal),
      maxRedemptions: maxRedemptions === null || maxRedemptions === '' ? null : Number(maxRedemptions),
      startsAt: parsedStart,
      expiresAt: parsedEnd,
      isActive,
    },
  };
}

router.get('/discounts', async (_request, response) => {
  const items = await Discount.find().sort({ createdAt: -1 }).lean();
  return response.json({ items, total: items.length });
});

router.post('/discounts', canManage, async (request, response) => {
  const normalized = validateDiscount(request.body || {});
  if (normalized.error) return response.status(400).json({ error: normalized.error });
  try {
    const item = await Discount.create(normalized.value);
    return response.status(201).json({ item });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'That discount code already exists.' });
    throw error;
  }
});

router.patch('/discounts/:discountId', canManage, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.discountId)) {
    return response.status(400).json({ error: 'Choose a valid discount.' });
  }
  const current = await Discount.findById(request.params.discountId).lean();
  if (!current) return response.status(404).json({ error: 'Discount not found.' });
  const normalized = validateDiscount(request.body || {}, current);
  if (normalized.error) return response.status(400).json({ error: normalized.error });
  try {
    const item = await Discount.findByIdAndUpdate(
      request.params.discountId,
      normalized.value,
      { new: true, runValidators: true },
    );
    return response.json({ item });
  } catch (error) {
    if (error.code === 11000) return response.status(409).json({ error: 'That discount code already exists.' });
    throw error;
  }
});

router.delete('/discounts/:discountId', canManage, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.discountId)) {
    return response.status(400).json({ error: 'Choose a valid discount.' });
  }
  const item = await Discount.findByIdAndUpdate(
    request.params.discountId,
    { isActive: false },
    { new: true },
  );
  if (!item) return response.status(404).json({ error: 'Discount not found.' });
  return response.json({ item });
});

router.get('/reviews', async (request, response) => {
  const status = request.query.status || 'pending';
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return response.status(400).json({ error: 'Choose a valid review status.' });
  }
  const items = await Review.find({ status }).sort({ submittedAt: -1 }).limit(200)
    .select('-email')
    .lean();
  return response.json({ items, total: items.length });
});

router.patch('/reviews/:reviewId', canManage, async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.reviewId)) {
    return response.status(400).json({ error: 'Choose a valid review.' });
  }
  const { status } = request.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return response.status(400).json({ error: 'Choose pending, approved, or rejected.' });
  }
  const item = await Review.findByIdAndUpdate(request.params.reviewId, { status }, { new: true, runValidators: true }).select('-email');
  if (!item) return response.status(404).json({ error: 'Review not found.' });
  return response.json({ item });
});

router.get('/settings', async (_request, response) => {
  const settings = await StoreSettings.findOne({ key: 'store' }).lean();
  return response.json({ settings: { ...defaultSettings, ...settings } });
});

router.patch('/settings', canManage, async (request, response) => {
  const body = request.body || {};
  const existing = await StoreSettings.findOne({ key: 'store' }).lean() || defaultSettings;
  const values = { ...existing };
  for (const field of ['storeName', 'contactEmail', 'contactPhone', 'address', 'workingHours']) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== 'string') return response.status(400).json({ error: 'Store settings must be text values.' });
      values[field] = body[field].trim();
    }
  }
  for (const field of ['shippingFee', 'freeShippingThreshold']) {
    if (body[field] !== undefined) {
      if (!Number.isFinite(Number(body[field])) || Number(body[field]) < 0 || Number(body[field]) > 10000000) {
        return response.status(400).json({ error: `${field} must be a non-negative amount.` });
      }
      values[field] = Number(body[field]);
    }
  }
  for (const field of ['allowCashOnDelivery', 'allowRazorpay']) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== 'boolean') return response.status(400).json({ error: `${field} must be true or false.` });
      values[field] = body[field];
    }
  }
  if (
    values.storeName.length < 2
    || values.storeName.length > 120
    || values.contactEmail.length > 254
    || (values.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail))
    || values.contactPhone.length > 30
    || values.address.length > 500
    || values.workingHours.length > 200
  ) {
    return response.status(400).json({ error: 'Check the store name, email, phone, address, and working hours.' });
  }
  const updates = {
    key: 'store',
    storeName: values.storeName,
    contactEmail: values.contactEmail,
    contactPhone: values.contactPhone,
    address: values.address,
    workingHours: values.workingHours,
    shippingFee: values.shippingFee,
    freeShippingThreshold: values.freeShippingThreshold,
    allowCashOnDelivery: values.allowCashOnDelivery,
    allowRazorpay: values.allowRazorpay,
  };
  const settings = await StoreSettings.findOneAndUpdate(
    { key: 'store' },
    updates,
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  return response.json({ settings });
});

export default router;
