// nexus-meta: {"criteriaHash":"1548a2c310d87faa","mapping":[{"criterion":"computeTotals([{sku:'CAM-001',quantity:1}], 'NOEXISTE') no lanza: discount = 0, total = subtotal = 59000 y warnings tiene al menos 1 elemento.","cases":["computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia"]},{"criterion":"applyCoupon(100000, 'NOEXISTE') devuelve 0 y no lanza.","cases":["applyCoupon con NOEXISTE devuelve 0 sin lanzar"]},{"criterion":"Códigos desconocidos de la misma clase ('constructor', '__proto__', 'toString', ' xyz ') no lanzan, dan descuento 0 y generan advertencia en computeTotals.","cases":["applyCoupon devuelve 0 para otros códigos desconocidos y claves del prototipo","computeTotals con códigos desconocidos de la misma clase no lanza, descuento 0 y advierte","computeTotals con cadena de solo espacios no lanza y no aplica descuento"]},{"criterion":"Cupones válidos no cambian: computeTotals([{sku:'LIB-006',quantity:1}], 'MITAD50') da discount 44500 y total 44500 sin advertencias de cupón; applyCoupon(100000, ' bienvenida10 ') = 10000.","cases":["los cupones válidos conservan su descuento en computeTotals sin advertencia de cupón","los cupones válidos conservan su descuento en applyCoupon"]},{"criterion":"Sin cupón (undefined o cadena vacía) discount = 0 y warnings no incluye advertencia de cupón.","cases":["sin cupón (undefined o cadena vacía) no hay descuento ni advertencia de cupón"]},{"criterion":"POST /api/checkout con couponCode 'NOEXISTE' responde 200 (no 500) con discount 0 y warnings no vacío.","cases":["el cálculo que usa el checkout con NOEXISTE produce descuento 0 y advertencias en lugar de error 500"]}],"cases":["computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia","applyCoupon con NOEXISTE devuelve 0 sin lanzar","applyCoupon devuelve 0 para otros códigos desconocidos y claves del prototipo","computeTotals con códigos desconocidos de la misma clase no lanza, descuento 0 y advierte","computeTotals con cadena de solo espacios no lanza y no aplica descuento","los cupones válidos conservan su descuento en computeTotals sin advertencia de cupón","los cupones válidos conservan su descuento en applyCoupon","sin cupón (undefined o cadena vacía) no hay descuento ni advertencia de cupón","el cálculo que usa el checkout con NOEXISTE produce descuento 0 y advertencias en lugar de error 500"],"incidentId":"inc_c12094bccea06df6","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { applyCoupon, computeTotals } from '../../src/pricing';

const CART = [{ sku: 'CAM-001', quantity: 1 }];
const BASELINE_WARNINGS = computeTotals(CART).warnings.length;

describe('Cupón desconocido en checkout (regresión)', () => {
  it('computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia', () => {
    const totals = computeTotals(CART, 'NOEXISTE');
    expect(totals.subtotal).toBe(59000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(59000);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });

  it('applyCoupon con NOEXISTE devuelve 0 sin lanzar', () => {
    expect(() => applyCoupon(100000, 'NOEXISTE')).not.toThrow();
    expect(applyCoupon(100000, 'NOEXISTE')).toBe(0);
  });

  it('applyCoupon devuelve 0 para otros códigos desconocidos y claves del prototipo', () => {
    for (const code of ['OTRO', 'constructor', '__proto__', 'toString', 'hasOwnProperty', ' xyz ']) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });

  it('computeTotals con códigos desconocidos de la misma clase no lanza, descuento 0 y advierte', () => {
    for (const code of ['constructor', '__proto__', 'toString', ' xyz ', 'CUPON-FALSO', 'noexiste']) {
      expect(() => computeTotals(CART, code)).not.toThrow();
      const totals = computeTotals(CART, code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(totals.subtotal);
      expect(totals.warnings.length).toBeGreaterThan(BASELINE_WARNINGS);
    }
  });

  it('computeTotals con cadena de solo espacios no lanza y no aplica descuento', () => {
    expect(() => computeTotals(CART, ' ')).not.toThrow();
    const totals = computeTotals(CART, ' ');
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(59000);
  });

  it('los cupones válidos conservan su descuento en computeTotals sin advertencia de cupón', () => {
    const items = [{ sku: 'LIB-006', quantity: 1 }];
    const baseline = computeTotals(items).warnings.length;
    const totals = computeTotals(items, 'MITAD50');
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
    expect(totals.warnings.length).toBe(baseline);
  });

  it('los cupones válidos conservan su descuento en applyCoupon', () => {
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
    expect(applyCoupon(100000, 'MITAD50')).toBe(50000);
  });

  it('sin cupón (undefined o cadena vacía) no hay descuento ni advertencia de cupón', () => {
    for (const code of [undefined, '']) {
      const totals = computeTotals(CART, code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(59000);
      expect(totals.warnings.length).toBe(BASELINE_WARNINGS);
    }
  });

  it('el cálculo que usa el checkout con NOEXISTE produce descuento 0 y advertencias en lugar de error 500', () => {
    let totals: ReturnType<typeof computeTotals> | undefined;
    expect(() => {
      totals = computeTotals([{ sku: 'CAM-001', quantity: 1 }], 'NOEXISTE');
    }).not.toThrow();
    expect(totals?.discount).toBe(0);
    expect(totals?.warnings.length).toBeGreaterThanOrEqual(1);
  });
});
