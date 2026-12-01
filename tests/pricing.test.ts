import { describe, expect, it } from 'vitest';
import { applyCoupon, computeTotals, parseQuantity } from '../src/pricing';

describe('parseQuantity', () => {
  it('keeps numeric quantities', () => {
    expect(parseQuantity(3)).toBe(3);
  });

  it('parses quantities typed as text', () => {
    expect(parseQuantity('2')).toBe(2);
  });
});

describe('applyCoupon', () => {
  it('applies a percentage coupon over the subtotal', () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
  });

  it('accepts coupon codes regardless of case and spacing', () => {
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
  });
});

describe('computeTotals', () => {
  it('adds up every cart line', () => {
    const totals = computeTotals([
      { sku: 'CAM-001', quantity: 2 },
      { sku: 'STK-003', quantity: '3' },
    ]);

    expect(totals.subtotal).toBe(2 * 59000 + 3 * 12000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(totals.subtotal);
    expect(totals.lines).toHaveLength(2);
    expect(totals.warnings).toEqual([]);
  });

  it('applies the coupon discount to the total', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');

    expect(totals.subtotal).toBe(89000);
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
  });

  it('warns when the requested quantity exceeds the stock', () => {
    const totals = computeTotals([{ sku: 'BUZ-005', quantity: 10 }]);

    expect(totals.total).toBe(1390000);
    expect(totals.warnings).toHaveLength(1);
  });
});
