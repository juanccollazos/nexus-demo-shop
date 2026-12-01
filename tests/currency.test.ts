import { describe, expect, it } from 'vitest';
import { convertFromCop, formatMoney } from '../src/currency';

describe('convertFromCop', () => {
  it('keeps COP amounts as whole pesos', () => {
    expect(convertFromCop(59000, 'COP')).toBe(59000);
  });

  it('converts COP to USD with two decimals', () => {
    expect(convertFromCop(59000, 'USD')).toBe(14.75);
  });
});

describe('formatMoney', () => {
  it('formats COP with thousands separators and no decimals', () => {
    expect(formatMoney(1390000, 'COP')).toBe('$ 1.390.000');
  });

  it('formats USD with two decimals', () => {
    expect(formatMoney(59000, 'USD')).toBe('US$ 14.75');
  });

  it('uses COP when no currency is given', () => {
    expect(formatMoney(12000)).toBe('$ 12.000');
  });
});
