import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createAdminSession, verifySessionToken } from './auth';

describe('admin auth session helpers', () => {
  it('creates and verifies a valid admin session', () => {
    const session = createAdminSession('admin@example.com');
    const verified = verifySessionToken(session.token);

    assert.ok(verified);
    assert.equal(verified?.email, 'admin@example.com');
    assert.equal(verified?.role, 'ADMIN');
  });

  it('rejects expired sessions', () => {
    const expiredToken = [
      'eyJhbGciOiJIUzI1NiJ9',
      Buffer.from(JSON.stringify({ email: 'admin@example.com', role: 'ADMIN', exp: 1, iat: 1 })).toString('base64url'),
      'invalid-signature',
    ].join('.');

    assert.equal(verifySessionToken(expiredToken), null);
  });
});
