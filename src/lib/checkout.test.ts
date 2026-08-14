import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateCartItems } from './checkout';

describe('checkout validation', () => {
  it('accepts valid cart items within stock', async () => {
    const result = await validateCartItems([
      { productId: 'prod-1', quantity: 2 },
    ] as const, [
      { id: 'prod-1', price: 1500, stock: 10 },
    ] as const);

    assert.equal(result.valid, true);
    assert.equal(result.total, 3000);
  });

  it('rejects invalid cart items and overselling', async () => {
    const result = await validateCartItems([
      { productId: 'missing', quantity: 1 },
      { productId: 'prod-1', quantity: 99 },
    ] as const, [
      { id: 'prod-1', price: 1500, stock: 10 },
    ] as const);

    assert.equal(result.valid, false);
    assert.ok(Array.isArray(result.errors));
    assert.ok(result.errors.length > 0);
  });
});
