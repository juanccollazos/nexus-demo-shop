import { json } from '../src/http';
import { withMonitoring } from '../src/monitor';

const STARTED_AT = new Date().toISOString();

/** GET /api/version — the commit currently serving traffic (used by NEXUS to verify deployments). */
export const GET = withMonitoring('/api/version', () =>
  json({
    sha: process.env.VERCEL_GIT_COMMIT_SHA || null,
    ref: process.env.VERCEL_GIT_COMMIT_REF || null,
    deployedAt: STARTED_AT,
    env: process.env.VERCEL_ENV ?? 'development',
  }),
);
