/**
 * Cart pricing: quantities, coupons and totals. All amounts are in COP (base currency).
 */
import { getProduct } from './catalog';
import { HttpError } from './http';

export interface CartItemInput {
  sku: string;
  /** Units requested. The storefront sends what the customer typed, so it may arrive as a string. */
  quantity: number | string;
}

export interface Coupon {
  percent: number;
  description: string;
}

export interface CartLine {
  sku: string;
  name: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Totals {
  lines: CartLine[];
  subtotal: number;
  discount: number;
  total: number;
  warnings: string[];
}

export const MAX_DISCOUNT_PERCENT = 50;
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 99;

export const COUPONS: Record<string, Coupon> = {
  BIENVENIDA10: { percent: 10, description: '10 % de descuento en tu primera compra' },
  FUNNEL20: { percent: 20, description: '20 % para clientes de FunnelChat' },
  MITAD50: { percent: 50, description: '50 % en la semana del aniversario' },
};

/**
 * Validates and normalizes a quantity. Returns an integer between 1 and 99,
 * or throws HttpError(400) for any invalid input.
 */
export function parseQuantity(value: unknown): number {
  const invalid = () =>
    new HttpError(400, `La cantidad debe ser un número entero entre ${MIN_QUANTITY} y ${MAX_QUANTITY}.`);

  let quantity: number;
  if (typeof value === 'number') {
    if (!Number.isInteger(value)) throw invalid();
    quantity = value;
  } else if (typeof value === 'string') {
    const text = value.trim();
    if (!/^\d+$/.test(text)) throw invalid();
    quantity = Number(text);
  } else {
    throw invalid();
  }

  if (!Number.isInteger(quantity) || quantity < MIN_QUANTITY || quantity > MAX_QUANTITY) {
    throw invalid();
  }
  return quantity;
}

/** Looks up a coupon by code (case/space-insensitive). Only own properties count. */
export function findCoupon(code: string): Coupon | undefined {
  if (typeof code !== 'string') return undefined;
  const key = code.trim().toUpperCase();
  if (!Object.prototype.hasOwnProperty.call(COUPONS, key)) return undefined;
  return COUPONS[key];
}

/** Returns the discount (in COP) that the coupon grants over the given subtotal. Unknown coupons grant 0. */
export function applyCoupon(subtotal: number, code: string): number {
  const coupon = findCoupon(code);
  if (!coupon) return 0;
  const percent = Math.min(coupon.percent, MAX_DISCOUNT_PERCENT);
  return Math.round((subtotal * percent) / 100);
}

export function computeTotals(items: CartItemInput[], couponCode?: string): Totals {
  if (!Array.isArray(items)) {
    throw new HttpError(400, 'El carrito debe ser una lista de productos.');
  }
  const warnings: string[] = [];

  const lines = items.map((item): CartLine => {
    if (!item || typeof item !== 'object') {
      throw new HttpError(400, 'Cada producto del carrito debe ser un objeto con "sku" y "quantity".');
    }
    const quantity = parseQuantity(item.quantity);
    const product = getProduct(item.sku);
    if (quantity > product.stock) {
      warnings.push(`Solo quedan ${product.stock} unidades de ${product.name}; el envío puede tardar más.`);
    }
    return {
      sku: product.sku,
      name: product.name,
      unitPrice: product.price,
      quantity,
      lineTotal: product.price * quantity,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  let discount = 0;
  if (couponCode) {
    if (findCoupon(couponCode)) {
      discount = applyCoupon(subtotal, couponCode);
    } else {
      warnings.push(`El cupón "${String(couponCode).trim()}" no existe y fue ignorado.`);
    }
  }
  const total = subtotal - discount;

  // Safety net for internal defects only; client input is validated above.
  if (!Number.isFinite(total) || total < 0) {
    throw new RangeError(`Invalid total: ${total}`);
  }

  return { lines, subtotal, discount, total, warnings };
}
