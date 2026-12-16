import assert from 'node:assert/strict';
import test from 'node:test';
import { mergeProductCatalog } from './catalog.js';
import { validateItems } from './orders.js';

const productsById = new Map(mergeProductCatalog([]).map((product) => [product.id, product]));

test('wood engraving orders use the selected size price and preserve the size', () => {
  const result = validateItems([{
    productId: 'wood-heart-family-plaque',
    quantity: 2,
    personalization: { size: '8 × 8 inch', giftWrap: true },
  }], productsById);

  assert.equal(result.error, undefined);
  assert.equal(result.value[0].unitPrice, 1430);
  assert.equal(result.value[0].personalization.size, '8 × 8 inch');
});

test('wood engraving orders reject missing or unavailable sizes', () => {
  const missingSize = validateItems([{
    productId: 'wood-together-forever-plaque',
    quantity: 1,
  }], productsById);
  const invalidSize = validateItems([{
    productId: 'wood-together-forever-plaque',
    quantity: 1,
    personalization: { size: '12 × 12 inch' },
  }], productsById);

  assert.equal(missingSize.error, 'Choose a size for this product.');
  assert.equal(invalidSize.error, 'Choose an available size for this product.');
});

test('3D model pen stands accept text personalization without a photo', () => {
  const result = validateItems([
    {
      productId: 'personalized-judge-desk-clock',
      quantity: 1,
      personalization: { name: 'Justice for All' },
    },
    {
      productId: 'doctor-coat-desk-organizer-clock-plaque',
      quantity: 1,
      personalization: { name: 'Dr. Kavitha' },
    },
  ], productsById);

  assert.equal(result.error, undefined);
  assert.deepEqual(result.value.map(({ unitPrice, personalization }) => ({
    unitPrice,
    text: personalization.name,
    hasPhoto: Boolean(personalization.photo),
  })), [
    { unitPrice: 900, text: 'Justice for All', hasPhoto: false },
    { unitPrice: 999, text: 'Dr. Kavitha', hasPhoto: false },
  ]);
});

test('3D model pen stands require text personalization', () => {
  const result = validateItems([{
    productId: 'personalized-judge-desk-clock',
    quantity: 1,
    personalization: { name: '   ' },
  }], productsById);

  assert.equal(result.error, 'Enter the text for this product.');
});

test('sling bag colour variants are separate products at the same price', () => {
  const productIds = [
    'sling-bag-black',
    'sling-bag-brown',
    'sling-bag-green',
    'sling-bag-pink',
    'sling-bag-red',
  ];
  const result = validateItems(productIds.map((productId) => ({
    productId,
    quantity: 1,
    personalization: { name: 'A. Customer' },
  })), productsById);

  assert.equal(result.error, undefined);
  assert.deepEqual(result.value.map(({ name, unitPrice }) => [name, unitPrice]), [
    ['Sling Bag - Black', 800],
    ['Sling Bag - Brown', 800],
    ['Sling Bag - Green', 800],
    ['Sling Bag - Pink', 800],
    ['Sling Bag - Red', 800],
  ]);
  assert.deepEqual(result.value.map(({ personalization }) => personalization.name), productIds.map(() => 'A. Customer'));
});

test('sling bag orders require text and do not require a photo', () => {
  const missingText = validateItems([{
    productId: 'sling-bag-black',
    quantity: 1,
  }], productsById);
  const textOnly = validateItems([{
    productId: 'sling-bag-black',
    quantity: 1,
    personalization: { name: 'A. Customer' },
  }], productsById);

  assert.equal(missingText.error, 'Enter the text for this product.');
  assert.equal(textOnly.error, undefined);
  assert.equal(textOnly.value[0].personalization.photo, undefined);
});
