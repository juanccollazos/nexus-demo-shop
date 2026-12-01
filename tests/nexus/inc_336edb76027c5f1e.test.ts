// nexus-meta: {"criteriaHash":"642d124c33f6b0f9","mapping":[{"criterion":"parseQuantity('2,5') lanza un error con status 400 (HttpError) y no devuelve NaN. computeTotals([{sku:'TAZ-002', quantity:'2,5'}]) lanza HttpError 400 y no un RangeError.","cases":["parseQuantity rechaza \"2,5\" con HttpError 400 y computeTotals no lanza RangeError","parseQuantity rechaza otras cadenas con coma, punto o texto"]},{"criterion":"parseQuantity acepta 1, 99, '2', ' 3 ' y devuelve 1, 99, 2 y 3. Rechaza con HttpError 400: 0, 100, -1, 2.5, '2.5', 'abc', '', '  ', NaN, Infinity, null, undefined y {}.","cases":["parseQuantity acepta 1, 99, \"2\" y \" 3 \" devolviendo enteros","parseQuantity rechaza numéricos fuera de rango o no enteros","parseQuantity rechaza cadenas vacías, en blanco o fuera de rango","parseQuantity rechaza null, undefined, objetos, arreglos y booleanos"]},{"criterion":"computeTotals([{sku:'CAM-001', quantity:2},{sku:'STK-003', quantity:'3'}]) sigue dando subtotal 154000, total 154000 y warnings vacío.","cases":["computeTotals mantiene subtotal 154000, total 154000 y warnings vacío para carrito válido"]},{"criterion":"computeTotals con cantidades inválidas en cualquier ítem (por ejemplo [{sku:'CAM-001', quantity:1},{sku:'TAZ-002', quantity:'x'}]) lanza HttpError 400. Nunca lanza RangeError ni devuelve un total NaN.","cases":["computeTotals lanza HttpError 400 con cantidad inválida en cualquier ítem"]},{"criterion":"Un ítem sin sku string o un ítem no objeto en computeTotals lanza HttpError 400 y no un TypeError.","cases":["computeTotals lanza HttpError 400 y no TypeError con ítem sin sku string o no objeto"]},{"criterion":"Un cupón desconocido sigue ignorándose: computeTotals([{sku:'LIB-006', quantity:1}], 'NOEXISTE') devuelve discount 0 y un warning. Con 'MITAD50' el descuento es 44500 y no supera el 50 % del subtotal.","cases":["un cupón desconocido se ignora con descuento 0 y una advertencia","MITAD50 descuenta 44500 sin superar el 50 % del subtotal"]},{"criterion":"POST /api/checkout con quantity '2,5' responde con status 400 y un cuerpo con la propiedad error. Con cantidad válida responde 200.","cases":["POST /api/checkout con quantity \"2,5\" responde 400 con propiedad error","POST /api/checkout responde 400 para otras cantidades inválidas","POST /api/checkout con cantidad válida responde 200"]}],"cases":["parseQuantity rechaza \"2,5\" con HttpError 400 y computeTotals no lanza RangeError","parseQuantity rechaza otras cadenas con coma, punto o texto","parseQuantity acepta 1, 99, \"2\" y \" 3 \" devolviendo enteros","parseQuantity rechaza numéricos fuera de rango o no enteros","parseQuantity rechaza cadenas vacías, en blanco o fuera de rango","parseQuantity rechaza null, undefined, objetos, arreglos y booleanos","computeTotals mantiene subtotal 154000, total 154000 y warnings vacío para carrito válido","computeTotals lanza HttpError 400 con cantidad inválida en cualquier ítem","computeTotals lanza HttpError 400 y no TypeError con ítem sin sku string o no objeto","un cupón desconocido se ignora con descuento 0 y una advertencia","MITAD50 descuenta 44500 sin superar el 50 % del subtotal","POST /api/checkout con quantity \"2,5\" responde 400 con propiedad error","POST /api/checkout responde 400 para otras cantidades inválidas","POST /api/checkout con cantidad válida responde 200"],"incidentId":"inc_336edb76027c5f1e","planVersion":1}
// Generado por NEXUS YELLOW (QA Engineer). Regenerado si cambian los criterios de aceptación.
import { describe, it, expect } from 'vitest';
import { POST } from '../../api/checkout';
import { HttpError } from '../../src/http';
import { computeTotals, parseQuantity, MIN_QUANTITY, MAX_QUANTITY } from '../../src/pricing';

function capture(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

function expectHttp400(fn: () => unknown): void {
  const error = capture(fn);
  expect(error).toBeInstanceOf(HttpError);
  expect(error).not.toBeInstanceOf(RangeError);
  expect((error as HttpError).status).toBe(400);
}

function checkoutRequest(body: unknown): Request {
  return new Request('http://localhost/api/checkout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('inc_336edb76027c5f1e: validación de cantidades en pricing', () => {
  it('parseQuantity rechaza "2,5" con HttpError 400 y computeTotals no lanza RangeError', () => {
    expectHttp400(() => parseQuantity('2,5'));
    expectHttp400(() => computeTotals([{ sku: 'TAZ-002', quantity: '2,5' }]));
  });

  it('parseQuantity rechaza otras cadenas con coma, punto o texto', () => {
    for (const value of ['1,0', '10,5', '0,5', '2.5', '1e1', 'abc', '2 unidades', '+3', '-3']) {
      expectHttp400(() => parseQuantity(value));
    }
  });

  it('parseQuantity acepta 1, 99, "2" y " 3 " devolviendo enteros', () => {
    expect(parseQuantity(1)).toBe(1);
    expect(parseQuantity(99)).toBe(99);
    expect(parseQuantity('2')).toBe(2);
    expect(parseQuantity(' 3 ')).toBe(3);
    expect(parseQuantity('7')).toBe(7);
    expect(MIN_QUANTITY).toBe(1);
    expect(MAX_QUANTITY).toBe(99);
  });

  it('parseQuantity rechaza numéricos fuera de rango o no enteros', () => {
    for (const value of [0, 100, 101, 1000, -1, -3, 2.5, 0.5, 99.5, NaN, Infinity, -Infinity]) {
      expectHttp400(() => parseQuantity(value));
    }
  });

  it('parseQuantity rechaza cadenas vacías, en blanco o fuera de rango', () => {
    for (const value of ['', '  ', '0', '00', '100', '1000']) {
      expectHttp400(() => parseQuantity(value));
    }
  });

  it('parseQuantity rechaza null, undefined, objetos, arreglos y booleanos', () => {
    for (const value of [null, undefined, {}, [], [2], true, false]) {
      expectHttp400(() => parseQuantity(value));
    }
  });

  it('computeTotals mantiene subtotal 154000, total 154000 y warnings vacío para carrito válido', () => {
    const totals = computeTotals([
      { sku: 'CAM-001', quantity: 2 },
      { sku: 'STK-003', quantity: '3' },
    ]);
    expect(totals.subtotal).toBe(154000);
    expect(totals.total).toBe(154000);
    expect(totals.warnings).toEqual([]);
  });

  it('computeTotals lanza HttpError 400 con cantidad inválida en cualquier ítem', () => {
    expectHttp400(() =>
      computeTotals([
        { sku: 'CAM-001', quantity: 1 },
        { sku: 'TAZ-002', quantity: 'x' },
      ]),
    );
    expectHttp400(() =>
      computeTotals([
        { sku: 'TAZ-002', quantity: '2,5' },
        { sku: 'CAM-001', quantity: 1 },
      ]),
    );
    for (const quantity of [NaN, Infinity, 0, -2, 100, 2.5, '']) {
      expectHttp400(() => computeTotals([{ sku: 'CAM-001', quantity }]));
    }
  });

  it('computeTotals lanza HttpError 400 y no TypeError con ítem sin sku string o no objeto', () => {
    const bad: unknown[] = [null, undefined, 5, 'CAM-001', { quantity: 1 }, { sku: 123, quantity: 1 }, { sku: null, quantity: 1 }];
    for (const item of bad) {
      expectHttp400(() => computeTotals([item as never]));
    }
    expectHttp400(() => computeTotals([{ sku: 'CAM-001', quantity: 1 }, null as never]));
  });

  it('un cupón desconocido se ignora con descuento 0 y una advertencia', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'NOEXISTE');
    expect(totals.discount).toBe(0);
    expect(totals.warnings.length).toBeGreaterThanOrEqual(1);
    expect(totals.total).toBe(totals.subtotal);
  });

  it('MITAD50 descuenta 44500 sin superar el 50 % del subtotal', () => {
    const totals = computeTotals([{ sku: 'LIB-006', quantity: 1 }], 'MITAD50');
    expect(totals.discount).toBe(44500);
    expect(totals.discount).toBeLessThanOrEqual(totals.subtotal / 2);
  });

  it('POST /api/checkout con quantity "2,5" responde 400 con propiedad error', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: '2,5' }], currency: 'COP' }),
    );
    expect(response.status).toBe(400);
    const body = (await response.json()) as Record<string, unknown>;
    expect(body).toHaveProperty('error');
  });

  it('POST /api/checkout responde 400 para otras cantidades inválidas', async () => {
    for (const quantity of ['abc', '', 0, 100, -1, 2.5]) {
      const response = await POST(checkoutRequest({ items: [{ sku: 'TAZ-002', quantity }] }));
      expect(response.status).toBe(400);
    }
  });

  it('POST /api/checkout con cantidad válida responde 200', async () => {
    const response = await POST(
      checkoutRequest({ items: [{ sku: 'TAZ-002', quantity: '2' }], currency: 'COP' }),
    );
    expect(response.status).toBe(200);
  });
});
