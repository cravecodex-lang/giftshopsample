import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { mergeProductCatalog } from './catalog.js';
import Customer from './models/Customer.js';
import Discount from './models/Discount.js';
import Order from './models/Order.js';
import Product from './models/Product.js';
import StoreSettings from './models/StoreSettings.js';

const router = express.Router();
const giftWrapFee = 30;
const multiplePhotoLimitsByProductId = new Map([
  ['best-seller-personalized-couple-photo-magazine', {
    minimum: 1,
    maximum: 3,
    error: 'The photo magazine accepts up to 3 photos, each under 1 MB.',
  }],
  ['best-seller-personalized-couple-eyes-photo-frame', {
    minimum: 2,
    maximum: 2,
    error: 'The Couple Eyes Photo Frame requires exactly 2 photos, each under 1 MB.',
  }],
]);
const maximumPersonalizationPhotoBytes = 1024 * 1024;

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeText(value, maxLength) {
  if (typeof value !== 'string' || value.trim().length > maxLength) return '';
  return value.trim();
}

function isValidPersonalizationPhoto(photo) {
  if (
    typeof photo !== 'string'
    || photo.length > 1500000
    || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(photo)
  ) {
    return false;
  }

  return Buffer.from(photo.slice(photo.indexOf(',') + 1), 'base64').length <= maximumPersonalizationPhotoBytes;
}

function normalizePersonalization(input, product) {
  const productId = product.id;
  const photoLimits = multiplePhotoLimitsByProductId.get(productId);
  const sizeOptions = Array.isArray(product.sizeOptions) ? product.sizeOptions : [];
  const lightOptions = Array.isArray(product.lightOptions) ? product.lightOptions : [];
  const colorOptions = Array.isArray(product.colorOptions) ? product.colorOptions : [];
  if (input === undefined || input === null) {
    if (sizeOptions.length > 0) return { error: 'Choose a size for this product.' };
    if (product.requiresText) return { error: 'Enter the text for this product.' };
    return photoLimits && photoLimits.minimum > 1
      ? { error: photoLimits.error }
      : { value: null };
  }
  if (typeof input !== 'object' || Array.isArray(input)) return { error: 'Product personalization is invalid.' };
  const result = {};
  if (sizeOptions.length > 0) {
    const sizeOption = sizeOptions.find((option) => option.label === input.size);
    if (!sizeOption) return { error: 'Choose an available size for this product.' };
    result.size = sizeOption.label;
    result.sizeOptionLabel = product.sizeOptionLabel || 'Size';
  } else if (input.size !== undefined) {
    return { error: 'Product size selection is invalid.' };
  }
  if (lightOptions.length > 0) {
    const lightOption = lightOptions.find((option) => option.value === input.lightOption);
    if (!lightOption) return { error: 'Choose whether the lights should be on or off.' };
    result.lightOption = lightOption.value;
  } else if (input.lightOption !== undefined) {
    return { error: 'Product lighting selection is invalid.' };
  }
  if (colorOptions.length > 0) {
    const colorOption = colorOptions.find((option) => option.value === input.color);
    if (!colorOption) return { error: 'Choose a wallet colour.' };
    result.color = colorOption.value;
    if (colorOption.customValue) {
      if (typeof input.customColor !== 'string' || !input.customColor.trim() || input.customColor.trim().length > 60) {
        return { error: 'Enter your preferred colour.' };
      }
      result.customColor = input.customColor.trim();
    } else if (input.customColor !== undefined) {
      return { error: 'Product colour selection is invalid.' };
    }
  } else if (input.color !== undefined) {
    return { error: 'Product colour selection is invalid.' };
  }
  for (const [field, maxLength] of [['name', 100], ['message', 300], ['fontStyle', 60], ['designStyle', 60]]) {
    if (input[field] !== undefined) {
      if (typeof input[field] !== 'string' || input[field].length > maxLength) {
        return { error: 'Product personalization contains invalid text.' };
      }
      result[field] = input[field].trim();
    }
  }
  if (product.requiresText && !result.name) return { error: 'Enter the text for this product.' };
  if (input.giftWrap !== undefined) {
    if (typeof input.giftWrap !== 'boolean') return { error: 'Product personalization is invalid.' };
    result.giftWrap = input.giftWrap;
  }

  if (photoLimits && input.photo !== undefined && input.photo !== null && input.photo !== '') {
    return { error: 'Use the multiple-photo upload for this product.' };
  }

  if (input.photo !== undefined && input.photo !== null && input.photo !== '') {
    if (!isValidPersonalizationPhoto(input.photo)) {
      return { error: 'Personalization photo must be a supported image under 1 MB.' };
    }
    result.photo = input.photo;
  }

  if (input.photos !== undefined || (photoLimits && photoLimits.minimum > 1)) {
    if (
      !photoLimits
      || !Array.isArray(input.photos)
      || input.photos.length < photoLimits.minimum
      || input.photos.length > photoLimits.maximum
      || !input.photos.every(isValidPersonalizationPhoto)
    ) {
      return { error: photoLimits?.error || 'Multiple photos are not supported for this product.' };
    }
    result.photos = input.photos;
  }
  return { value: result };
}

function normalizeDeliveryPreference(input) {
  if (input === undefined || input === null) return { value: null };
  if (typeof input !== 'object' || Array.isArray(input)) return { error: 'Delivery preference is invalid.' };
  const fields = [['location', 120], ['date', 30], ['slot', 60]];
  const value = {};
  for (const [field, maxLength] of fields) {
    if (input[field] !== undefined) {
      if (typeof input[field] !== 'string' || input[field].length > maxLength) {
        return { error: 'Delivery preference contains invalid text.' };
      }
      value[field] = input[field].trim();
    }
  }
  return { value };
}

function validateCustomer(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { error: 'Enter valid delivery details.' };
  const customer = {
    name: normalizeText(input.name, 100),
    email: normalizeText(input.email, 254).toLowerCase(),
    phone: normalizeText(input.phone, 30),
    address: normalizeText(input.address, 500),
    city: normalizeText(input.city, 100),
    postalCode: normalizeText(input.postalCode, 12),
  };
  if (
    customer.name.length < 2
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)
    || customer.phone.replace(/\D/g, '').length < 10
    || customer.address.length < 5
    || customer.city.length < 2
    || !/^\d{6}$/.test(customer.postalCode)
  ) {
    return { error: 'Check the name, email, phone, address, city, and 6-digit PIN code.' };
  }
  return { value: customer };
}

export function validateItems(input, productsById) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 50) {
    return { error: 'Your order must contain between 1 and 50 product lines.' };
  }
  const items = [];
  for (const requested of input) {
    if (!requested || typeof requested !== 'object' || Array.isArray(requested)) {
      return { error: 'One or more products in your bag are invalid.' };
    }
    const productId = normalizeText(requested.productId ?? requested.id, 120);
    const product = productsById.get(productId);
    const quantity = Number(requested.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return { error: 'A product in your bag is unavailable or has an invalid quantity.' };
    }
    if (product.isInStock === false) {
      return { error: `${product.name} is currently out of stock.` };
    }
    const personalization = normalizePersonalization(requested.personalization, product);
    const deliveryPreference = normalizeDeliveryPreference(requested.deliveryPreference);
    if (personalization.error) return { error: personalization.error };
    if (deliveryPreference.error) return { error: deliveryPreference.error };
    const selectedSize = product.sizeOptions?.find((option) => option.label === personalization.value?.size);
    items.push({
      productId,
      name: product.name,
      sku: product.sku || '',
      image: product.image || '',
      unitPrice: Number(selectedSize?.price ?? product.price) + (personalization.value?.giftWrap ? giftWrapFee : 0),
      quantity,
      inventoryTracked: Boolean(product.trackInventory),
      personalization: personalization.value,
      deliveryPreference: deliveryPreference.value,
    });
  }
  return { value: items };
}

function getDiscountAmount(discount, subtotal) {
  if (!discount || !discount.isActive) return { error: 'That discount code is not available.' };
  const now = new Date();
  if (discount.startsAt && discount.startsAt > now) return { error: 'That discount is not active yet.' };
  if (discount.expiresAt && discount.expiresAt < now) return { error: 'That discount code has expired.' };
  if (discount.minimumSubtotal > subtotal) return { error: 'Your order does not meet the minimum for that discount.' };
  if (discount.maxRedemptions !== null && discount.maxRedemptions !== undefined
    && discount.redeemedCount >= discount.maxRedemptions) {
    return { error: 'That discount code has reached its redemption limit.' };
  }
  if (discount.type === 'percentage' && discount.value > 100) return { error: 'That discount code is not configured correctly.' };
  return { value: roundMoney(Math.min(subtotal, discount.type === 'percentage'
    ? subtotal * discount.value / 100
    : discount.value)) };
}

async function createRazorpayOrder(order) {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    const error = new Error('Razorpay test mode is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to the server environment.');
    error.status = 503;
    throw error;
  }
  const credentials = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
  const response = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: Math.round(order.total * 100),
      currency: 'INR',
      receipt: order.orderNumber,
    }),
  });
  const result = await response.json();
  if (!response.ok || typeof result.id !== 'string') {
    console.error('Razorpay order creation failed.', { status: response.status, code: result.error?.code });
    const error = new Error('Razorpay could not start this payment. Your order has not been placed.');
    error.status = 502;
    throw error;
  }
  return { keyId, orderId: result.id, amount: result.amount };
}

async function releaseOrderReservation(orderId) {
  const session = await mongoose.startSession();
  let released = false;
  try {
    await session.withTransaction(async () => {
      released = false;
      const order = await Order.findOne({ _id: orderId, status: 'pending_payment' }).session(session);
      if (!order) return;
      for (const item of order.items) {
        if (!order.inventoryReserved || !item.inventoryTracked) continue;
        await Product.updateOne(
          { id: item.productId },
          { $inc: { stock: item.quantity } },
          { session },
        );
      }
      if (order.couponCode) {
        await Discount.updateOne({ code: order.couponCode, redeemedCount: { $gt: 0 } }, { $inc: { redeemedCount: -1 } }, { session });
      }
      order.inventoryReserved = false;
      order.status = 'cancelled';
      order.paymentStatus = 'failed';
      await order.save({ session });
      await Customer.updateOne(
        { email: order.customer.email, orderCount: { $gt: 0 } },
        { $inc: { orderCount: -1, lifetimeValue: -order.total } },
        { session },
      );
      released = true;
    });
  } finally {
    await session.endSession();
  }
  return released;
}

router.post('/', async (request, response, next) => {
  try {
    const customerResult = validateCustomer(request.body?.customer);
    if (customerResult.error) return response.status(400).json({ error: customerResult.error });
    const storedProducts = await Product.find().lean();
    const productsById = new Map(mergeProductCatalog(storedProducts).map((product) => [product.id, product]));
    const itemsResult = validateItems(request.body?.items, productsById);
    if (itemsResult.error) return response.status(400).json({ error: itemsResult.error });
    const items = itemsResult.value;
    const subtotal = roundMoney(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
    const paymentMethod = request.body?.paymentMethod;
    if (!['cod', 'razorpay'].includes(paymentMethod)) {
      return response.status(400).json({ error: 'Choose cash on delivery or Razorpay.' });
    }
    const settings = await StoreSettings.findOne({ key: 'store' }).lean();
    if (paymentMethod === 'cod' && settings?.allowCashOnDelivery === false) {
      return response.status(400).json({ error: 'Cash on delivery is currently unavailable.' });
    }
    if (paymentMethod === 'razorpay') {
      if (settings?.allowRazorpay === false) return response.status(400).json({ error: 'Online payment is currently unavailable.' });
      if (!process.env.RAZORPAY_KEY_ID?.trim() || !process.env.RAZORPAY_KEY_SECRET?.trim()) {
        return response.status(503).json({ error: 'Razorpay test mode is not configured on the server.' });
      }
    }
    const shippingAmount = settings && settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold
      ? 0
      : Number(settings?.shippingFee || 0);
    const couponCode = normalizeText(request.body?.couponCode, 40).toUpperCase();
    const session = await mongoose.startSession();
    let order;
    try {
      await session.withTransaction(async () => {
        let discount = null;
        let discountAmount = 0;
        if (couponCode) {
          discount = await Discount.findOne({ code: couponCode }).session(session);
          const discountResult = getDiscountAmount(discount, subtotal);
          if (discountResult.error) {
            const error = new Error(discountResult.error);
            error.status = 400;
            throw error;
          }
          discountAmount = discountResult.value;
          const redemptionFilter = { _id: discount._id, isActive: true };
          if (discount.maxRedemptions !== null) redemptionFilter.redeemedCount = { $lt: discount.maxRedemptions };
          const redemption = await Discount.updateOne(redemptionFilter, { $inc: { redeemedCount: 1 } }, { session });
          if (redemption.modifiedCount !== 1) {
            const error = new Error('That discount code has reached its redemption limit.');
            error.status = 400;
            throw error;
          }
        }

        let inventoryReserved = false;
        for (const item of items) {
          const product = productsById.get(item.productId);
          if (!product.trackInventory) continue;
          const reservation = await Product.findOneAndUpdate(
            { id: item.productId, isActive: { $ne: false }, trackInventory: true, stock: { $gte: item.quantity } },
            { $inc: { stock: -item.quantity } },
            { new: true, session },
          );
          if (!reservation) {
            const error = new Error(`${item.name} does not have enough stock for this order.`);
            error.status = 409;
            throw error;
          }
          inventoryReserved = true;
        }

        const total = roundMoney(Math.max(0, subtotal - discountAmount + shippingAmount));
        const idempotencyKey = normalizeText(request.get('Idempotency-Key'), 128);
        const orderNumber = `LMG-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
        const [createdOrder] = await Order.create([{
          orderNumber,
          idempotencyKey: idempotencyKey || undefined,
          customer: customerResult.value,
          items,
          subtotal,
          discountAmount,
          shippingAmount,
          total,
          couponCode,
          status: paymentMethod === 'razorpay' ? 'pending_payment' : 'placed',
          paymentMethod,
          paymentStatus: 'pending',
          inventoryReserved,
        }], { session });
        order = createdOrder;
        await Customer.findOneAndUpdate(
          { email: customerResult.value.email },
          {
            $set: {
              name: customerResult.value.name,
              phone: customerResult.value.phone,
              latestAddress: {
                address: customerResult.value.address,
                city: customerResult.value.city,
                postalCode: customerResult.value.postalCode,
              },
              lastOrderAt: new Date(),
            },
            $inc: { orderCount: 1, lifetimeValue: total },
          },
          { upsert: true, new: true, runValidators: true, session, setDefaultsOnInsert: true },
        );
      });
    } finally {
      await session.endSession();
    }

    if (paymentMethod === 'cod') {
      return response.status(201).json({
        order: { id: order.id, orderNumber: order.orderNumber, status: order.status, total: order.total },
      });
    }

    try {
      const payment = await createRazorpayOrder(order);
      order.razorpayOrderId = payment.orderId;
      await order.save();
      return response.status(201).json({
        order: { id: order.id, orderNumber: order.orderNumber, status: order.status, total: order.total },
        payment,
      });
    } catch (error) {
      await releaseOrderReservation(order._id);
      return next(error);
    }
  } catch (error) {
    if (error.status) return response.status(error.status).json({ error: error.message });
    if (error.code === 11000) {
      const idempotencyKey = normalizeText(request.get('Idempotency-Key'), 128);
      if (idempotencyKey) {
        const existing = await Order.findOne({ idempotencyKey }).lean();
        if (existing) {
          return response.status(200).json({
            order: { id: existing._id, orderNumber: existing.orderNumber, status: existing.status, total: existing.total },
            ...(existing.razorpayOrderId ? {
              payment: {
                keyId: process.env.RAZORPAY_KEY_ID?.trim() || '',
                orderId: existing.razorpayOrderId,
                amount: Math.round(existing.total * 100),
              },
            } : {}),
          });
        }
      }
    }
    return next(error);
  }
});

router.post('/:orderId/cancel-pending', async (request, response) => {
  if (!mongoose.isValidObjectId(request.params.orderId)) {
    return response.status(400).json({ error: 'Choose a valid order.' });
  }
  const idempotencyKey = normalizeText(request.get('Idempotency-Key'), 128);
  if (!idempotencyKey) return response.status(404).json({ error: 'Pending order not found.' });
  const order = await Order.findOne({
    _id: request.params.orderId,
    idempotencyKey,
    status: 'pending_payment',
  }).select('_id').lean();
  if (!order) return response.status(404).json({ error: 'Pending order not found.' });
  const cancelled = await releaseOrderReservation(order._id);
  return response.json({ cancelled });
});

router.post('/:orderId/verify-payment', async (request, response) => {
  const { razorpay_order_id: razorpayOrderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = request.body || {};
  if (!mongoose.isValidObjectId(request.params.orderId)) {
    return response.status(400).json({ error: 'Choose a valid order.' });
  }
  if (
    typeof razorpayOrderId !== 'string'
    || typeof paymentId !== 'string'
    || typeof signature !== 'string'
    || !/^[a-f0-9]{64}$/i.test(signature)
  ) {
    return response.status(400).json({ error: 'Payment verification details are invalid.' });
  }
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) return response.status(503).json({ error: 'Razorpay test mode is not configured on the server.' });
  const order = await Order.findById(request.params.orderId);
  if (!order || order.paymentMethod !== 'razorpay' || order.razorpayOrderId !== razorpayOrderId) {
    return response.status(404).json({ error: 'The payment order was not found.' });
  }
  if (order.paymentStatus === 'paid') {
    return response.json({ order: { orderNumber: order.orderNumber, status: order.status, paymentStatus: order.paymentStatus } });
  }
  if (order.status !== 'pending_payment') return response.status(409).json({ error: 'This order is no longer awaiting payment.' });
  const expected = createHmac('sha256', keySecret).update(`${razorpayOrderId}|${paymentId}`).digest('hex');
  const expectedBuffer = Buffer.from(expected, 'hex');
  const receivedBuffer = Buffer.from(signature, 'hex');
  if (expectedBuffer.length !== receivedBuffer.length || !timingSafeEqual(expectedBuffer, receivedBuffer)) {
    return response.status(400).json({ error: 'Razorpay could not verify this payment.' });
  }
  const verifiedOrder = await Order.findOneAndUpdate(
    { _id: order._id, status: 'pending_payment', razorpayOrderId },
    {
      $set: {
        razorpayPaymentId: paymentId,
        paymentStatus: 'paid',
        status: 'placed',
      },
    },
    { new: true, runValidators: true },
  );
  if (!verifiedOrder) {
    const latestOrder = await Order.findById(order._id).lean();
    if (latestOrder?.paymentStatus === 'paid') {
      return response.json({
        order: {
          orderNumber: latestOrder.orderNumber,
          status: latestOrder.status,
          paymentStatus: latestOrder.paymentStatus,
        },
      });
    }
    return response.status(409).json({ error: 'This order is no longer awaiting payment.' });
  }
  return response.json({
    order: {
      orderNumber: verifiedOrder.orderNumber,
      status: verifiedOrder.status,
      paymentStatus: verifiedOrder.paymentStatus,
    },
  });
});

router.post('/coupons/validate', async (request, response) => {
  const code = normalizeText(request.body?.code, 40).toUpperCase();
  const subtotal = Number(request.body?.subtotal);
  if (!code || !Number.isFinite(subtotal) || subtotal < 0) {
    return response.status(400).json({ error: 'Enter a valid discount code and order subtotal.' });
  }
  const discount = await Discount.findOne({ code }).lean();
  const result = getDiscountAmount(discount, subtotal);
  if (result.error) return response.status(400).json({ error: result.error });
  return response.json({ code, discountAmount: result.value, total: roundMoney(subtotal - result.value) });
});

export default router;
