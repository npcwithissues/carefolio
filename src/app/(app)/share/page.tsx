import { ShareClient } from '@/components/ShareClient';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function SharePage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const [{ data: patient }, { data: tokens }] = await Promise.all([
    supabase
      .from('patients')
      .select('preferred_language')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('share_tokens')
      .select('id, label, include_images, expires_at, revoked_at, access_count, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(15),
  ]);

  const lang = await getServerLanguage(patient?.preferred_language);

  return <ShareClient lang={lang} initialTokens={tokens ?? []} />;
}
