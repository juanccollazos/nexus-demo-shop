# Nexus Demo Shop

Tienda de demostración desplegada en Vercel y monitoreada por **NEXUS**. Cuando la API falla, el error se
reporta a NEXUS, cuyos agentes lo analizan, corrigen, prueban y despliegan de forma autónoma.

## Estructura

| Ruta | Contenido |
|---|---|
| `public/` | Interfaz estática (catálogo, carrito y panel de incidentes controlados) |
| `api/checkout.ts` | `POST /api/checkout` — `{ items: [{ sku, quantity }], couponCode?, currency? }` → `{ subtotal, discount, total, currency, formatted, warnings }` |
| `api/version.ts` | `GET /api/version` — commit desplegado (`sha`, `ref`, `deployedAt`, `env`) |
| `api/health.ts` | `GET /api/health` — `{ ok: true }` |
| `api/products.ts` | `GET /api/products` — catálogo |
| `src/catalog.ts` | Productos (precios en COP) |
| `src/pricing.ts` | Cantidades, cupones y totales |
| `src/currency.ts` | Conversión y formato de moneda |
| `src/monitor.ts` | `withMonitoring`: convierte errores inesperados en incidentes y los envía a NEXUS |
| `src/http.ts` | `HttpError` (errores esperados → 4xx) y utilidades JSON |
| `tests/` | Pruebas Vitest |

## Reglas de negocio

- Los cupones desconocidos se ignoran con una advertencia; nunca rompen el checkout.
- El descuento máximo es del 50 %.
- Las cantidades son enteros entre 1 y 99.
- Monedas soportadas: COP y USD. Cualquier otra responde HTTP 400 con un mensaje claro.
- Los errores de validación se lanzan como `HttpError` (4xx); solo los errores inesperados generan un incidente (500).

## Desarrollo

```bash
npm ci
npm test          # vitest run
npm run typecheck # tsc --noEmit
```

Variables de entorno (Vercel): `NEXUS_INGEST_URL`, `NEXUS_INGEST_TOKEN`.
Cada merge a `main` se despliega automáticamente a producción; `main` exige el check `nexus/qa`.
