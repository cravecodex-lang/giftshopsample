import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDateRange } from './dateRange.js';

test('date range includes the complete selected start and end dates', () => {
  const range = parseDateRange('2026-12-01', '2026-12-03');

  assert.equal(range.start.toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(range.end.toISOString(), '2026-12-03T23:59:59.999Z');
});

test('date range rejects incomplete, invalid, reversed, and overlong ranges', () => {
  assert.equal(parseDateRange('2026-12-01'), null);
  assert.equal(parseDateRange('2026-02-30', '2026-03-01'), null);
  assert.equal(parseDateRange('2026-12-03', '2026-12-01'), null);
  assert.equal(parseDateRange('2025-01-01', '2026-12-03'), null);
});

test('default date range covers the seven days before the current time', () => {
  const now = new Date('2026-12-03T12:00:00.000Z');
  const range = parseDateRange(undefined, undefined, now);

  assert.equal(range.start.toISOString(), '2026-11-26T12:00:00.000Z');
  assert.equal(range.end, now);
});
