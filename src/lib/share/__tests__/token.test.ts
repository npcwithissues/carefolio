import { describe, expect, it } from 'vitest';
import { generateShareToken, hashShareToken, isTokenActive } from '../token';

describe('share token utilities', () => {
  it('generates a random token whose SHA-256 hash is 64 lowercase hex chars', () => {
    const a = generateShareToken();
    const b = generateShareToken();

    expect(a.rawToken).not.toBe(b.rawToken);
    expect(a.tokenHash).toMatch(/^[a-f0-9]{64}$/);
    expect(hashShareToken(a.rawToken)).toBe(a.tokenHash);
  });

  it('validates expiration and revocation strictly', () => {
    const now = new Date('2026-12-17T06:00:00Z');
    expect(
      isTokenActive(
        { expires_at: '2026-12-17T06:15:00Z', revoked_at: null },
        now
      )
    ).toBe(true);

    expect(
      isTokenActive(
        { expires_at: '2026-12-17T05:59:00Z', revoked_at: null },
        now
      )
    ).toBe(false);

    expect(
      isTokenActive(
        {
          expires_at: '2026-12-17T06:15:00Z',
          revoked_at: '2026-12-17T05:50:00Z',
        },
        now
      )
    ).toBe(false);
  });
});
