import { ProfileClient } from '@/components/ProfileClient';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function ProfilePage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  const lang = await getServerLanguage(patient?.preferred_language);

  return (
    <ProfileClient
      lang={lang}
      profile={
        patient ?? {
          id: userId,
          full_name: '',
          date_of_birth: null,
          sex: null,
          blood_group: null,
          phone: null,
          emergency_contact: null,
        }
      }
    />
  );
}
