import express from 'express';
import Review from './models/Review.js';
import StoreSettings from './models/StoreSettings.js';

const router = express.Router();

export function getPublicStoreSettings(settings = {}) {
  return {
    storeName: settings.storeName || "Lina's Mr & Mrs Gifts",
    contactEmail: settings.contactEmail || '',
    contactPhone: settings.contactPhone || '',
    address: settings.address || '',
    workingHours: settings.workingHours || '',
    shippingFee: Number(settings.shippingFee || 0),
    freeShippingThreshold: Number(settings.freeShippingThreshold || 0),
    allowCashOnDelivery: settings.allowCashOnDelivery !== false,
    allowRazorpay: settings.allowRazorpay !== false
      && Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()),
  };
}

router.get('/settings', async (_request, response) => {
  const settings = await StoreSettings.findOne({ key: 'store' }).lean();
  return response.json({ settings: getPublicStoreSettings(settings || {}) });
});

router.get('/reviews', async (request, response) => {
  const { productId } = request.query;
  if (productId !== undefined && (typeof productId !== 'string' || productId.length > 120)) {
    return response.status(400).json({ error: 'Choose a valid product.' });
  }
  const filter = { status: 'approved' };
  if (productId) filter.productId = productId;
  const items = await Review.find(filter)
    .sort({ submittedAt: -1 })
    .limit(50)
    .select('customerName productName rating title description image submittedAt')
    .lean();
  return response.json({ items, total: items.length });
});

router.post('/reviews', async (request, response) => {
  const body = request.body || {};
  const review = new Review({
    customerName: body.customerName,
    email: body.email,
    productId: body.productId || '',
    productName: body.productName || '',
    rating: body.rating,
    title: body.title,
    description: body.description,
    image: body.image || null,
    status: 'pending',
  });
  if (review.image) {
    if (
      typeof review.image !== 'string'
      || !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(review.image)
      || Buffer.from(review.image.split(',')[1] || '', 'base64').length > 1024 * 1024
    ) {
      return response.status(400).json({ error: 'Review photo must be JPG, PNG, or WebP under 1 MB.' });
    }
  }
  try {
    await review.validate();
  } catch (error) {
    if (error.name === 'ValidationError') {
      return response.status(400).json({ error: 'Check the review details and try again.' });
    }
    throw error;
  }
  await review.save();
  return response.status(201).json({ message: 'Your review was submitted for approval.' });
});

export default router;
