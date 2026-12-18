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

test('new wood engraving products use their configured size prices', () => {
  const selections = [
    ['wood-oval-engraving', '5 × 7 inch', 800],
    ['wood-heart-engraving', '5 × 7 inch', 800],
    ['wood-heart-engraving', '10 × 8 inch', 1400],
    ['wood-joined-heart-engraving', '6 × 7 inch', 1200],
    ['wood-apple-shape', '9 × 8 inch', 1600],
    ['wood-zig-zag-engraving', '6 × 9 inch', 1000],
    ['wood-guitar-engraving', '14 × 7 inch', 1600],
    ['wood-name-board', '12 × 4 inch', 900],
    ['wood-name-clock', '12 × 5 inch', 1300],
    ['wood-name-clock', '12 × 8 inch', 1600],
    ['wood-butterfly-engraving', '10 × 8 inch', 1200],
    ['wood-round-clock', '8 × 8 inch', 1400],
    ['wood-round-clock', '10 × 10 inch', 1800],
    ['wooden-calendar-engraving', '12 × 6 inch', 900],
    ['wood-double-heart-engraving', '12 × 7.5 inch', 1800],
    ['magnetic-closure-journal-pen-loop', '8.5 × 6 inch', 1200],
    ['wood-leaf-carving-frame', '10 × 8 inch', 1600],
    ['wood-table-pen-stand', '2.5 × 2.5 inch', 500],
    ['wood-triangle-pen-stand', '6 × 1.5 inch', 500],
  ];

  for (const [productId, size, expectedPrice] of selections) {
    const result = validateItems([{
      productId,
      quantity: 1,
      personalization: {
        size,
        ...(productId === 'wood-name-board' ? { name: 'Sharma Family' } : {}),
      },
    }], productsById);

    assert.equal(result.error, undefined, productId);
    assert.equal(result.value[0].unitPrice, expectedPrice, `${productId} (${size})`);
  }
});

test('wood rectangle keychain uses its configured price', () => {
  const result = validateItems([{
    productId: 'wood-rectangle-keychain',
    quantity: 1,
  }], productsById);

  assert.equal(result.error, undefined);
  assert.equal(result.value[0].unitPrice, 160);
});

test('wooden acrylic frame orders require a valid lights setting', () => {
  const missingLights = validateItems([{
    productId: 'wooden-acrylic-frame',
    quantity: 1,
    personalization: { size: '10 × 8 inch' },
  }], productsById);
  const lightsOn = validateItems([{
    productId: 'wooden-acrylic-frame',
    quantity: 1,
    personalization: { size: '10 × 8 inch', lightOption: 'on' },
  }], productsById);
  const lightsOff = validateItems([{
    productId: 'wooden-acrylic-frame',
    quantity: 1,
    personalization: { size: '10 × 8 inch', lightOption: 'off' },
  }], productsById);
  const invalidLights = validateItems([{
    productId: 'wooden-acrylic-frame',
    quantity: 1,
    personalization: { size: '10 × 8 inch', lightOption: 'dim' },
  }], productsById);

  assert.equal(missingLights.error, 'Choose whether the lights should be on or off.');
  assert.equal(lightsOn.error, undefined);
  assert.equal(lightsOn.value[0].unitPrice, 1800);
  assert.equal(lightsOn.value[0].personalization.lightOption, 'on');
  assert.equal(lightsOff.error, undefined);
  assert.equal(lightsOff.value[0].personalization.lightOption, 'off');
  assert.equal(invalidLights.error, 'Choose whether the lights should be on or off.');
});

test('customized wallet orders require a valid colour and engraved name', () => {
  const missingColor = validateItems([{
    productId: 'customized-wallet',
    quantity: 1,
    personalization: { name: 'Maya' },
  }], productsById);
  const invalidColor = validateItems([{
    productId: 'customized-wallet',
    quantity: 1,
    personalization: { color: 'Green', name: 'Maya' },
  }], productsById);
  const validColor = validateItems([{
    productId: 'customized-wallet',
    quantity: 1,
    personalization: { color: 'Orange', name: 'Maya' },
  }], productsById);

  assert.equal(missingColor.error, 'Choose a wallet colour.');
  assert.equal(invalidColor.error, 'Choose a wallet colour.');
  assert.equal(validColor.error, undefined);
  assert.equal(validColor.value[0].unitPrice, 450);
  assert.equal(validColor.value[0].personalization.color, 'Orange');
  assert.equal(validColor.value[0].personalization.name, 'Maya');
});

test('customized women wallet stores the selected colour at its configured price', () => {
  const result = validateItems([{
    productId: 'customized-women-wallet',
    quantity: 1,
    personalization: { color: 'Blue', name: 'Asha' },
  }], productsById);

  assert.equal(result.error, undefined);
  assert.equal(result.value[0].unitPrice, 600);
  assert.equal(result.value[0].personalization.color, 'Blue');
  assert.equal(result.value[0].personalization.name, 'Asha');
});

test('women and men wallet accepts each colour at its configured price', () => {
  for (const color of ['Black', 'Orange', 'Blue']) {
    const result = validateItems([{
      productId: 'customized-women-men-wallet',
      quantity: 1,
      personalization: { color, name: 'Asha' },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 1100, color);
    assert.equal(result.value[0].personalization.color, color);
  }
});

test('customized women sling bag accepts all listed colours at its configured price', () => {
  for (const color of ['Brown', 'Black', 'Pink', 'Maroon']) {
    const result = validateItems([{
      productId: 'customized-womens-sling-bag',
      quantity: 1,
      personalization: { color, name: 'Asha' },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 800, color);
    assert.equal(result.value[0].personalization.color, color);
  }
});

test('wallet with keychain accepts each listed colour at its configured price', () => {
  for (const color of ['Orange', 'Black', 'Brown']) {
    const result = validateItems([{
      productId: 'customized-wallet-with-keychain',
      quantity: 1,
      personalization: { color, name: 'Maya' },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 700, color);
    assert.equal(result.value[0].personalization.color, color);
  }
});

test('photo engraved wallets use their configured prices', () => {
  const result = validateItems([
    { productId: 'women-photo-engraved-wallet', quantity: 1 },
    { productId: 'men-photo-engraved-wallet', quantity: 1 },
  ], productsById);

  assert.equal(result.error, undefined);
  assert.deepEqual(result.value.map(({ name, unitPrice }) => [name, unitPrice]), [
    ['Women Photo Engraved Wallet', 800],
    ['Men Photo Engraved Wallet', 700],
  ]);
});

test('wood name boards require engraved text but not a photo', () => {
  const missingText = validateItems([{
    productId: 'wood-name-board',
    quantity: 1,
    personalization: { size: '12 × 4 inch' },
  }], productsById);
  const withText = validateItems([{
    productId: 'wood-name-board',
    quantity: 1,
    personalization: { size: '12 × 4 inch', name: 'Sharma Family' },
  }], productsById);

  assert.equal(missingText.error, 'Enter the text for this product.');
  assert.equal(withText.error, undefined);
  assert.equal(withText.value[0].unitPrice, 900);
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

test('new pen stands use their configured size prices and require text only when needed', () => {
  const clockStand = validateItems([{
    productId: 'clock-visiting-card-pen-stand',
    quantity: 1,
    personalization: { size: '5 × 3 inch' },
  }], productsById);
  const calendarWithoutText = validateItems([{
    productId: 'calendar-pen-stand',
    quantity: 1,
    personalization: { size: '6 × 4 inch' },
  }], productsById);
  const calendarWithText = validateItems([{
    productId: 'calendar-pen-stand',
    quantity: 1,
    personalization: { size: '6 × 4 inch', name: 'Yazhini' },
  }], productsById);

  assert.equal(clockStand.error, undefined);
  assert.equal(clockStand.value[0].unitPrice, 500);
  assert.equal(calendarWithoutText.error, 'Enter the text for this product.');
  assert.equal(calendarWithText.error, undefined);
  assert.equal(calendarWithText.value[0].unitPrice, 1000);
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

test('custom bracelets validate the selected colour, engraving, and price', () => {
  for (const color of ['Gold', 'Silver']) {
    const result = validateItems([{
      productId: 'customised-metal-bracelet',
      quantity: 1,
      personalization: { color, name: 'A. Customer' },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 500, color);
  }

  const missingText = validateItems([{
    productId: 'customised-silicone-bracelet',
    quantity: 1,
    personalization: { color: 'Golden' },
  }], productsById);
  assert.equal(missingText.error, 'Enter the text for this product.');
});

test('plug-in night lamp shapes use their configured prices and are saved as shapes', () => {
  const selections = [
    ['Square', 500],
    ['Heart', 500],
    ['Small rectangle', 350],
    ['Oval', 650],
  ];

  for (const [shape, price] of selections) {
    const result = validateItems([{
      productId: 'plug-in-night-lamp',
      quantity: 1,
      personalization: { size: shape, photo: null },
    }], productsById);

    assert.equal(result.error, undefined, shape);
    assert.equal(result.value[0].unitPrice, price, shape);
    assert.equal(result.value[0].personalization.sizeOptionLabel, 'Shape', shape);
  }
});

test('customised metal pendant validates its selected colour at the listed price', () => {
  for (const color of ['Gold', 'Silver']) {
    const result = validateItems([{
      productId: 'customised-metal-pendant',
      quantity: 1,
      personalization: { color },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 400, color);
    assert.equal(result.value[0].personalization.color, color);
  }
});

test('customised keychains use side-specific prices and preserve the side label', () => {
  const selections = [
    ['customised-steel-qube-keychain', 'Single-sided', 'Gold', 'A. Customer', 300],
    ['customised-steel-qube-keychain', 'Double-sided', 'Silver', 'A. Customer', 400],
    ['customised-rectangle-metal-keychain', 'Single-sided', undefined, undefined, 500],
    ['customised-rectangle-metal-keychain', 'Double-sided', undefined, undefined, 600],
  ];

  for (const [productId, side, color, name, price] of selections) {
    const result = validateItems([{
      productId,
      quantity: 1,
      personalization: {
        size: side,
        ...(color ? { color } : {}),
        ...(name ? { name } : {}),
        ...(productId === 'customised-rectangle-metal-keychain' ? { photo: null } : {}),
      },
    }], productsById);

    assert.equal(result.error, undefined, `${productId} ${side}`);
    assert.equal(result.value[0].unitPrice, price, `${productId} ${side}`);
    assert.equal(result.value[0].personalization.sizeOptionLabel, 'Side', `${productId} ${side}`);
  }
});

test('customised ring accepts both colours at its configured price', () => {
  for (const color of ['Gold', 'Silver']) {
    const result = validateItems([{
      productId: 'customised-ring',
      quantity: 1,
      personalization: { color, name: 'A. Customer' },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 289, color);
  }
});

test('vacuum flask set accepts listed and requested custom colours at ₹799', () => {
  for (const [color, customColor] of [
    ['Black', undefined],
    ['Pink', undefined],
    ['Green', undefined],
    ['Other', 'Blue'],
  ]) {
    const result = validateItems([{
      productId: 'personalised-vacuum-flask-set',
      quantity: 1,
      personalization: {
        color,
        ...(customColor ? { customColor } : {}),
      },
    }], productsById);

    assert.equal(result.error, undefined, color);
    assert.equal(result.value[0].unitPrice, 799, color);
    if (customColor) assert.equal(result.value[0].personalization.customColor, customColor);
  }

  const missingCustomColor = validateItems([{
    productId: 'personalised-vacuum-flask-set',
    quantity: 1,
    personalization: { color: 'Other' },
  }], productsById);
  assert.equal(missingCustomColor.error, 'Enter your preferred colour.');
});

test('farewell products use their configured base prices', () => {
  const products = [
    ['customised-polaroids', 9],
    ['customised-farewell-photo-frame', 1200],
    ['customised-farewell-photo-strips', 19],
    ['customised-acrylic-spotify-keychain', 45],
    ['heart-shape-photo-frame', 1200],
    ['customised-wallet-card', 39],
    ['customised-farewell-bow-card', 20],
    ['customised-farewell-keychain', 25],
    ['customised-farewell-diary', 549],
    ['personalised-spotify-card', 35],
    ['maroon-cream-farewell-cards', 25],
    ['customised-ice-stick-frame', 299],
    ['customised-farewell-pen', 299],
    ['customised-farewell-friendship-book', 99],
    ['customised-farewell-magazine', 175],
    ['customised-farewell-pass', 15],
    ['customised-farewell-bow-keychain-set', 55],
    ['customised-farewell-folding-frame', 450],
    ['customised-resin-keychain', 65],
    ['customised-farewell-photo-cards', 20],
  ];

  for (const [productId, price] of products) {
    const result = validateItems([{
      productId,
      quantity: 1,
      personalization: ['customised-farewell-diary', 'customised-farewell-pen', 'customised-farewell-friendship-book', 'customised-resin-keychain'].includes(productId)
        ? { name: 'Class of 2026' }
        : { photo: null },
    }], productsById);

    assert.equal(result.error, undefined, productId);
    assert.equal(result.value[0].unitPrice, price, productId);
  }

  const diaryWithoutText = validateItems([{
    productId: 'customised-farewell-diary',
    quantity: 1,
    personalization: { photo: null },
  }], productsById);
  assert.equal(diaryWithoutText.error, 'Enter the text for this product.');
});

test('farewell pen, friendship book, and resin keychain require text', () => {
  const penWithoutText = validateItems([{
    productId: 'customised-farewell-pen',
    quantity: 1,
    personalization: { photo: null },
  }], productsById);
  assert.equal(penWithoutText.error, 'Enter the text for this product.');

  const bookWithoutText = validateItems([{
    productId: 'customised-farewell-friendship-book',
    quantity: 1,
    personalization: { photo: null },
  }], productsById);
  assert.equal(bookWithoutText.error, 'Enter the text for this product.');

  const resinKeychainWithoutText = validateItems([{
    productId: 'customised-resin-keychain',
    quantity: 1,
    personalization: { photo: null },
  }], productsById);
  assert.equal(resinKeychainWithoutText.error, 'Enter the text for this product.');
});

test('Teddys Combo uses its configured price without personalization', () => {
  const result = validateItems([{
    productId: 'teddys-combo',
    quantity: 1,
    personalization: {},
  }], productsById);

  assert.equal(result.error, undefined);
  assert.equal(result.value[0].unitPrice, 1199);
});
