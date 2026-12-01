// nexus-meta: {"criteriaHash":"2de6f784016f5508","mapping":[{"criterion":"computeTotals([{sku:'CAM-001',quantity:1}], 'NOEXISTE') no lanza: discount = 0, subtotal = total = 59000 y warnings tiene al menos 1 elemento.","cases":["computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia","computeTotals con otros códigos desconocidos también los ignora con advertencia","la advertencia de cupón desconocido menciona el código informado"]},{"criterion":"applyCoupon(100000, 'NOEXISTE') devuelve 0 sin lanzar.","cases":["applyCoupon(100000, NOEXISTE) devuelve 0 sin lanzar","applyCoupon con cadena vacía o solo espacios devuelve 0"]},{"criterion":"applyCoupon(100000, 'constructor'), applyCoupon(100000, '__proto__') y applyCoupon(100000, 'toString') devuelven 0 (no NaN) y computeTotals con esos códigos agrega una advertencia.","cases":["applyCoupon devuelve 0 y no NaN para propiedades heredadas de Object.prototype","computeTotals con constructor, __proto__ y toString agrega advertencia y no descuenta","findCoupon devuelve undefined para códigos inexistentes o heredados"]},{"criterion":"computeTotals con cupón de solo espacios ('   ') no lanza y devuelve discount = 0.","cases":["computeTotals con cupón de espacios no lanza y devuelve descuento 0"]},{"criterion":"Cupones válidos siguen funcionando: applyCoupon(100000,'FUNNEL20') = 20000; applyCoupon(100000,' bienvenida10 ') = 10000; computeTotals de LIB-006 x1 con 'MITAD50' da discount 44500 y total 44500 sin advertencias de cupón.","cases":["applyCoupon aplica FUNNEL20 y BIENVENIDA10 con espacios y minúsculas","computeTotals de LIB-006 x1 con MITAD50 da descuento 44500, total 44500 y sin advertencias","computeTotals sin cupón no agrega advertencias de cupón","findCoupon encuentra cupones propios sin importar mayúsculas y espacios"]},{"criterion":"Un cupón válido nunca otorga más del 50 % del subtotal.","cases":["un cupón válido nunca otorga más del 50 % del subtotal","computeTotals con cualquier cupón válido deja el descuento en máximo la mitad del subtotal"]}],"cases":["computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia","computeTotals con otros códigos desconocidos también los ignora con advertencia","la advertencia de cupón desconocido menciona el código informado","applyCoupon(100000, NOEXISTE) devuelve 0 sin lanzar","applyCoupon devuelve 0 y no NaN para propiedades heredadas de Object.prototype","computeTotals con constructor, __proto__ y toString agrega advertencia y no descuenta","applyCoupon con cadena vacía o solo espacios devuelve 0","computeTotals con cupón de espacios no lanza y devuelve descuento 0","findCoupon encuentra cupones propios sin importar mayúsculas y espacios","findCoupon devuelve undefined para códigos inexistentes o heredados","applyCoupon aplica FUNNEL20 y BIENVENIDA10 con espacios y minúsculas","computeTotals de LIB-006 x1 con MITAD50 da descuento 44500, total 44500 y sin advertencias","computeTotals sin cupón no agrega advertencias de cupón","un cupón válido nunca otorga más del 50 % del subtotal","computeTotals con cualquier cupón válido deja el descuento en máximo la mitad del subtotal"],"incidentId":"inc_223585ee5d7e676f","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { applyCoupon, computeTotals, findCoupon, COUPONS, MAX_DISCOUNT_PERCENT } from '../../src/pricing';

const CAMARA = [{ sku: 'CAM-001', quantity: 1 }];

describe('cupones desconocidos en computeTotals', () => {
  it('computeTotals con NOEXISTE no lanza, descuento 0, total igual al subtotal y con advertencia', () => {
    let totals!: ReturnType<typeof computeTotals>;
    expect(() => {
      totals = computeTotals(CAMARA, 'NOEXISTE');
    }).not.toThrow();
    expect(totals.discount).toBe(0);
    expect(totals.subtotal).toBe(59000);
    expect(totals.total).toBe(59000);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });

  it('computeTotals con otros códigos desconocidos también los ignora con advertencia', () => {
    for (const code of ['XYZ', 'funnel21', 'MITAD51', 'cupon-falso', 'FUNNEL 20']) {
      const totals = computeTotals(CAMARA, code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(59000);
      expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('la advertencia de cupón desconocido menciona el código informado', () => {
    const totals = computeTotals(CAMARA, 'NOEXISTE');
    expect(totals.warnings.some((w) => w.includes('NOEXISTE'))).toBe(true);
  });
});

describe('applyCoupon con códigos desconocidos', () => {
  it('applyCoupon(100000, NOEXISTE) devuelve 0 sin lanzar', () => {
    expect(() => applyCoupon(100000, 'NOEXISTE')).not.toThrow();
    expect(applyCoupon(100000, 'NOEXISTE')).toBe(0);
  });

  it('applyCoupon devuelve 0 y no NaN para propiedades heredadas de Object.prototype', () => {
    for (const code of ['constructor', '__proto__', 'toString', 'hasOwnProperty', 'valueOf', 'CONSTRUCTOR', ' constructor ']) {
      const result = applyCoupon(100000, code);
      expect(Number.isNaN(result)).toBe(false);
      expect(result).toBe(0);
    }
  });

  it('computeTotals con constructor, __proto__ y toString agrega advertencia y no descuenta', () => {
    for (const code of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
      const totals = computeTotals(CAMARA, code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(59000);
      expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('applyCoupon con cadena vacía o solo espacios devuelve 0', () => {
    expect(applyCoupon(100000, '')).toBe(0);
    expect(applyCoupon(100000, '  ')).toBe(0);
    expect(applyCoupon(100000, '\t\n')).toBe(0);
  });
});

describe('cupón de solo espacios en computeTotals', () => {
  it('computeTotals con cupón de espacios no lanza y devuelve descuento 0', () => {
    for (const code of ['   ', ' ', '\t']) {
      let totals!: ReturnType<typeof computeTotals>;
      expect(() => {
        totals = computeTotals(CAMARA, code);
      }).not.toThrow();
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(59000);
    }
  });
});

describe('findCoupon', () => {
  it('findCoupon encuentra cupones propios sin importar mayúsculas y espacios', () => {
    expect(findCoupon('funnel20')).toBeDefined();
    expect(findCoupon(' Funnel20 ')?.percent).toBe(20);
  });

  it('findCoupon devuelve undefined para códigos inexistentes o heredados', () => {
    expect(findCoupon('xyz')).toBeUndefined();
    expect(findCoupon('constructor')).toBeUndefined();
    expect(findCoupon('__proto__')).toBeUndefined();
    expect(findCoupon('toString')).toBeUndefined();
    expect(findCoupon('')).toBeUndefined();
  });
});

describe('cupones válidos siguen funcionando', () => {
  it('applyCoupon aplica FUNNEL20 y BIENVENIDA10 con espacios y minúsculas', () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
  });

  it('computeTotals de LIB-006 x1 con MITAD50 da descuento 44500, total 44500 y sin advertencias', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');
    expect(totals.subtotal).toBe(89000);
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
    expect(totals.warnings).toEqual([]);
  });

  it('computeTotals sin cupón no agrega advertencias de cupón', () => {
    const totals = computeTotals(CAMARA);
    expect(totals.discount).toBe(0);
    expect(totals.warnings).toEqual([]);
  });
});

describe('tope del 50 %', () => {
  it('un cupón válido nunca otorga más del 50 % del subtotal', () => {
    expect(MAX_DISCOUNT_PERCENT).toBe(50);
    for (const code of Object.keys(COUPONS)) {
      for (const subtotal of [1000, 59000, 100000, 2000000]) {
        const discount = applyCoupon(subtotal, code);
        expect(discount).toBeGreaterThanOrEqual(0);
        expect(discount).toBeLessThanOrEqual(subtotal / 2);
      }
    }
  });

  it('computeTotals con cualquier cupón válido deja el descuento en máximo la mitad del subtotal', () => {
    for (const code of Object.keys(COUPONS)) {
      const totals = computeTotals([{ sku: 'LIB-006', quantity: 2 }], code);
      expect(totals.discount).toBeLessThanOrEqual(totals.subtotal / 2);
      expect(totals.total).toBeGreaterThanOrEqual(totals.subtotal / 2);
    }
  });
});
