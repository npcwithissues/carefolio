import { SnapWorkspace } from '@/components/SnapWorkspace';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function SnapPage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;
  const { data: patient } = await supabase
    .from('patients')
    .select('preferred_language')
    .eq('id', userId)
    .maybeSingle();

  const lang = await getServerLanguage(patient?.preferred_language);
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);

  return (
    <SnapWorkspace
      lang={lang}
      userId={userId}
      hasGeminiKey={hasGeminiKey}
    />
  );
}
