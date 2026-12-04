const excludedHeaders = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'host',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function sendJson(response, statusCode, value) {
  response.statusCode = statusCode;
  response.setHeader('content-type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(value));
}

async function getRequestBody(request) {
  if (request.method === 'GET' || request.method === 'HEAD') return undefined;
  if (request.body !== undefined) {
    if (request.body === null) return undefined;
    if (Buffer.isBuffer(request.body) || typeof request.body === 'string') return request.body;
    return JSON.stringify(request.body);
  }

  const chunks = [];
  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return chunks.length ? Buffer.concat(chunks) : undefined;
}

export default async function handler(request, response) {
  const configuredOrigin = process.env.RENDER_API_URL?.trim();
  if (!configuredOrigin) {
    return sendJson(response, 503, { error: 'The Render API URL is not configured.' });
  }

  let targetUrl;
  try {
    const origin = new URL(configuredOrigin);
    if (
      !['http:', 'https:'].includes(origin.protocol)
      || origin.pathname !== '/'
      || origin.search
      || origin.hash
    ) {
      throw new Error('RENDER_API_URL must be an HTTP(S) origin without a path.');
    }
    targetUrl = new URL(request.url || '/', origin);
    if (targetUrl.origin !== origin.origin) {
      return sendJson(response, 400, { error: 'Invalid API request URL.' });
    }
  } catch (error) {
    console.error('Render API proxy URL is invalid.', error);
    return sendJson(response, 503, { error: 'The Render API URL is invalid.' });
  }

  try {
    const headers = new Headers();
    for (const [name, rawValue] of Object.entries(request.headers || {})) {
      if (rawValue === undefined || rawValue === null || excludedHeaders.has(name.toLowerCase())) continue;
      headers.set(name, Array.isArray(rawValue) ? rawValue.join(', ') : String(rawValue));
    }

    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: await getRequestBody(request),
      redirect: 'manual',
    });

    response.statusCode = upstream.status;
    upstream.headers.forEach((value, name) => {
      if (name !== 'set-cookie' && !excludedHeaders.has(name.toLowerCase())) {
        response.setHeader(name, value);
      }
    });
    const cookies = typeof upstream.headers.getSetCookie === 'function'
      ? upstream.headers.getSetCookie()
      : upstream.headers.get('set-cookie');
    if (cookies?.length) response.setHeader('set-cookie', cookies);

    const body = await upstream.arrayBuffer();
    return response.end(Buffer.from(body));
  } catch (error) {
    console.error('Render API request failed.', error);
    return sendJson(response, 502, { error: 'The backend service is temporarily unavailable.' });
  }
}
