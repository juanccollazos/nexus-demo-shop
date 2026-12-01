import { json } from '../src/http';

/** GET /api/health — liveness probe. */
export function GET(): Response {
  return json({ ok: true });
}
