/**
 * Product catalog. Prices are expressed in Colombian pesos (COP), the store's base currency.
 */
import { HttpError } from './http';

export interface Product {
  sku: string;
  name: string;
  description: string;
  category: string;
  /** Unit price in COP. */
  price: number;
  stock: number;
}

export const PRODUCTS: readonly Product[] = [
  {
    sku: 'CAM-001',
    name: 'Camiseta NEXUS',
    description: 'Algodón orgánico con el logo de NEXUS bordado.',
    category: 'Ropa',
    price: 59000,
    stock: 40,
  },
  {
    sku: 'TAZ-002',
    name: 'Taza "Deploy en viernes"',
    description: 'Cerámica de 350 ml para valientes.',
    category: 'Hogar',
    price: 32000,
    stock: 25,
  },
  {
    sku: 'STK-003',
    name: 'Pack de stickers',
    description: 'Diez stickers de agentes, grafos y pipelines.',
    category: 'Accesorios',
    price: 12000,
    stock: 200,
  },
  {
    sku: 'GOR-004',
    name: 'Gorra FunnelChat',
    description: 'Gorra ajustable con visera curva.',
    category: 'Ropa',
    price: 45000,
    stock: 15,
  },
  {
    sku: 'BUZ-005',
    name: 'Buzo con capucha',
    description: 'Felpa perchada, ideal para guardias nocturnas.',
    category: 'Ropa',
    price: 139000,
    stock: 8,
  },
  {
    sku: 'LIB-006',
    name: 'Libro "Agentes en producción"',
    description: 'Patrones para operar agentes de IA con confianza.',
    category: 'Libros',
    price: 89000,
    stock: 12,
  },
];

export function listProducts(): readonly Product[] {
  return PRODUCTS;
}

export function findProduct(sku: string): Product | undefined {
  return PRODUCTS.find((product) => product.sku === sku);
}

export function getProduct(sku: string): Product {
  const product = findProduct(sku);
  if (!product) {
    throw new HttpError(400, `El producto ${sku} no existe en el catálogo.`);
  }
  return product;
}
