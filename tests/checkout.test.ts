import { describe, expect, it } from 'vitest';
import { POST } from '../api/checkout';

function checkoutRequest(body: unknown): Request {
  return new Request('http://localhost/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/checkout', () => {
  it('prices a cart in COP by default', async () => {
    const response = await POST(checkoutRequest({ items: [{ sku: 'CAM-001', quantity: 2 }] }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      subtotal: 118000,
      discount: 0,
      total: 118000,
      currency: 'COP',
      formatted: '$ 118.000',
      warnings: [],
    });
  });

  it('applies a valid coupon and converts to USD', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: 5 }], couponCode: 'FUNNEL20', currency: 'USD' }),
    );
    const body = (await response.json()) as Record<string, unknown>;

    expect(response.status).toBe(200);
    expect(body.subtotal).toBe(40);
    expect(body.discount).toBe(8);
    expect(body.total).toBe(32);
    expect(body.formatted).toBe('US$ 32.00');
  });

  it('rejects products that are not in the catalog', async () => {
    const response = await POST(checkoutRequest({ items: [{ sku: 'NOPE-999', quantity: 1 }] }));

    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: string };
    expect(body.error).toContain('NOPE-999');
  });

  it('rejects an empty cart', async () => {
    const response = await POST(checkoutRequest({ items: [] }));

    expect(response.status).toBe(400);
  });
});
