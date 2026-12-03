import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPublicStoreSettings } from './publicStore.js';

test('public settings preserve delivery configuration and keep Razorpay disabled without keys', () => {
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  delete process.env.RAZORPAY_KEY_ID;
  delete process.env.RAZORPAY_KEY_SECRET;
  try {
    assert.deepEqual(getPublicStoreSettings({
      allowCashOnDelivery: false,
      allowRazorpay: true,
      shippingFee: 75,
      freeShippingThreshold: 1200,
    }), {
      storeName: "Lina's Mr & Mrs Gifts",
      contactEmail: '',
      contactPhone: '',
      address: '',
      workingHours: '',
      shippingFee: 75,
      freeShippingThreshold: 1200,
      allowCashOnDelivery: false,
      allowRazorpay: false,
    });
  } finally {
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
  }
});

test('public settings never expose Razorpay when the store disables online payments', () => {
  const previousKeyId = process.env.RAZORPAY_KEY_ID;
  const previousKeySecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_ID = 'rzp_test_id';
  process.env.RAZORPAY_KEY_SECRET = 'test-secret';
  try {
    assert.equal(getPublicStoreSettings({ allowRazorpay: false }).allowRazorpay, false);
  } finally {
    if (previousKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
    else process.env.RAZORPAY_KEY_ID = previousKeyId;
    if (previousKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
    else process.env.RAZORPAY_KEY_SECRET = previousKeySecret;
  }
});
