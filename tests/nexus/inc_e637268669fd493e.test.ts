// nexus-meta: {"criteriaHash":"cdd5995a57a56bbf","mapping":[{"criterion":"applyCoupon(100000, c) devuelve 0 y no lanza para c en 'NOEXISTE', 'FOO', 'constructor', '__proto__', 'toString', 'hasOwnProperty', '' y '   '.","cases":["applyCoupon(100000, 'NOEXISTE') devuelve 0 y no lanza","applyCoupon(100000, 'FOO') devuelve 0 y no lanza","applyCoupon(100000, 'constructor') devuelve 0 y no lanza","applyCoupon(100000, '__proto__') devuelve 0 y no lanza","applyCoupon(100000, 'toString') devuelve 0 y no lanza","applyCoupon(100000, 'hasOwnProperty') devuelve 0 y no lanza","applyCoupon(100000, '') devuelve 0 y no lanza","applyCoupon(100000, '   ') devuelve 0 y no lanza","applyCoupon no lanza con valores que no son string"]},{"criterion":"computeTotals([{sku:'CAM-001', quantity:1}], c) no lanza para esos mismos códigos. Devuelve subtotal 59000, discount 0, total 59000 y warnings con al menos un elemento. Esto vale también con otros SKU como LIB-006 o BUZ-005.","cases":["computeTotals con CAM-001 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '   ' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '   ' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '   ' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con CAM-001 y cupón 'FOO' agrega una advertencia","computeTotals con CAM-001 y cupón 'constructor' agrega una advertencia","computeTotals con CAM-001 y cupón '__proto__' agrega una advertencia","computeTotals con CAM-001 y cupón 'toString' agrega una advertencia","computeTotals con CAM-001 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con LIB-006 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con LIB-006 y cupón 'FOO' agrega una advertencia","computeTotals con LIB-006 y cupón 'constructor' agrega una advertencia","computeTotals con LIB-006 y cupón '__proto__' agrega una advertencia","computeTotals con LIB-006 y cupón 'toString' agrega una advertencia","computeTotals con LIB-006 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con BUZ-005 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con BUZ-005 y cupón 'FOO' agrega una advertencia","computeTotals con BUZ-005 y cupón 'constructor' agrega una advertencia","computeTotals con BUZ-005 y cupón '__proto__' agrega una advertencia","computeTotals con BUZ-005 y cupón 'toString' agrega una advertencia","computeTotals con BUZ-005 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con CAM-001 y NOEXISTE devuelve subtotal 59000, descuento 0, total 59000 y advertencias"]},{"criterion":"computeTotals con couponCode undefined devuelve discount 0 y warnings vacío para un carrito sin problemas de stock.","cases":["computeTotals con couponCode undefined devuelve descuento 0 y sin advertencias"]},{"criterion":"Cupones válidos sin cambios: applyCoupon(100000,'FUNNEL20') = 20000. applyCoupon(100000,' bienvenida10 ') = 10000. computeTotals([{sku:'LIB-006',quantity:1}],'MITAD50') da discount 44500, total 44500 y ninguna advertencia de cupón.","cases":["applyCoupon(100000, FUNNEL20) devuelve 20000","applyCoupon acepta código con espacios y minúsculas","computeTotals con MITAD50 sobre LIB-006 da descuento 44500 y sin advertencias"]},{"criterion":"Tope del 50 % (rule:max-discount-50): para cualquier código, conocido o no, y cualquier subtotal, applyCoupon(subtotal, code) <= Math.round(subtotal * 0.5) y computeTotals nunca lanza.","cases":["applyCoupon nunca supera la mitad del subtotal para ningún código","computeTotals nunca lanza y mantiene descuento acotado y total no negativo"]},{"criterion":"findCoupon('funnel20') devuelve el cupón de FUNNEL20 y findCoupon('toString'), findCoupon('NOEXISTE'), findCoupon('') y findCoupon(undefined) devuelven undefined.","cases":["findCoupon(funnel20) devuelve el cupón FUNNEL20","findCoupon devuelve undefined para toString, NOEXISTE, vacío y undefined","findCoupon devuelve undefined para claves del prototipo y valores no string","normalizeCouponCode recorta y pasa a mayúsculas los strings","normalizeCouponCode devuelve cadena vacía para valores no string"]},{"criterion":"POST /api/checkout con items [{sku:'CAM-001',quantity:1}], couponCode 'NOEXISTE' y currency 'COP' responde 200 (nunca 500) con discount 0 y warnings no vacío.","cases":["responde 200 con descuento 0 y advertencias para el cupón NOEXISTE"]}],"cases":["applyCoupon(100000, 'NOEXISTE') devuelve 0 y no lanza","applyCoupon(100000, 'FOO') devuelve 0 y no lanza","applyCoupon(100000, 'constructor') devuelve 0 y no lanza","applyCoupon(100000, '__proto__') devuelve 0 y no lanza","applyCoupon(100000, 'toString') devuelve 0 y no lanza","applyCoupon(100000, 'hasOwnProperty') devuelve 0 y no lanza","applyCoupon(100000, '') devuelve 0 y no lanza","applyCoupon(100000, '   ') devuelve 0 y no lanza","applyCoupon no lanza con valores que no son string","computeTotals con CAM-001 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón '   ' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '' ignora el cupón sin lanzar","computeTotals con LIB-006 y cupón '   ' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'NOEXISTE' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'FOO' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'constructor' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '__proto__' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'toString' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón 'hasOwnProperty' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '' ignora el cupón sin lanzar","computeTotals con BUZ-005 y cupón '   ' ignora el cupón sin lanzar","computeTotals con CAM-001 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con CAM-001 y cupón 'FOO' agrega una advertencia","computeTotals con CAM-001 y cupón 'constructor' agrega una advertencia","computeTotals con CAM-001 y cupón '__proto__' agrega una advertencia","computeTotals con CAM-001 y cupón 'toString' agrega una advertencia","computeTotals con CAM-001 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con LIB-006 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con LIB-006 y cupón 'FOO' agrega una advertencia","computeTotals con LIB-006 y cupón 'constructor' agrega una advertencia","computeTotals con LIB-006 y cupón '__proto__' agrega una advertencia","computeTotals con LIB-006 y cupón 'toString' agrega una advertencia","computeTotals con LIB-006 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con BUZ-005 y cupón 'NOEXISTE' agrega una advertencia","computeTotals con BUZ-005 y cupón 'FOO' agrega una advertencia","computeTotals con BUZ-005 y cupón 'constructor' agrega una advertencia","computeTotals con BUZ-005 y cupón '__proto__' agrega una advertencia","computeTotals con BUZ-005 y cupón 'toString' agrega una advertencia","computeTotals con BUZ-005 y cupón 'hasOwnProperty' agrega una advertencia","computeTotals con CAM-001 y NOEXISTE devuelve subtotal 59000, descuento 0, total 59000 y advertencias","computeTotals con couponCode undefined devuelve descuento 0 y sin advertencias","applyCoupon(100000, FUNNEL20) devuelve 20000","applyCoupon acepta código con espacios y minúsculas","computeTotals con MITAD50 sobre LIB-006 da descuento 44500 y sin advertencias","applyCoupon nunca supera la mitad del subtotal para ningún código","computeTotals nunca lanza y mantiene descuento acotado y total no negativo","findCoupon(funnel20) devuelve el cupón FUNNEL20","findCoupon devuelve undefined para toString, NOEXISTE, vacío y undefined","findCoupon devuelve undefined para claves del prototipo y valores no string","normalizeCouponCode recorta y pasa a mayúsculas los strings","normalizeCouponCode devuelve cadena vacía para valores no string","responde 200 con descuento 0 y advertencias para el cupón NOEXISTE"],"incidentId":"inc_e637268669fd493e","planVersion":2}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, expect, it } from 'vitest';
import { COUPONS, applyCoupon, computeTotals, findCoupon, normalizeCouponCode } from '../../src/pricing';
import * as checkout from '../../api/checkout';

const UNKNOWN_CODES = ['NOEXISTE', 'FOO', 'constructor', '__proto__', 'toString', 'hasOwnProperty', '', '   '];
const NON_BLANK_UNKNOWN = UNKNOWN_CODES.filter((c) => c.trim() !== '');
const SKUS: Array<[string, number]> = [
  ['CAM-001', 59000],
  ['LIB-006', 89000],
  ['BUZ-005', 139000],
];

describe('applyCoupon con cupones desconocidos', () => {
  for (const code of UNKNOWN_CODES) {
    it(`applyCoupon(100000, '${code}') devuelve 0 y no lanza`, () => {
      expect(() => applyCoupon(100000, code)).not.toThrow();
      expect(applyCoupon(100000, code)).toBe(0);
    });
  }

  it('applyCoupon no lanza con valores que no son string', () => {
    for (const v of [undefined, null, 123, {}, [], true]) {
      expect(() => applyCoupon(100000, v)).not.toThrow();
      expect(applyCoupon(100000, v)).toBe(0);
    }
  });
});

describe('computeTotals con cupones desconocidos', () => {
  for (const [sku, price] of SKUS) {
    for (const code of UNKNOWN_CODES) {
      it(`computeTotals con ${sku} y cupón '${code}' ignora el cupón sin lanzar`, () => {
        expect(() => computeTotals([{ sku, quantity: 1 }], code)).not.toThrow();
        const totals = computeTotals([{ sku, quantity: 1 }], code);
        expect(totals.subtotal).toBe(price);
        expect(totals.discount).toBe(0);
        expect(totals.total).toBe(price);
      });
    }
  }

  for (const [sku] of SKUS) {
    for (const code of NON_BLANK_UNKNOWN) {
      it(`computeTotals con ${sku} y cupón '${code}' agrega una advertencia`, () => {
        const totals = computeTotals([{ sku, quantity: 1 }], code);
        expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
      });
    }
  }

  it('computeTotals con CAM-001 y NOEXISTE devuelve subtotal 59000, descuento 0, total 59000 y advertencias', () => {
    const totals = computeTotals([{ sku: 'CAM-001', quantity: 1 }], 'NOEXISTE');
    expect(totals.subtotal).toBe(59000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(59000);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
  });
});

describe('computeTotals sin cupón', () => {
  it('computeTotals con couponCode undefined devuelve descuento 0 y sin advertencias', () => {
    const totals = computeTotals([{ sku: 'CAM-001', quantity: 1 }], undefined);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(totals.subtotal);
    expect(totals.warnings).toEqual([]);
  });
});

describe('cupones válidos sin cambios', () => {
  it('applyCoupon(100000, FUNNEL20) devuelve 20000', () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
  });

  it('applyCoupon acepta código con espacios y minúsculas', () => {
    expect(applyCoupon(100000, ' bienvenida10 ')).toBe(10000);
  });

  it('computeTotals con MITAD50 sobre LIB-006 da descuento 44500 y sin advertencias', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');
    expect(totals.discount).toBe(44500);
    expect(totals.total).toBe(44500);
    expect(totals.warnings).toEqual([]);
  });
});

describe('tope del 50 % del descuento', () => {
  const subtotals = [0, 1, 999, 12345, 59000, 100000, 1390001];
  const codes = [...Object.keys(COUPONS), ...UNKNOWN_CODES];

  it('applyCoupon nunca supera la mitad del subtotal para ningún código', () => {
    for (const code of codes) {
      for (const subtotal of subtotals) {
        const d = applyCoupon(subtotal, code);
        expect(d).toBeGreaterThanOrEqual(0);
        expect(d).toBeLessThanOrEqual(Math.round(subtotal * 0.5));
      }
    }
  });

  it('computeTotals nunca lanza y mantiene descuento acotado y total no negativo', () => {
    for (const code of codes) {
      for (const [sku] of SKUS) {
        expect(() => computeTotals([{ sku, quantity: 2 }], code)).not.toThrow();
        const t = computeTotals([{ sku, quantity: 2 }], code);
        expect(t.discount).toBeLessThanOrEqual(Math.round(t.subtotal * 0.5));
        expect(t.total).toBeGreaterThanOrEqual(0);
        expect(t.total).toBe(t.subtotal - t.discount);
      }
    }
  });
});

describe('findCoupon y normalizeCouponCode', () => {
  it('findCoupon(funnel20) devuelve el cupón FUNNEL20', () => {
    expect(findCoupon('funnel20')).toEqual(COUPONS.FUNNEL20);
  });

  it('findCoupon devuelve undefined para toString, NOEXISTE, vacío y undefined', () => {
    expect(findCoupon('toString')).toBeUndefined();
    expect(findCoupon('NOEXISTE')).toBeUndefined();
    expect(findCoupon('')).toBeUndefined();
    expect(findCoupon(undefined)).toBeUndefined();
  });

  it('findCoupon devuelve undefined para claves del prototipo y valores no string', () => {
    for (const v of ['constructor', '__proto__', 'hasOwnProperty', 'valueOf', '   ', null, 123, {}]) {
      expect(() => findCoupon(v)).not.toThrow();
      expect(findCoupon(v)).toBeUndefined();
    }
  });

  it('normalizeCouponCode recorta y pasa a mayúsculas los strings', () => {
    expect(normalizeCouponCode('  funnel20 ')).toBe('FUNNEL20');
  });

  it('normalizeCouponCode devuelve cadena vacía para valores no string', () => {
    expect(normalizeCouponCode(undefined)).toBe('');
    expect(normalizeCouponCode(null)).toBe('');
    expect(normalizeCouponCode(123)).toBe('');
  });
});

describe('POST /api/checkout', () => {
  it('responde 200 con descuento 0 y advertencias para el cupón NOEXISTE', async () => {
    const mod = checkout as unknown as Record<string, unknown>;
    const fn = (mod.handler ?? mod.POST ?? mod.default) as (req: Request) => Promise<Response>;
    const req = new Request('http://localhost/api/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        items: [{ sku: 'CAM-001', quantity: 1 }],
        couponCode: 'NOEXISTE',
        currency: 'COP',
      }),
    });
    const res = await fn(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { discount: number; warnings: string[] };
    expect(body.discount).toBe(0);
    expect(Array.isArray(body.warnings)).toBe(true);
    expect(body.warnings.length).toBeGreaterThanOrEqual(1);
  });
});
