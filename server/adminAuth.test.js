import assert from 'node:assert/strict';
import test from 'node:test';
import {
  hashAdminPassword,
  hashSessionToken,
  normalizeAdminEmail,
  verifyAdminPassword,
} from './adminAuth.js';
import AdminUser from './models/AdminUser.js';

test('admin accounts use the adminlogin collection', () => {
  assert.equal(AdminUser.collection.name, 'adminlogin');
});

test('admin passwords are stored as verifiable scrypt hashes', async () => {
  const password = 'a-long-admin-password-2026';
  const passwordHash = await hashAdminPassword(password);

  assert.notEqual(passwordHash, password);
  assert.equal(await verifyAdminPassword(password, passwordHash), true);
  assert.equal(await verifyAdminPassword('incorrect-password', passwordHash), false);
});

test('invalid password hash formats are rejected', async () => {
  assert.equal(await verifyAdminPassword('some-password', 'plain-text-password'), false);
});

test('session tokens are normalized and stored as one-way hashes', () => {
  const token = 'opaque-session-token';
  const tokenHash = hashSessionToken(token);

  assert.notEqual(tokenHash, token);
  assert.equal(hashSessionToken(token), tokenHash);
});

test('administrator email addresses are normalized', () => {
  assert.equal(normalizeAdminEmail('  ADMIN@Example.COM '), 'admin@example.com');
});
