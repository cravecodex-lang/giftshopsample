import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_PRODUCT_IMAGE_BYTES, parseProductImageDataUrl } from './productImage.js';

const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2cAAAAASUVORK5CYII=';

test('parses valid uploaded PNG image data', () => {
  const image = parseProductImageDataUrl(validPng);

  assert.equal(image.contentType, 'image/png');
  assert.equal(image.bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
});

test('rejects unsupported, invalid, and oversized uploaded images', () => {
  assert.equal(parseProductImageDataUrl('data:image/svg+xml;base64,PHN2Zz4='), null);
  assert.equal(parseProductImageDataUrl('data:image/png;base64,not-an-image'), null);

  const oversized = Buffer.alloc(MAX_PRODUCT_IMAGE_BYTES + 1);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(oversized);
  assert.equal(parseProductImageDataUrl(`data:image/png;base64,${oversized.toString('base64')}`), null);
});
