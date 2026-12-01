/**
 * Error monitoring: every unexpected error in an API handler becomes an incident report that is
 * sent to NEXUS (`POST ${NEXUS_INGEST_URL}/api/incidents`). Expected errors (`HttpError`) are not incidents.
 */
import { randomUUID } from 'node:crypto';
import { HttpError, json } from './http';

export type Handler = (request: Request) => Response | Promise<Response>;

/** Mirrors NEXUS `IncidentReport` (packages/contracts/src/incident.ts). */
export interface IncidentReport {
  id: string;
  source: {
    app: string;
    service: string;
    environment: 'production' | 'preview' | 'development';
    baseUrl: string;
    commitSha?: string;
    repo?: string;
  };
  occurredAt: string;
  error: { name: string; message: string; stack?: string };
  request?: { method: string; path: string; query?: Record<string, string>; body?: unknown };
  route?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  tags: Record<string, string>;
}

export interface Delivery {
  reported: boolean;
  /** Response from NEXUS when the report was accepted (`{ incidentId, runId, deduplicated }`). */
  response?: unknown;
  reason?: string;
}

const APP_NAME = 'nexus-demo-shop';
const SERVICE_NAME = 'checkout-api';
const REPOSITORY = 'juanccollazos/nexus-demo-shop';
const INGEST_TIMEOUT_MS = 3000;

export function withMonitoring(route: string, handler: Handler): Handler {
  return async (request) => {
    const snapshot = request.clone();
    try {
      return await handler(request);
    } catch (caught) {
      if (caught instanceof HttpError) {
        return json({ error: caught.message }, caught.status);
      }

      const report = await buildIncidentReport(caught, snapshot, route);
      const delivery = await reportIncident(report);
      console.error(
        `[monitor] ${report.error.name}: ${report.error.message} (incident ${report.id}, reported=${delivery.reported})`,
      );

      return json(
        {
          error: `${report.error.name}: ${report.error.message}`,
          incidentId: report.id,
          reported: delivery.reported,
          nexus: delivery.response ?? null,
          reportError: delivery.reason ?? null,
          report,
        },
        500,
      );
    }
  };
}

export async function buildIncidentReport(caught: unknown, request: Request, route: string): Promise<IncidentReport> {
  const error = caught instanceof Error ? caught : new Error(String(caught));
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams);
  const body = await readBodySafely(request);
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return {
    id: `evt_${randomUUID()}`,
    source: {
      app: APP_NAME,
      service: SERVICE_NAME,
      environment: currentEnvironment(),
      baseUrl: productionHost ? `https://${productionHost}` : url.origin,
      commitSha: process.env.VERCEL_GIT_COMMIT_SHA || undefined,
      repo: REPOSITORY,
    },
    occurredAt: new Date().toISOString(),
    error: { name: error.name, message: error.message, stack: error.stack },
    request: {
      method: request.method,
      path: url.pathname,
      ...(Object.keys(query).length > 0 ? { query } : {}),
      ...(body !== undefined ? { body } : {}),
    },
    route,
    severity: 'high',
    tags: {
      runtime: `node-${process.versions.node}`,
      region: process.env.VERCEL_REGION ?? 'local',
    },
  };
}

/** Sends the report to NEXUS. Never throws: delivery problems are returned as `{ reported: false, reason }`. */
export async function reportIncident(report: IncidentReport): Promise<Delivery> {
  const ingestUrl = process.env.NEXUS_INGEST_URL;
  const token = process.env.NEXUS_INGEST_TOKEN;
  if (!ingestUrl || !token) {
    return { reported: false, reason: 'NEXUS_INGEST_URL / NEXUS_INGEST_TOKEN not configured' };
  }

  try {
    const response = await fetch(`${ingestUrl.replace(/\/+$/, '')}/api/incidents`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-nexus-ingest-token': token,
        'ngrok-skip-browser-warning': '1',
      },
      body: JSON.stringify(report),
      signal: AbortSignal.timeout(INGEST_TIMEOUT_MS),
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      return { reported: false, reason: `NEXUS responded ${response.status}` };
    }
    return { reported: true, response: payload };
  } catch (error) {
    return { reported: false, reason: error instanceof Error ? `${error.name}: ${error.message}` : String(error) };
  }
}

function currentEnvironment(): IncidentReport['source']['environment'] {
  const env = process.env.VERCEL_ENV;
  return env === 'production' || env === 'preview' ? env : 'development';
}

async function readBodySafely(request: Request): Promise<unknown> {
  try {
    const text = await request.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      return text.slice(0, 2000);
    }
  } catch {
    return undefined;
  }
}
