import crypto from 'node:crypto';

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const AUTH_SECRET = process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? 'dev-admin-secret-change-me';

export type AdminSession = {
  email: string;
  role: 'ADMIN';
  iat: number;
  exp: number;
};

function base64UrlEncode(value: string | Buffer) {
  return Buffer.isBuffer(value)
    ? value.toString('base64url')
    : Buffer.from(value).toString('base64url');
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function createSignature(input: string) {
  return crypto.createHmac('sha256', AUTH_SECRET).update(input).digest('base64url');
}

function parseToken(token: string) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  if (!header || !payload || !signature) return null;

  const expectedSignature = createSignature(`${header}.${payload}`);
  if (signature.length !== expectedSignature.length) return null;

  try {
    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }
  } catch {
    return null;
  }

  try {
    return JSON.parse(base64UrlDecode(payload)) as AdminSession;
  } catch {
    return null;
  }
}

export function createAdminSession(email: string) {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload: AdminSession = {
    email,
    role: 'ADMIN',
    iat: nowSeconds,
    exp: Math.floor((Date.now() + SESSION_TTL_MS) / 1000),
  };

  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = createSignature(`${header}.${body}`);

  return {
    token: `${header}.${body}.${signature}`,
    expiresAt: payload.exp,
  };
}

export function verifySessionToken(token: string): AdminSession | null {
  const payload = parseToken(token);

  if (!payload || payload.role !== 'ADMIN' || !payload.email) {
    return null;
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (payload.exp <= nowSeconds) {
    return null;
  }

  return payload;
}
