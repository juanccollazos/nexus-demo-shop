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

/** Single point of quantity normalization. Returns an integer in 1..99 or throws HttpError(400). */
export function parseQuantity(value: unknown): number {
  const invalid = () =>
    new HttpError(400, `La cantidad debe ser un número entero entre ${MIN_QUANTITY} y ${MAX_QUANTITY}.`);

  let quantity: number;
  if (typeof value === 'number') {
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

/** Single point of coupon resolution. Returns undefined for anything that is not a known coupon. */
export function findCoupon(code: unknown): Coupon | undefined {
  if (typeof code !== 'string') return undefined;
  const key = code.trim().toUpperCase();
  if (key === '') return undefined;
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
  const warnings: string[] = [];

  const lines = items.map((item): CartLine => {
    if (!item || typeof item !== 'object' || typeof (item as { sku?: unknown }).sku !== 'string') {
      throw new HttpError(400, 'Cada producto del carrito debe tener un "sku".');
    }
    const product = getProduct(item.sku);
    const quantity = parseQuantity(item.quantity);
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
  if (typeof couponCode === 'string' && couponCode.trim() !== '') {
    if (findCoupon(couponCode)) {
      discount = applyCoupon(subtotal, couponCode);
    } else {
      warnings.push(`El cupón ${couponCode.trim()} no es válido y fue ignorado.`);
    }
  }
  const total = subtotal - discount;

  // Safety net for internal defects only; invalid client input is rejected above with 400.
  if (!Number.isFinite(total) || total < 0) {
    throw new RangeError(`Invalid total: ${total}`);
  }

  return { lines, subtotal, discount, total, warnings };
}
