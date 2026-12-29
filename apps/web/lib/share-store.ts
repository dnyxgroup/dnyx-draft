/**
 * In-memory snapshot store shared between the POST and GET API routes.
 *
 * ⚠️  Production note: module-level Maps are ephemeral in serverless runtimes
 * (Vercel, Cloudflare Workers). Each function instance has its own copy.
 * For production, replace this with Redis / KV / Postgres persistence.
 */
export interface Snapshot {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  expiresAt: number;
  canEdit?: boolean;
  version?: number;
}

const runtime = globalThis as typeof globalThis & { draftSnapshots?: Map<string, Snapshot> };
runtime.draftSnapshots ??= new Map<string, Snapshot>();
export const snapshots = runtime.draftSnapshots;
