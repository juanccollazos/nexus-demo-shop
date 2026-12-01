// nexus-meta: {"criteriaHash":"959070db2b16999d","mapping":[{"criterion":"1. computeTotals([{sku:'TAZ-002', quantity:'2,5'}]) lanza un HttpError con status 400 (no RangeError ni NaN).","cases":["computeTotals con quantity \"2,5\" lanza HttpError 400 y no RangeError"]},{"criterion":"2. computeTotals con quantity 2.5, '2.5', 0, '0', -1, '-3', 100, '100', NaN, Infinity, '', '  ', 'abc', '1e2', null o undefined lanza HttpError con status 400.","cases":["computeTotals lanza HttpError 400 para toda cantidad inválida de la lista","computeTotals rechaza la cantidad inválida aunque no sea la primera línea del carrito"]},{"criterion":"3. computeTotals con quantity 1, 99, '2' y ' 3 ' devuelve totales finitos. Ejemplo: [{sku:'TAZ-002', quantity:'2'}] da subtotal 64000 y total 64000.","cases":["computeTotals con cantidades válidas 1, 99, \"2\" y \" 3 \" devuelve totales finitos","computeTotals con quantity \"2\" de TAZ-002 da subtotal 64000 y total 64000"]},{"criterion":"4. parseQuantity('2,5'), parseQuantity(2.5) y parseQuantity(0) lanzan HttpError con status 400. parseQuantity('7') devuelve 7 y parseQuantity(99) devuelve 99.","cases":["parseQuantity rechaza \"2,5\", 2.5 y 0 con HttpError 400","parseQuantity rechaza el resto de entradas inválidas con HttpError 400","parseQuantity acepta \"7\", 99, 1 y \" 3 \" devolviendo enteros"]},{"criterion":"5. computeTotals con cupón desconocido (p. ej. 'NOPE' o 'constructor') sigue devolviendo descuento 0 y una advertencia en warnings[]. El descuento nunca supera el 50 % del subtotal.","cases":["computeTotals con cupones desconocidos NOPE y constructor da descuento 0 y advertencia","computeTotals con MITAD50 descuenta como máximo el 50 % del subtotal"]},{"criterion":"6. POST /api/checkout con items:[{sku:'TAZ-002', quantity:'2,5'}] y currency 'COP' responde 400, no 500. Con currency 'EUR' responde 400. Con quantity '2' responde 200.","cases":["POST /api/checkout con quantity \"2,5\" responde 400 y no 500","POST /api/checkout responde 400 para otras cantidades inválidas","POST /api/checkout con currency EUR responde 400","POST /api/checkout con otras monedas no soportadas responde 400","POST /api/checkout con quantity \"2\" responde 200 con totales"]},{"criterion":"7. Los tests existentes en tests/pricing.test.ts, tests/checkout.test.ts y tests/currency.test.ts siguen pasando, y npm run typecheck pasa sin errores.","cases":["POST /api/checkout válido en COP y USD sigue respondiendo 200 sin romper el flujo existente"]}],"cases":["computeTotals con quantity \"2,5\" lanza HttpError 400 y no RangeError","computeTotals lanza HttpError 400 para toda cantidad inválida de la lista","computeTotals rechaza la cantidad inválida aunque no sea la primera línea del carrito","computeTotals con cantidades válidas 1, 99, \"2\" y \" 3 \" devuelve totales finitos","computeTotals con quantity \"2\" de TAZ-002 da subtotal 64000 y total 64000","parseQuantity rechaza \"2,5\", 2.5 y 0 con HttpError 400","parseQuantity rechaza el resto de entradas inválidas con HttpError 400","parseQuantity acepta \"7\", 99, 1 y \" 3 \" devolviendo enteros","computeTotals con cupones desconocidos NOPE y constructor da descuento 0 y advertencia","computeTotals con MITAD50 descuenta como máximo el 50 % del subtotal","POST /api/checkout con quantity \"2,5\" responde 400 y no 500","POST /api/checkout responde 400 para otras cantidades inválidas","POST /api/checkout con currency EUR responde 400","POST /api/checkout con otras monedas no soportadas responde 400","POST /api/checkout con quantity \"2\" responde 200 con totales","POST /api/checkout válido en COP y USD sigue respondiendo 200 sin romper el flujo existente"],"incidentId":"inc_25cd9d2a8aa9f0b8","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { POST } from '../../api/checkout';
import { HttpError } from '../../src/http';
import { computeTotals, parseQuantity } from '../../src/pricing';

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

function expectHttp400(fn: () => unknown): void {
  const error = catchError(fn);
  expect(error).toBeInstanceOf(HttpError);
  expect((error as HttpError).status).toBe(400);
}

function checkoutRequest(body: unknown): Request {
  return new Request('http://localhost/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const invalidQuantities: unknown[] = [
  '2,5',
  2.5,
  '2.5',
  0,
  '0',
  -1,
  '-3',
  100,
  '100',
  NaN,
  Infinity,
  -Infinity,
  '',
  '  ',
  'abc',
  '1e2',
  null,
  undefined,
  true,
  {},
  '1,0',
  '0.5',
  '+2',
  150,
];

describe('inc_25cd9d2a8aa9f0b8 · cantidades inválidas en pricing y checkout', () => {
  it('computeTotals con quantity "2,5" lanza HttpError 400 y no RangeError', () => {
    const error = catchError(() => computeTotals([{ sku: 'TAZ-002', quantity: '2,5' }]));
    expect(error).toBeInstanceOf(HttpError);
    expect(error).not.toBeInstanceOf(RangeError);
    expect((error as HttpError).status).toBe(400);
  });

  it('computeTotals lanza HttpError 400 para toda cantidad inválida de la lista', () => {
    for (const quantity of invalidQuantities) {
      expectHttp400(() => computeTotals([{ sku: 'TAZ-002', quantity: quantity as never }]));
    }
  });

  it('computeTotals rechaza la cantidad inválida aunque no sea la primera línea del carrito', () => {
    expectHttp400(() =>
      computeTotals([
        { sku: 'TAZ-002', quantity: 1 },
        { sku: 'TAZ-002', quantity: '2,5' },
      ]),
    );
  });

  it('computeTotals con cantidades válidas 1, 99, "2" y " 3 " devuelve totales finitos', () => {
    for (const quantity of [1, 99, '2', ' 3 ']) {
      const totals = computeTotals([{ sku: 'TAZ-002', quantity }]);
      expect(Number.isFinite(totals.subtotal)).toBe(true);
      expect(Number.isFinite(totals.total)).toBe(true);
      expect(totals.total).toBeGreaterThan(0);
    }
  });

  it('computeTotals con quantity "2" de TAZ-002 da subtotal 64000 y total 64000', () => {
    const totals = computeTotals([{ sku: 'TAZ-002', quantity: '2' }]);
    expect(totals.subtotal).toBe(64000);
    expect(totals.total).toBe(64000);
  });

  it('parseQuantity rechaza "2,5", 2.5 y 0 con HttpError 400', () => {
    expectHttp400(() => parseQuantity('2,5'));
    expectHttp400(() => parseQuantity(2.5));
    expectHttp400(() => parseQuantity(0));
  });

  it('parseQuantity rechaza el resto de entradas inválidas con HttpError 400', () => {
    for (const value of invalidQuantities) {
      expectHttp400(() => parseQuantity(value));
    }
  });

  it('parseQuantity acepta "7", 99, 1 y " 3 " devolviendo enteros', () => {
    expect(parseQuantity('7')).toBe(7);
    expect(parseQuantity(99)).toBe(99);
    expect(parseQuantity(1)).toBe(1);
    expect(parseQuantity(' 3 ')).toBe(3);
  });

  it('computeTotals con cupones desconocidos NOPE y constructor da descuento 0 y advertencia', () => {
    for (const code of ['NOPE', 'constructor']) {
      const totals = computeTotals([{ sku: 'TAZ-002', quantity: 2 }], code);
      expect(totals.discount).toBe(0);
      expect(totals.total).toBe(totals.subtotal);
      expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('computeTotals con MITAD50 descuenta como máximo el 50 % del subtotal', () => {
    const totals = computeTotals([{ sku: 'TAZ-002', quantity: 2 }], 'MITAD50');
    expect(totals.discount).toBeLessThanOrEqual(totals.subtotal / 2);
    expect(totals.discount).toBe(32000);
    expect(totals.total).toBe(32000);
  });

  it('POST /api/checkout con quantity "2,5" responde 400 y no 500', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: '2,5' }], currency: 'COP' }),
    );
    expect(response.status).toBe(400);
  });

  it('POST /api/checkout responde 400 para otras cantidades inválidas', async () => {
    for (const quantity of [2.5, 0, -1, 100, '', 'abc', '1e2', null]) {
      const response = await POST(
        checkoutRequest({ items: [{ sku: 'TAZ-002', quantity }], currency: 'COP' }),
      );
      expect(response.status).toBe(400);
    }
  });

  it('POST /api/checkout con currency EUR responde 400', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: 2 }], currency: 'EUR' }),
    );
    expect(response.status).toBe(400);
  });

  it('POST /api/checkout con otras monedas no soportadas responde 400', async () => {
    for (const currency of ['MXN', 'constructor', 'toString']) {
      const response = await POST(
        checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: 2 }], currency }),
      );
      expect(response.status).toBe(400);
    }
  });

  it('POST /api/checkout con quantity "2" responde 200 con totales', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: '2' }], currency: 'COP' }),
    );
    expect(response.status).toBe(200);
    const body = (await response.json()) as { subtotal: number; total: number };
    expect(body.subtotal).toBe(64000);
    expect(body.total).toBe(64000);
  });

  it('POST /api/checkout válido en COP y USD sigue respondiendo 200 sin romper el flujo existente', async () => {
    const cop = await POST(checkoutRequest({ items: [{ sku: 'CAM-001', quantity: 2 }] }));
    expect(cop.status).toBe(200);
    expect(((await cop.json()) as { total: number }).total).toBe(118000);

    const usd = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: 5 }], couponCode: 'FUNNEL20', currency: 'USD' }),
    );
    expect(usd.status).toBe(200);
    expect(((await usd.json()) as { total: number }).total).toBe(32);
  });
});
