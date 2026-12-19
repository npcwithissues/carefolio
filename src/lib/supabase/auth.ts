import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

/**
 * Verify JWT claims via Supabase getClaims() and return the authenticated user UUID, or null.
 */
export async function getAuthenticatedUserId(
  supabase: SupabaseClient<Database>
): Promise<string | null> {
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) {
    return null;
  }
  return data.claims.sub;
}
