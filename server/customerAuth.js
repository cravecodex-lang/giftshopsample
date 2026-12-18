import { randomBytes } from 'node:crypto';
import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import {
  hashAdminPassword,
  hashSessionToken,
  performDummyPasswordCheck,
  verifyAdminPassword,
} from './adminAuth.js';
import Customer from './models/Customer.js';
import CustomerLogin from './models/CustomerLogin.js';
import CustomerLoginSession from './models/CustomerLoginSession.js';

const router = express.Router();
const customerSessionDurationMs = 30 * 24 * 60 * 60 * 1000;
const failedLoginLimit = 5;
const loginLockDurationMs = 15 * 60 * 1000;
const sessionCookieName = 'customer_session';
const googleOAuthClient = new OAuth2Client();

export function normalizeCustomerEmail(email) {
  return email.trim().toLowerCase();
}

function normalizeAccountType(value) {
  return value === 'wholesale' ? 'wholesale' : 'retailer';
}

function getSessionToken(request) {
  const cookieHeader = request.headers.cookie || '';
  const sessionCookie = cookieHeader.split(';').map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${sessionCookieName}=`));

  return sessionCookie?.slice(sessionCookieName.length + 1) || '';
}

function setCustomerSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=${token}; HttpOnly; SameSite=Strict; Path=/api/customer-auth; Max-Age=${customerSessionDurationMs / 1000}${secure}`,
  );
}

function clearCustomerSessionCookie(response) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=; HttpOnly; SameSite=Strict; Path=/api/customer-auth; Max-Age=0${secure}`,
  );
}

async function createCustomerSession(customerLogin, request) {
  const token = randomBytes(32).toString('base64url');
  await CustomerLoginSession.create({
    customerLogin: customerLogin._id,
    tokenHash: hashSessionToken(token),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
    ipAddress: String(request.ip || '').slice(0, 64),
    expiresAt: new Date(Date.now() + customerSessionDurationMs),
  });
  return token;
}

async function resolveCustomerSession(request) {
  const token = getSessionToken(request);
  if (!token) return null;

  const session = await CustomerLoginSession.findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  }).populate('customerLogin');

  if (!session || !session.customerLogin?.isActive) return null;
  return { session, customerLogin: session.customerLogin };
}

function publicCustomer(customerLogin) {
  return {
    id: String(customerLogin._id),
    name: customerLogin.name,
    email: customerLogin.email,
    accountType: customerLogin.accountType || 'retailer',
  };
}

async function syncCustomerRecord(email, name, accountType = 'retailer') {
  await Customer.findOneAndUpdate(
    { email },
    {
      $set: { name, accountType, hasAccount: true },
      $setOnInsert: { phone: '', orderCount: 0, lifetimeValue: 0 },
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
}

async function recordFailedCustomerLogin(customerLogin) {
  const lockUntil = new Date(Date.now() + loginLockDurationMs);
  await CustomerLogin.updateOne({ _id: customerLogin._id }, [
    {
      $set: {
        failedLoginAttempts: { $add: [{ $ifNull: ['$failedLoginAttempts', 0] }, 1] },
        lockedUntil: {
          $cond: [
            { $gte: [{ $add: [{ $ifNull: ['$failedLoginAttempts', 0] }, 1] }, failedLoginLimit] },
            lockUntil,
            '$lockedUntil',
          ],
        },
      },
    },
  ]);
}

router.use((_request, response, next) => {
  response.set('Cache-Control', 'no-store');
  return next();
});

router.get('/google/config', (_request, response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
  return response.json({ clientId });
});

router.post('/google', async (request, response) => {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    return response.status(503).json({ error: 'Google sign-in is not configured on the server.' });
  }

  const credential = request.body?.credential;
  const accountType = normalizeAccountType(request.body?.accountType);
  if (typeof credential !== 'string' || credential.length < 1 || credential.length > 10000) {
    return response.status(400).json({ error: 'Google did not provide a valid sign-in credential.' });
  }

  let googleUser;
  try {
    const ticket = await googleOAuthClient.verifyIdToken({ idToken: credential, audience: clientId });
    googleUser = ticket.getPayload();
  } catch (error) {
    console.warn('Google customer credential verification failed.', error);
    return response.status(401).json({ error: 'Google sign-in could not be verified. Please try again.' });
  }

  if (
    !googleUser
    || typeof googleUser.sub !== 'string'
    || typeof googleUser.email !== 'string'
    || googleUser.email_verified !== true
    || googleUser.email.length > 254
  ) {
    return response.status(401).json({ error: 'Use a Google account with a verified email address.' });
  }

  const email = normalizeCustomerEmail(googleUser.email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(401).json({ error: 'Google did not provide a valid email address.' });
  }
  const googleName = (
    typeof googleUser.name === 'string' ? googleUser.name.trim().slice(0, 100) : ''
  );

  const linkedAccount = await CustomerLogin.findOne({ googleId: googleUser.sub });
  if (linkedAccount && linkedAccount.email !== email) {
    return response.status(409).json({ error: 'This Google account is already linked to a different customer email.' });
  }

  let customerLogin = await CustomerLogin.findOne({ email });
  let createdCustomerLogin = false;
  if (!customerLogin) {
    try {
      customerLogin = await CustomerLogin.create({
        email,
        name: googleName || email.split('@')[0].slice(0, 100),
        googleId: googleUser.sub,
        accountType,
        lastLoginAt: new Date(),
      });
      createdCustomerLogin = true;
    } catch (error) {
      if (error.code !== 11000) throw error;
      customerLogin = await CustomerLogin.findOne({ email });
      if (!customerLogin) {
        return response.status(409).json({ error: 'This Google account is already linked to another customer.' });
      }
    }
  }

  if (!customerLogin.isActive) {
    return response.status(403).json({ error: 'This customer account is disabled. Please contact the store.' });
  }
  if (customerLogin.googleId && customerLogin.googleId !== googleUser.sub) {
    return response.status(409).json({ error: 'This email is already linked to a different Google account.' });
  }

  customerLogin.googleId = googleUser.sub;
  customerLogin.name = googleName || customerLogin.name || email.split('@')[0].slice(0, 100);
  customerLogin.accountType = accountType;
  customerLogin.failedLoginAttempts = 0;
  customerLogin.lockedUntil = null;
  customerLogin.lastLoginAt = new Date();
  await customerLogin.save();

  try {
    await syncCustomerRecord(email, customerLogin.name, accountType);
  } catch (error) {
    if (createdCustomerLogin) await CustomerLogin.deleteOne({ _id: customerLogin._id });
    throw error;
  }

  const token = await createCustomerSession(customerLogin, request);
  setCustomerSessionCookie(response, token);
  return response.json({ user: publicCustomer(customerLogin) });
});

router.post('/register', async (request, response) => {
  const body = request.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Enter valid account details.' });
  }

  const firstName = typeof body.firstName === 'string' ? body.firstName.trim() : '';
  const lastName = typeof body.lastName === 'string' ? body.lastName.trim() : '';
  const emailInput = typeof body.email === 'string' ? body.email : '';
  const accountType = normalizeAccountType(body.accountType);
  const password = body.password;
  if (
    firstName.length < 1
    || firstName.length > 50
    || lastName.length < 1
    || lastName.length > 49
    || typeof password !== 'string'
    || password.length < 8
    || password.length > 128
    || emailInput.length > 254
  ) {
    return response.status(400).json({ error: 'Enter a name, valid email, and password with at least 8 characters.' });
  }

  const email = normalizeCustomerEmail(emailInput);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ error: 'Enter a valid email address.' });
  }

  const name = `${firstName} ${lastName}`;
  let customerLogin;
  try {
    customerLogin = await CustomerLogin.create({
      email,
      name,
      accountType,
      passwordHash: await hashAdminPassword(password),
      lastLoginAt: new Date(),
    });
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ error: 'An account already exists for this email address. Please log in.' });
    }
    throw error;
  }

  try {
    await syncCustomerRecord(email, name, accountType);
  } catch (error) {
    await CustomerLogin.deleteOne({ _id: customerLogin._id });
    throw error;
  }

  const token = await createCustomerSession(customerLogin, request);
  setCustomerSessionCookie(response, token);
  return response.status(201).json({ user: publicCustomer(customerLogin) });
});

router.post('/login', async (request, response) => {
  const body = request.body;
  const emailInput = typeof body?.email === 'string' ? body.email : '';
  const accountType = normalizeAccountType(body?.accountType);
  const password = body?.password;
  if (
    !emailInput
    || emailInput.length > 254
    || typeof password !== 'string'
    || password.length < 1
    || password.length > 128
  ) {
    return response.status(400).json({ error: 'Enter a valid email address and password.' });
  }

  const email = normalizeCustomerEmail(emailInput);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response.status(400).json({ error: 'Enter a valid email address and password.' });
  }

  const customerLogin = await CustomerLogin.findOne({ email }).select('+passwordHash');
  if (!customerLogin) {
    await performDummyPasswordCheck(password);
    return response.status(401).json({ error: 'The email or password is incorrect.' });
  }

  if (customerLogin.lockedUntil && customerLogin.lockedUntil > new Date()) {
    return response.status(429).json({ error: 'Too many sign-in attempts. Try again in 15 minutes.' });
  }

  if (!customerLogin.passwordHash) {
    return response.status(401).json({ error: 'This account uses Google sign-in. Choose Continue with Google.' });
  }

  const passwordMatches = await verifyAdminPassword(password, customerLogin.passwordHash);
  if (!passwordMatches || !customerLogin.isActive) {
    await recordFailedCustomerLogin(customerLogin);
    return response.status(401).json({ error: 'The email or password is incorrect.' });
  }

  customerLogin.failedLoginAttempts = 0;
  customerLogin.lockedUntil = null;
  customerLogin.lastLoginAt = new Date();
  customerLogin.accountType = accountType;
  await syncCustomerRecord(customerLogin.email, customerLogin.name, accountType);
  await customerLogin.save();

  const token = await createCustomerSession(customerLogin, request);
  setCustomerSessionCookie(response, token);
  return response.json({ user: publicCustomer(customerLogin) });
});

router.get('/session', async (request, response) => {
  const resolved = await resolveCustomerSession(request);
  if (!resolved) {
    clearCustomerSessionCookie(response);
    return response.status(401).json({ error: 'Please sign in to access your account.' });
  }
  return response.json({ user: publicCustomer(resolved.customerLogin) });
});

router.post('/logout', async (request, response) => {
  const resolved = await resolveCustomerSession(request);
  if (resolved) await CustomerLoginSession.deleteOne({ _id: resolved.session._id });
  clearCustomerSessionCookie(response);
  return response.json({ message: 'You have been signed out.' });
});

export default router;
