import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import AdminSession from './models/AdminSession.js';
import AdminUser from './models/AdminUser.js';

const scrypt = promisify(scryptCallback);
const sessionCookieName = 'admin_session';
export const adminSessionDurationMs = 8 * 60 * 60 * 1000;
const failedLoginLimit = 5;
const loginLockDurationMs = 15 * 60 * 1000;
const dummySalt = Buffer.alloc(16);

export function normalizeAdminEmail(email) {
  return email.trim().toLowerCase();
}

export async function hashAdminPassword(password) {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, 64, { maxmem: 64 * 1024 * 1024 });
  return `scrypt$${salt.toString('base64url')}$${Buffer.from(derivedKey).toString('base64url')}`;
}

export async function verifyAdminPassword(password, passwordHash) {
  const [algorithm, encodedSalt, encodedHash] = passwordHash.split('$');
  if (algorithm !== 'scrypt' || !encodedSalt || !encodedHash) return false;

  const salt = Buffer.from(encodedSalt, 'base64url');
  const expected = Buffer.from(encodedHash, 'base64url');
  if (salt.length !== 16 || expected.length !== 64) return false;

  const actual = Buffer.from(await scrypt(password, salt, expected.length, { maxmem: 64 * 1024 * 1024 }));
  return timingSafeEqual(actual, expected);
}

export async function performDummyPasswordCheck(password) {
  await scrypt(password, dummySalt, 64, { maxmem: 64 * 1024 * 1024 });
}

export function hashSessionToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function ensureInitialAdmin() {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim();
  const configuredPassword = process.env.ADMIN_PASSWORD;

  const activeSuperAdmin = await AdminUser.findOne({ role: 'super_admin', isActive: true }).select('_id');
  if (activeSuperAdmin) return true;
  if (!configuredEmail && !configuredPassword) return false;
  if (!configuredEmail || !configuredPassword) {
    throw new Error('Set both ADMIN_EMAIL and ADMIN_PASSWORD to initialize the first administrator.');
  }
  if (configuredPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD must contain at least 12 characters.');
  }

  const email = normalizeAdminEmail(configuredEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.');
  }

  try {
    await AdminUser.create({
      email,
      name: process.env.ADMIN_NAME?.trim() || 'Store Administrator',
      passwordHash: await hashAdminPassword(configuredPassword),
      role: 'super_admin',
      isActive: true,
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  return true;
}

export async function createAdminSession(adminUser, request) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + adminSessionDurationMs);
  const session = await AdminSession.create({
    adminUser: adminUser._id,
    tokenHash: hashSessionToken(token),
    userAgent: String(request.get('user-agent') || '').slice(0, 500),
    ipAddress: String(request.ip || '').slice(0, 64),
    expiresAt,
  });

  return { token, session };
}

export function setAdminSessionCookie(response, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=${token}; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=${adminSessionDurationMs / 1000}${secure}`,
  );
}

export function clearAdminSessionCookie(response) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader(
    'Set-Cookie',
    `${sessionCookieName}=; HttpOnly; SameSite=Strict; Path=/api/admin; Max-Age=0${secure}`,
  );
}

function getSessionToken(request) {
  const cookieHeader = request.headers.cookie || '';
  const sessionCookie = cookieHeader.split(';').map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${sessionCookieName}=`));

  return sessionCookie?.slice(sessionCookieName.length + 1) || '';
}

export async function resolveAdminSession(request) {
  const token = getSessionToken(request);
  if (!token) return null;

  const session = await AdminSession.findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  }).populate('adminUser');

  if (!session || !session.adminUser?.isActive) return null;

  return { session, adminUser: session.adminUser };
}

export async function requireAdmin(request, response, next) {
  try {
    const resolved = await resolveAdminSession(request);
    if (!resolved) {
      clearAdminSessionCookie(response);
      return response.status(401).json({ error: 'Please sign in to access the admin panel.' });
    }

    request.adminUser = resolved.adminUser;
    request.adminSession = resolved.session;
    return next();
  } catch (error) {
    return next(error);
  }
}

export function requireAdminRole(...roles) {
  return (request, response, next) => {
    if (!request.adminUser || !roles.includes(request.adminUser.role)) {
      return response.status(403).json({ error: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}

export async function recordFailedAdminLogin(adminUser) {
  const lockUntil = new Date(Date.now() + loginLockDurationMs);
  await AdminUser.updateOne({ _id: adminUser._id }, [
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
