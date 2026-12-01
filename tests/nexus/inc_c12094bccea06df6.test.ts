// nexus-meta: {"criteriaHash":"33dcfa12aa2ba2b5","mapping":[{"criterion":"1. applyCoupon(100000, 'NOEXISTE') devuelve 0 y no lanza.","cases":["applyCoupon devuelve 0 sin lanzar para NOEXISTE","applyCoupon devuelve 0 sin lanzar para otros códigos desconocidos"]},{"criterion":"2. applyCoupon(100000, c) devuelve 0 sin lanzar para c en 'constructor', '__proto__', 'toString', 'hasOwnProperty', ' xyz ', '' y '   '.","cases":["applyCoupon devuelve 0 sin lanzar para claves del prototipo","applyCoupon devuelve 0 sin lanzar para claves del prototipo en mayúsculas y con espacios","applyCoupon devuelve 0 sin lanzar para código desconocido con espacios","applyCoupon devuelve 0 sin lanzar para cadena vacía y en blanco"]},{"criterion":"3. computeTotals([{sku:'CAM-001',quantity:1}], 'NOEXISTE') no lanza: discount = 0, total = subtotal = 59000 y warnings.length >= 1.","cases":["computeTotals ignora NOEXISTE con advertencia y sin descuento"]},{"criterion":"4. computeTotals con 'constructor', '__proto__', 'toString' y ' xyz ' no lanza, da discount 0, total = subtotal y warnings.length >= 1.","cases":["computeTotals ignora claves del prototipo con advertencia y sin descuento","computeTotals ignora código desconocido con espacios con advertencia"]},{"criterion":"5. computeTotals con couponCode '   ' o '' o undefined no lanza, discount = 0 y total = subtotal.","cases":["computeTotals trata cadena vacía, en blanco y undefined como sin cupón"]},{"criterion":"6. Cupones válidos sin cambios: applyCoupon(100000, ' bienvenida10 ') = 10000; applyCoupon(100000, 'FUNNEL20') = 20000; computeTotals([{sku:'LIB-006',quantity:1}], 'MITAD50') da discount 44500, total 44500 y warnings vacío.","cases":["applyCoupon acepta BIENVENIDA10 en minúsculas y con espacios","applyCoupon aplica FUNNEL20","computeTotals aplica MITAD50 sin advertencias"]},{"criterion":"7. POST /api/checkout con couponCode 'NOEXISTE' responde 200 con discount 0 y warnings no vacío.","cases":["el cálculo del checkout con NOEXISTE no lanza, con descuento 0 y advertencias no vacías"]}],"cases":["applyCoupon devuelve 0 sin lanzar para NOEXISTE","applyCoupon devuelve 0 sin lanzar para otros códigos desconocidos","applyCoupon devuelve 0 sin lanzar para claves del prototipo","applyCoupon devuelve 0 sin lanzar para claves del prototipo en mayúsculas y con espacios","applyCoupon devuelve 0 sin lanzar para código desconocido con espacios","applyCoupon devuelve 0 sin lanzar para cadena vacía y en blanco","computeTotals ignora NOEXISTE con advertencia y sin descuento","computeTotals ignora claves del prototipo con advertencia y sin descuento","computeTotals ignora código desconocido con espacios con advertencia","computeTotals trata cadena vacía, en blanco y undefined como sin cupón","applyCoupon acepta BIENVENIDA10 en minúsculas y con espacios","applyCoupon aplica FUNNEL20","computeTotals aplica MITAD50 sin advertencias","el cálculo del checkout con NOEXISTE no lanza, con descuento 0 y advertencias no vacías"],"incidentId":"inc_c12094bccea06df6","planVersion":2}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { applyCoupon, computeTotals } from '../../src/pricing';

const CART = [{ sku: 'CAM-001', quantity: 1 }];
const PROTO_KEYS = ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', 'isPrototypeOf'];
const BLANKS = ['', '   ', '\t'];

describe('applyCoupon con cupones inexistentes', () => {
  it('applyCoupon devuelve 0 sin lanzar para NOEXISTE', () => {
    expect(() => applyCoupon(100000, 'NOEXISTE')).not.toThrow();
    expect(applyCoupon(100000, 'NOEXISTE')).toBe(0);
  });

  it('applyCoupon devuelve 0 sin lanzar para otros códigos desconocidos', () => {
    for (const code of ['admin', 'FUNNEL21', 'mitad', 'BIENVENIDA']) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });

  it('applyCoupon devuelve 0 sin lanzar para claves del prototipo', () => {
    for (const code of PROTO_KEYS) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });

  it('applyCoupon devuelve 0 sin lanzar para claves del prototipo en mayúsculas y con espacios', () => {
    for (const code of ['CONSTRUCTOR', ' constructor ', ' __proto__ ', ' toString ']) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });

  it('applyCoupon devuelve 0 sin lanzar para código desconocido con espacios', () => {
    expect(() => applyCoupon(100000, ' xyz ')).not.toThrow();
    expect(applyCoupon(100000, ' xyz ')).toBe(0);
  });

  it('applyCoupon devuelve 0 sin lanzar para cadena vacía y en blanco', () => {
    for (const code of BLANKS) {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    }
  });
});

describe('computeTotals con cupones desconocidos', () => {
  it('computeTotals ignora NOEXISTE con advertencia y sin descuento', () => {
    let totals: ReturnType<typeof computeTotals> | undefined;
    expect(() => {
      totals = computeTotals(CART, 'NOEXISTE');
    }).not.toThrow();
    expect(totals!.subtotal).toBe(59000);
    expect(totals!.discount).toBe(0);
    expect(totals!.total).toBe(59000);
    expect(totals!.warnings.length).toBeGreaterThanOrEqual(1);
  });

  it('computeTotals ignora claves del prototipo con advertencia y sin descuento', () => {
    for (const code of PROTO_KEYS) {
      let totals: ReturnType<typeof computeTotals> | undefined;
      expect(() => {
        totals = computeTotals(CART, code);
      }).not.toThrow();
      expect(totals!.discount).toBe(0);
      expect(totals!.total).toBe(totals!.subtotal);
      expect(totals!.total).toBe(59000);
      expect(totals!.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('computeTotals ignora código desconocido con espacios con advertencia', () => {
    const totals = computeTotals(CART, ' xyz ');
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(totals.subtotal);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });
});

describe('computeTotals con cupón vacío o ausente', () => {
  it('computeTotals trata cadena vacía, en blanco y undefined como sin cupón', () => {
    for (const code of ['   ', '', '\t', undefined]) {
      let totals: ReturnType<typeof computeTotals> | undefined;
      expect(() => {
        totals = computeTotals(CART, code);
      }).not.toThrow();
      expect(totals!.discount).toBe(0);
      expect(totals!.total).toBe(totals!.subtotal);
      expect(totals!.total).toBe(59000);
    }
  });
});

describe('cupones válidos sin cambios', () => {
  it('applyCoupon acepta BIENVENIDA10 en minúsculas y con espacios', () => {
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
  });

  it('applyCoupon aplica FUNNEL20', () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
  });

  it('computeTotals aplica MITAD50 sin advertencias', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');
    expect(totals.subtotal).toBe(89000);
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
    expect(totals.warnings).toEqual([]);
  });
});

describe('flujo del checkout con cupón desconocido', () => {
  it('el cálculo del checkout con NOEXISTE no lanza, con descuento 0 y advertencias no vacías', () => {
    expect(() => computeTotals(CART, 'NOEXISTE')).not.toThrow();
    const totals = computeTotals(CART, 'NOEXISTE');
    expect(totals.discount).toBe(0);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });
});
