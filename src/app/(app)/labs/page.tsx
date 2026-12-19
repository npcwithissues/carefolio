import { LabsClient } from '@/components/LabsClient';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function LabsPage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const [{ data: patient }, { data: labs }] = await Promise.all([
    supabase
      .from('patients')
      .select('preferred_language')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('lab_results')
      .select('*')
      .eq('user_id', userId)
      .order('tested_at', { ascending: false }),
  ]);

  const lang = await getServerLanguage(patient?.preferred_language);

  return (
    <LabsClient
      lang={lang}
      userId={userId}
      initialLabs={labs ?? []}
    />
  );
}
