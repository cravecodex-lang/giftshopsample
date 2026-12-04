import assert from 'node:assert/strict';
import test from 'node:test';
import handler from './[...path].js';

function createResponse() {
  return {
    headers: {},
    statusCode: 0,
    body: undefined,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value;
    },
    end(body) {
      this.body = body;
    },
  };
}

test('reports when the Render API origin is not configured', async () => {
  const previousOrigin = process.env.RENDER_API_URL;
  delete process.env.RENDER_API_URL;
  const response = createResponse();

  try {
    await handler({ method: 'GET', url: '/api/health', headers: {} }, response);
    assert.equal(response.statusCode, 503);
    assert.deepEqual(JSON.parse(response.body), { error: 'The Render API URL is not configured.' });
  } finally {
    if (previousOrigin === undefined) delete process.env.RENDER_API_URL;
    else process.env.RENDER_API_URL = previousOrigin;
  }
});

test('proxies API paths, request cookies, response status, and admin cookies', async () => {
  const previousOrigin = process.env.RENDER_API_URL;
  const previousFetch = globalThis.fetch;
  let forwardedUrl;
  let forwardedHeaders;
  process.env.RENDER_API_URL = 'https://giftshopsample-api.onrender.com';
  globalThis.fetch = async (url, options) => {
    forwardedUrl = String(url);
    forwardedHeaders = options.headers;
    return new Response('status ok', {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'set-cookie': 'giftshop_admin=session; HttpOnly; SameSite=Strict; Path=/api/admin',
      },
    });
  };
  const response = createResponse();

  try {
    await handler({
      method: 'GET',
      url: '/api/admin/session?check=true',
      headers: { cookie: 'giftshop_admin=existing', host: 'giftshop.vercel.app' },
    }, response);

    assert.equal(forwardedUrl, 'https://giftshopsample-api.onrender.com/api/admin/session?check=true');
    assert.equal(forwardedHeaders.get('cookie'), 'giftshop_admin=existing');
    assert.equal(forwardedHeaders.has('host'), false);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.headers['set-cookie'], [
      'giftshop_admin=session; HttpOnly; SameSite=Strict; Path=/api/admin',
    ]);
    assert.equal(response.body.toString(), 'status ok');
  } finally {
    globalThis.fetch = previousFetch;
    if (previousOrigin === undefined) delete process.env.RENDER_API_URL;
    else process.env.RENDER_API_URL = previousOrigin;
  }
});

test('forwards JSON API request bodies', async () => {
  const previousOrigin = process.env.RENDER_API_URL;
  const previousFetch = globalThis.fetch;
  let forwardedBody;
  process.env.RENDER_API_URL = 'https://giftshopsample-api.onrender.com';
  globalThis.fetch = async (_url, options) => {
    forwardedBody = options.body;
    return new Response('{"ok":true}', {
      status: 201,
      headers: { 'content-type': 'application/json' },
    });
  };
  const response = createResponse();

  try {
    await handler({
      method: 'POST',
      url: '/api/orders',
      headers: { 'content-type': 'application/json' },
      body: { productId: 'gift-1' },
    }, response);

    assert.equal(forwardedBody, '{"productId":"gift-1"}');
    assert.equal(response.statusCode, 201);
    assert.equal(response.body.toString(), '{"ok":true}');
  } finally {
    globalThis.fetch = previousFetch;
    if (previousOrigin === undefined) delete process.env.RENDER_API_URL;
    else process.env.RENDER_API_URL = previousOrigin;
  }
});
