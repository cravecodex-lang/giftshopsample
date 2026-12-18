import assert from 'node:assert/strict';
import test from 'node:test';
import CustomerLogin from './models/CustomerLogin.js';
import CustomerLoginSession from './models/CustomerLoginSession.js';
import { normalizeCustomerEmail } from './customerAuth.js';

test('customer login accounts use their own collection', () => {
  assert.equal(CustomerLogin.collection.name, 'customerlogin');
  assert.equal(CustomerLogin.schema.path('passwordHash').options.select, false);
  assert.equal(CustomerLogin.schema.path('passwordHash').options.required, undefined);
  const googleIdIndex = CustomerLogin.schema.indexes().find(([fields]) => fields.googleId)?.[1];
  assert.equal(googleIdIndex.unique, true);
  assert.equal(googleIdIndex.sparse, true);
  assert.equal(CustomerLoginSession.collection.name, 'customerloginsessions');
});

test('customer email addresses are normalized', () => {
  assert.equal(normalizeCustomerEmail('  CUSTOMER@Example.COM '), 'customer@example.com');
});

test('customer login accounts expose an account type', () => {
  assert.deepEqual(
    CustomerLogin.schema.path('accountType').enumValues,
    ['wholesale', 'retailer'],
  );
  assert.equal(CustomerLogin.schema.path('accountType').options.default, 'retailer');
});
