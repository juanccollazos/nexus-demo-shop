// nexus-meta: {"criteriaHash":"0f59a35db91c5c3c","mapping":[{"criterion":"1. parseQuantity(3) devuelve 3, parseQuantity('2') devuelve 2, parseQuantity(' 7 ') devuelve 7; 1 y 99 son válidos.","cases":["parseQuantity(3) devuelve 3","parseQuantity('2') devuelve 2","parseQuantity(' 7 ') devuelve 7","parseQuantity acepta los límites 1 y 99"]},{"criterion":"2. parseQuantity('2,5') lanza un HttpError con status 400; no devuelve NaN ni lanza RangeError.","cases":["parseQuantity('2,5') lanza HttpError 400 y no RangeError","parseQuantity rechaza otras variantes de texto con coma o notación no entera"]},{"criterion":"3. parseQuantity lanza HttpError con status 400 para: '2.5', 2.5, 'abc', '', '   ', '-1', -1, 0, '0', 100, '100', NaN, Infinity, null, undefined, true, {} y [].","cases":["parseQuantity('2.5') lanza HttpError con status 400","parseQuantity(2.5) lanza HttpError con status 400","parseQuantity('abc') lanza HttpError con status 400","parseQuantity('') lanza HttpError con status 400","parseQuantity('   ') lanza HttpError con status 400","parseQuantity('-1') lanza HttpError con status 400","parseQuantity(-1) lanza HttpError con status 400","parseQuantity(0) lanza HttpError con status 400","parseQuantity('0') lanza HttpError con status 400","parseQuantity(100) lanza HttpError con status 400","parseQuantity('100') lanza HttpError con status 400","parseQuantity(NaN) lanza HttpError con status 400","parseQuantity(Infinity) lanza HttpError con status 400","parseQuantity(null) lanza HttpError con status 400","parseQuantity(undefined) lanza HttpError con status 400","parseQuantity(true) lanza HttpError con status 400","parseQuantity({}) lanza HttpError con status 400","parseQuantity([]) lanza HttpError con status 400","parseQuantity rechaza más valores fuera de rango o no enteros"]},{"criterion":"4. computeTotals([{sku:'TAZ-002', quantity:'2,5'}]) lanza HttpError con status 400 y nunca RangeError 'Invalid total'.","cases":["computeTotals con quantity '2,5' lanza HttpError 400 y nunca RangeError","computeTotals rechaza otras cantidades inválidas con HttpError 400","computeTotals rechaza el carrito si un solo ítem tiene cantidad inválida"]},{"criterion":"5. computeTotals([{sku:'TAZ-002', quantity:2}]) devuelve subtotal 64000, discount 0 y total 64000; computeTotals con STK-003 y quantity '3' sigue funcionando.","cases":["computeTotals con TAZ-002 y quantity 2 devuelve subtotal 64000, discount 0 y total 64000","computeTotals con STK-003 y quantity '3' sigue funcionando"]},{"criterion":"6. POST /api/checkout con body {items:[{sku:'TAZ-002', quantity:'2,5'}], currency:'COP'} responde 400 con un campo error de texto (no 500).","cases":["POST /api/checkout con quantity '2,5' responde 400 con error de texto"]},{"criterion":"7. POST /api/checkout con quantity 0, -3, 100, 'abc', 1.5 o ausente responde 400; con quantity 2 responde 200.","cases":["POST /api/checkout con quantity 0 responde 400","POST /api/checkout con quantity -3 responde 400","POST /api/checkout con quantity 100 responde 400","POST /api/checkout con quantity 'abc' responde 400","POST /api/checkout con quantity 1.5 responde 400","POST /api/checkout con quantity ausente responde 400","POST /api/checkout con quantity null o vacía responde 400","POST /api/checkout con quantity 2 responde 200"]},{"criterion":"8. Sin regresión de cupones: computeTotals con un cupón desconocido y cantidad válida devuelve una advertencia en warnings, discount 0 y total = subtotal; applyCoupon(100000,'FUNNEL20') sigue siendo 20000.","cases":["computeTotals con cupón desconocido devuelve advertencia, discount 0 y total igual al subtotal","applyCoupon(100000, 'FUNNEL20') sigue devolviendo 20000"]}],"cases":["parseQuantity(3) devuelve 3","parseQuantity('2') devuelve 2","parseQuantity(' 7 ') devuelve 7","parseQuantity acepta los límites 1 y 99","parseQuantity('2,5') lanza HttpError 400 y no RangeError","parseQuantity rechaza otras variantes de texto con coma o notación no entera","parseQuantity('2.5') lanza HttpError con status 400","parseQuantity(2.5) lanza HttpError con status 400","parseQuantity('abc') lanza HttpError con status 400","parseQuantity('') lanza HttpError con status 400","parseQuantity('   ') lanza HttpError con status 400","parseQuantity('-1') lanza HttpError con status 400","parseQuantity(-1) lanza HttpError con status 400","parseQuantity(0) lanza HttpError con status 400","parseQuantity('0') lanza HttpError con status 400","parseQuantity(100) lanza HttpError con status 400","parseQuantity('100') lanza HttpError con status 400","parseQuantity(NaN) lanza HttpError con status 400","parseQuantity(Infinity) lanza HttpError con status 400","parseQuantity(null) lanza HttpError con status 400","parseQuantity(undefined) lanza HttpError con status 400","parseQuantity(true) lanza HttpError con status 400","parseQuantity({}) lanza HttpError con status 400","parseQuantity([]) lanza HttpError con status 400","parseQuantity rechaza más valores fuera de rango o no enteros","computeTotals con quantity '2,5' lanza HttpError 400 y nunca RangeError","computeTotals rechaza otras cantidades inválidas con HttpError 400","computeTotals rechaza el carrito si un solo ítem tiene cantidad inválida","computeTotals con TAZ-002 y quantity 2 devuelve subtotal 64000, discount 0 y total 64000","computeTotals con STK-003 y quantity '3' sigue funcionando","POST /api/checkout con quantity '2,5' responde 400 con error de texto","POST /api/checkout con quantity 0 responde 400","POST /api/checkout con quantity -3 responde 400","POST /api/checkout con quantity 100 responde 400","POST /api/checkout con quantity 'abc' responde 400","POST /api/checkout con quantity 1.5 responde 400","POST /api/checkout con quantity ausente responde 400","POST /api/checkout con quantity null o vacía responde 400","POST /api/checkout con quantity 2 responde 200","computeTotals con cupón desconocido devuelve advertencia, discount 0 y total igual al subtotal","applyCoupon(100000, 'FUNNEL20') sigue devolviendo 20000"],"incidentId":"inc_79fa218fb81a9ac1","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { POST } from '../../api/checkout';
import { HttpError } from '../../src/http';
import { applyCoupon, computeTotals, parseQuantity } from '../../src/pricing';

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

function expectHttp400(fn: () => unknown): void {
  expect(fn).toThrow();
  const error = catchError(fn) as { status?: number };
  expect(error).toBeInstanceOf(HttpError);
  expect(error).not.toBeInstanceOf(RangeError);
  expect(error.status).toBe(400);
}

function checkoutRequest(body: unknown): Request {
  return new Request('http://localhost/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('parseQuantity: valores válidos', () => {
  it('parseQuantity(3) devuelve 3', () => {
    expect(parseQuantity(3)).toBe(3);
  });
  it("parseQuantity('2') devuelve 2", () => {
    expect(parseQuantity('2')).toBe(2);
  });
  it("parseQuantity(' 7 ') devuelve 7", () => {
    expect(parseQuantity(' 7 ')).toBe(7);
  });
  it('parseQuantity acepta los límites 1 y 99', () => {
    expect(parseQuantity(1)).toBe(1);
    expect(parseQuantity(99)).toBe(99);
    expect(parseQuantity('1')).toBe(1);
    expect(parseQuantity('99')).toBe(99);
  });
});

describe('parseQuantity: texto con coma', () => {
  it("parseQuantity('2,5') lanza HttpError 400 y no RangeError", () => {
    expectHttp400(() => parseQuantity('2,5'));
  });
  it('parseQuantity rechaza otras variantes de texto con coma o notación no entera', () => {
    for (const value of ['1,5', ' 2,5 ', '10,0', '1e2', '+3', 'Infinity', 'NaN']) {
      expectHttp400(() => parseQuantity(value));
    }
  });
});

describe('parseQuantity: entradas inválidas', () => {
  const invalid: Array<[string, unknown]> = [
    ["'2.5'", '2.5'],
    ['2.5', 2.5],
    ["'abc'", 'abc'],
    ["''", ''],
    ["'   '", '   '],
    ["'-1'", '-1'],
    ['-1', -1],
    ['0', 0],
    ["'0'", '0'],
    ['100', 100],
    ["'100'", '100'],
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['null', null],
    ['undefined', undefined],
    ['true', true],
    ['{}', {}],
    ['[]', []],
  ];
  for (const [label, value] of invalid) {
    it(`parseQuantity(${label}) lanza HttpError con status 400`, () => {
      expectHttp400(() => parseQuantity(value));
    });
  }
  it('parseQuantity rechaza más valores fuera de rango o no enteros', () => {
    for (const value of [-Infinity, 99.5, 0.5, 1000, -100, '1000', false, [3], { quantity: 2 }]) {
      expectHttp400(() => parseQuantity(value));
    }
  });
});

describe('computeTotals', () => {
  it("computeTotals con quantity '2,5' lanza HttpError 400 y nunca RangeError", () => {
    expectHttp400(() => computeTotals([{ sku: 'TAZ-002', quantity: '2,5' }]));
  });
  it('computeTotals rechaza otras cantidades inválidas con HttpError 400', () => {
    for (const quantity of ['abc', '', 0, -2, 100, 1.5, '1.5']) {
      expectHttp400(() => computeTotals([{ sku: 'TAZ-002', quantity }]));
    }
  });
  it('computeTotals rechaza el carrito si un solo ítem tiene cantidad inválida', () => {
    expectHttp400(() =>
      computeTotals([
        { sku: 'TAZ-002', quantity: 1 },
        { sku: 'CAM-001', quantity: 'x' },
      ]),
    );
  });
  it('computeTotals con TAZ-002 y quantity 2 devuelve subtotal 64000, discount 0 y total 64000', () => {
    const totals = computeTotals([{ sku: 'TAZ-002', quantity: 2 }]);
    expect(totals.subtotal).toBe(64000);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(64000);
  });
  it("computeTotals con STK-003 y quantity '3' sigue funcionando", () => {
    const totals = computeTotals([{ sku: 'STK-003', quantity: '3' }]);
    expect(totals.lines[0].quantity).toBe(3);
    expect(Number.isFinite(totals.total)).toBe(true);
    expect(totals.total).toBe(totals.subtotal);
  });
});

describe('POST /api/checkout', () => {
  it("POST /api/checkout con quantity '2,5' responde 400 con error de texto", async () => {
    const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: '2,5' }], currency: 'COP' }));
    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: unknown };
    expect(typeof body.error).toBe('string');
  });

  const invalidBodies: Array<[string, unknown]> = [
    ['0', 0],
    ['-3', -3],
    ['100', 100],
    ["'abc'", 'abc'],
    ['1.5', 1.5],
  ];
  for (const [label, quantity] of invalidBodies) {
    it(`POST /api/checkout con quantity ${label} responde 400`, async () => {
      const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002', quantity }], currency: 'COP' }));
      expect(response.status).toBe(400);
    });
  }
  it('POST /api/checkout con quantity ausente responde 400', async () => {
    const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002' }], currency: 'COP' }));
    expect(response.status).toBe(400);
  });
  it('POST /api/checkout con quantity null o vacía responde 400', async () => {
    for (const quantity of [null, '', '  ']) {
      const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002', quantity }] }));
      expect(response.status).toBe(400);
    }
  });
  it('POST /api/checkout con quantity 2 responde 200', async () => {
    const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: 2 }], currency: 'COP' }));
    expect(response.status).toBe(200);
    const body = (await response.json()) as { total: number };
    expect(body.total).toBe(64000);
  });
});

describe('Regresión de cupones', () => {
  it('computeTotals con cupón desconocido devuelve advertencia, discount 0 y total igual al subtotal', () => {
    const totals = computeTotals([{ sku: 'CAM-001', quantity: 1 }], 'NOPE');
    expect(totals.warnings.length).toBe(1);
    expect(totals.discount).toBe(0);
    expect(totals.total).toBe(totals.subtotal);
  });
  it("applyCoupon(100000, 'FUNNEL20') sigue devolviendo 20000", () => {
    expect(applyCoupon(100000, 'FUNNEL20')).toBe(20000);
  });
});
