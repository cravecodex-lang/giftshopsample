import assert from 'node:assert/strict';
import test from 'node:test';
import { readJsonResponse } from './readJsonResponse.js';

const response = (body, status = 200) => ({
  status,
  text: async () => body,
});

test('reads JSON response bodies', async () => {
  assert.deepEqual(await readJsonResponse(response('{"items":[]}')), { items: [] });
});

test('reports empty response bodies with their HTTP status', async () => {
  await assert.rejects(
    readJsonResponse(response('', 204)),
    { message: 'The server returned an empty response (HTTP 204).' },
  );
});

test('reports invalid JSON response bodies with their HTTP status', async () => {
  await assert.rejects(
    readJsonResponse(response('<html>', 500)),
    { message: 'The server returned an invalid response (HTTP 500).' },
  );
});
