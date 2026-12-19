import { MedicationsClient } from '@/components/MedicationsClient';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function MedicationsPage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const [{ data: patient }, { data: meds }] = await Promise.all([
    supabase
      .from('patients')
      .select('preferred_language')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('medications')
      .select('*')
      .eq('user_id', userId)
      .order('start_date', { ascending: false }),
  ]);

  const lang = await getServerLanguage(patient?.preferred_language);

  return (
    <MedicationsClient
      lang={lang}
      userId={userId}
      initialMeds={meds ?? []}
    />
  );
}
