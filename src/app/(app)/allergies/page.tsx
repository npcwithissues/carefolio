import { AllergiesClient } from '@/components/AllergiesClient';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function AllergiesPage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const [{ data: patient }, { data: allergies }] = await Promise.all([
    supabase
      .from('patients')
      .select('preferred_language')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('allergies')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  ]);

  const lang = await getServerLanguage(patient?.preferred_language);

  return (
    <AllergiesClient
      lang={lang}
      userId={userId}
      initialAllergies={allergies ?? []}
    />
  );
}
