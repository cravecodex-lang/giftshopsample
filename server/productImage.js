export const MAX_PRODUCT_IMAGE_BYTES = 1024 * 1024;

export function parseProductImageDataUrl(value) {
  if (typeof value !== 'string') return null;
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;

  const [, format, encoded] = match;
  const bytes = Buffer.from(encoded, 'base64');
  if (
    bytes.length === 0
    || bytes.length > MAX_PRODUCT_IMAGE_BYTES
    || bytes.toString('base64').replace(/=+$/, '') !== encoded.replace(/=+$/, '')
  ) {
    return null;
  }

  const isValidFormat = format === 'jpeg'
    ? bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    : format === 'png'
      ? bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
      : bytes.length >= 12
        && bytes.toString('ascii', 0, 4) === 'RIFF'
        && bytes.toString('ascii', 8, 12) === 'WEBP';

  if (!isValidFormat) return null;
  return { contentType: `image/${format}`, bytes };
}
