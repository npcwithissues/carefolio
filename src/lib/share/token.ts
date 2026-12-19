import crypto from 'node:crypto';

export interface ShareTokenCandidate {
  rawToken: string;
  tokenHash: string;
}

/** Generate a 256-bit URL-safe share token and its SHA-256 hex digest for storage. */
export function generateShareToken(): ShareTokenCandidate {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = hashShareToken(rawToken);
  return { rawToken, tokenHash };
}

/** Hash a raw share token using SHA-256 for database lookup. */
export function hashShareToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/** Check whether a share token is currently unexpired and unrevoked. */
export function isTokenActive(
  record: { expires_at: string; revoked_at: string | null },
  now: Date = new Date()
): boolean {
  if (record.revoked_at !== null) return false;
  const expiresMs = Date.parse(record.expires_at);
  if (Number.isNaN(expiresMs)) return false;
  return expiresMs > now.getTime();
}
