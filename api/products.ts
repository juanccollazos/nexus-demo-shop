import { listProducts } from '../src/catalog';
import { json } from '../src/http';
import { withMonitoring } from '../src/monitor';

/** GET /api/products — the catalog shown in the storefront (prices in COP). */
export const GET = withMonitoring('/api/products', () => json({ currency: 'COP', products: listProducts() }));
