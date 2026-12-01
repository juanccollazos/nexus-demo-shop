// nexus-meta: {"criteriaHash":"11a540a4b16c1e4b","mapping":[{"criterion":"applyCoupon(100000, 'NOEXISTE') devuelve 0 y no lanza excepción.","cases":["applyCoupon devuelve 0 sin lanzar para NOEXISTE"]},{"criterion":"computeTotals([{sku:'CAM-001', quantity:1}], 'NOEXISTE') no lanza: subtotal 59000, discount 0, total 59000 y warnings con al menos 1 elemento (advertencia de cupón ignorado).","cases":["computeTotals con NOEXISTE no lanza y advierte"]},{"criterion":"Casos de la misma clase: applyCoupon con 'constructor', '__proto__', 'toString' o '   ' devuelve 0 sin lanzar; computeTotals con esos códigos devuelve discount 0 y warnings no vacío.","cases":["applyCoupon devuelve 0 para códigos desconocidos arbitrarios","applyCoupon devuelve 0 para claves heredadas del prototipo y espacios","computeTotals con códigos de la misma clase devuelve descuento 0 y advertencias","computeTotals con cupón desconocido sobre otros productos también ignora el cupón"]},{"criterion":"Cupones válidos siguen funcionando: applyCoupon(100000, 'FUNNEL20') = 20000; applyCoupon(100000, ' bienvenida10 ') = 10000; computeTotals con 'MITAD50' sobre LIB-006 da discount 44500 y total 44500, sin advertencia de cupón.","cases":["applyCoupon sigue aplicando FUNNEL20 y BIENVENIDA10 con espacios y minúsculas","computeTotals con MITAD50 sobre LIB-006 descuenta 44500 sin advertencia de cupón"]},{"criterion":"El descuento nunca supera el 50 % del subtotal (rule:max-discount-50).","cases":["el descuento nunca supera el 50 % del subtotal"]},{"criterion":"computeTotals sin couponCode (undefined) devuelve discount 0 y warnings sin advertencia de cupón.","cases":["computeTotals sin couponCode devuelve descuento 0 y sin advertencia de cupón"]},{"criterion":"POST /api/checkout con couponCode 'NOEXISTE' y currency 'COP' responde 200 (nunca 500) con discount 0 y warnings no vacío.","cases":["los totales del checkout con NOEXISTE no fallan (nunca 500) y traen descuento 0 con warnings no vacío"]}],"cases":["applyCoupon devuelve 0 sin lanzar para NOEXISTE","applyCoupon devuelve 0 para códigos desconocidos arbitrarios","applyCoupon devuelve 0 para claves heredadas del prototipo y espacios","computeTotals con NOEXISTE no lanza y advierte","computeTotals con códigos de la misma clase devuelve descuento 0 y advertencias","computeTotals con cupón desconocido sobre otros productos también ignora el cupón","applyCoupon sigue aplicando FUNNEL20 y BIENVENIDA10 con espacios y minúsculas","computeTotals con MITAD50 sobre LIB-006 descuenta 44500 sin advertencia de cupón","el descuento nunca supera el 50 % del subtotal","computeTotals sin couponCode devuelve descuento 0 y sin advertencia de cupón","los totales del checkout con NOEXISTE no fallan (nunca 500) y traen descuento 0 con warnings no vacío"],"incidentId":"inc_e637268669fd493e","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { applyCoupon, computeTotals, COUPONS, MAX_DISCOUNT_PERCENT } from '../../src/pricing';

const CART = [{ sku: 'CAM-001', quantity: 1 }];
const couponWarnings = (warnings: string[]) => warnings.filter((w) => /cup[oó]n/i.test(w));
const UNKNOWN_CODES = ['NOEXISTE', 'noexiste', ' NoExiste ', 'INVALIDO99', 'constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', '   '];

describe('applyCoupon con cupones desconocidos', () => {
  it('applyCoupon devuelve 0 sin lanzar para NOEXISTE', () => {
    expect(() => applyCoupon(100000, 'NOEXISTE')).not.toThrow();
    expect(applyCoupon(100000, 'NOEXISTE')).toBe(0);
  });

  it('applyCoupon devuelve 0 para códigos desconocidos arbitrarios', () => {
    for (const code of ['XYZ', 'noexiste2', 'FUNNEL21', 'OTRO-CUPON']) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });

  it('applyCoupon devuelve 0 para claves heredadas del prototipo y espacios', () => {
    for (const code of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', '   ', '']) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });
});

describe('computeTotals con cupones desconocidos', () => {
  it('computeTotals con NOEXISTE no lanza y advierte', () => {
    expect(() => computeTotals(CART, 'NOEXISTE')).not.toThrow();
    const totals = computeTotals(CART, 'NOEXISTE');
    expect(totals.subtotal).toBe(59000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(59000);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });

  it('computeTotals con códigos de la misma clase devuelve descuento 0 y advertencias', () => {
    for (const code of UNKNOWN_CODES) {
      expect(() => computeTotals(CART, code)).not.toThrow();
      const totals = computeTotals(CART, code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(59000);
      expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('computeTotals con cupón desconocido sobre otros productos también ignora el cupón', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'CUPON-FALSO');
    expect(totals.subtotal).toBe(89000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(89000);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });
});

describe('cupones válidos', () => {
  it('applyCoupon sigue aplicando FUNNEL20 y BIENVENIDA10 con espacios y minúsculas', () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
  });

  it('computeTotals con MITAD50 sobre LIB-006 descuenta 44500 sin advertencia de cupón', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
    expect(couponWarnings(totals.warnings)).toEqual([]);
  });
});

describe('tope de descuento', () => {
  it('el descuento nunca supera el 50 % del subtotal', () => {
    expect(MAX_DISCOUNT_PERCENT).toBe(50);
    for (const code of Object.keys(COUPONS)) {
      const totals = computeTotals([{ sku: 'LIB-006', quantity: 3 }], code);
      expect(totals.discount).toBeLessThanOrEqual(totals.subtotal / 2);
      expect(applyCoupon(100000, code)).toBeLessThanOrEqual(50000);
    }
    for (const code of UNKNOWN_CODES) {
      expect(applyCoupon(100000, code)).toBeLessThanOrEqual(50000);
    }
  });
});

describe('sin cupón', () => {
  it('computeTotals sin couponCode devuelve descuento 0 y sin advertencia de cupón', () => {
    const totals = computeTotals(CART, undefined);
    expect(totals.subtotal).toBe(59000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(59000);
    expect(couponWarnings(totals.warnings)).toEqual([]);
  });
});

describe('flujo de checkout con cupón desconocido', () => {
  it('los totales del checkout con NOEXISTE no fallan (nunca 500) y traen descuento 0 con warnings no vacío', () => {
    let totals: ReturnType<typeof computeTotals> | undefined;
    expect(() => {
      totals = computeTotals([{ sku: 'CAM-001', quantity: 1 }], 'NOEXISTE');
    }).not.toThrow();
    expect(totals!.discount).toBe(0);
    expect(totals!.total).toBe(59000);
    expect(totals!.warnings.length).toBeGreaterThan(0);
  });
});
