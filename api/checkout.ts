import { BASE_CURRENCY, CURRENCIES, convertFromCop, formatMoney } from '../src/currency';
import { HttpError, json, readJsonBody } from '../src/http';
import { withMonitoring } from '../src/monitor';
import { computeTotals, type CartItemInput } from '../src/pricing';

interface CheckoutRequest {
  items: CartItemInput[];
  couponCode?: string;
  currency: string;
}

function parseCheckoutRequest(body: unknown): CheckoutRequest {
  if (!body || typeof body !== 'object') {
    throw new HttpError(400, 'La petición debe ser un objeto JSON.');
  }
  const { items, couponCode, currency } = body as Record<string, unknown>;

  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpError(400, 'El carrito está vacío.');
  }
  for (const item of items) {
    if (!item || typeof item !== 'object' || typeof (item as { sku?: unknown }).sku !== 'string') {
      throw new HttpError(400, 'Cada producto del carrito debe tener un "sku".');
    }
  }

  const normalizedCurrency =
    typeof currency === 'string' && currency.trim() !== '' ? currency.trim().toUpperCase() : BASE_CURRENCY;
  if (!Object.prototype.hasOwnProperty.call(CURRENCIES, normalizedCurrency)) {
    throw new HttpError(400, `Moneda no soportada: "${normalizedCurrency}". Usa COP o USD.`);
  }

  return {
    items: items as CartItemInput[],
    couponCode: typeof couponCode === 'string' && couponCode.trim() !== '' ? couponCode : undefined,
    currency: normalizedCurrency,
  };
}

/** POST /api/checkout — prices the cart: `{ items: [{ sku, quantity }], couponCode?, currency? }`. */
export const POST = withMonitoring('/api/checkout', async (request) => {
  const order = parseCheckoutRequest(await readJsonBody(request));
  const totals = computeTotals(order.items, order.couponCode);
  const formatted = formatMoney(totals.total, order.currency);

  return json({
    subtotal: convertFromCop(totals.subtotal, order.currency),
    discount: convertFromCop(totals.discount, order.currency),
    total: convertFromCop(totals.total, order.currency),
    currency: order.currency,
    formatted,
    warnings: totals.warnings,
  });
});
