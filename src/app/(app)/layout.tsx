import { redirect } from 'next/navigation';
import { AppShell } from '@/components/AppShell';
import { getServerLanguage } from '@/lib/i18n/server';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';
import { getServerTheme } from '@/lib/theme/server';

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const userId = await getAuthenticatedUserId(supabase);

  if (!userId) {
    redirect('/login');
  }

  const { data: patient } = await supabase
    .from('patients')
    .select('full_name, preferred_language')
    .eq('id', userId)
    .maybeSingle();

  const [lang, theme] = await Promise.all([
    getServerLanguage(patient?.preferred_language),
    getServerTheme(),
  ]);

  return (
    <AppShell lang={lang} theme={theme} patientName={patient?.full_name || ''}>
      {children}
    </AppShell>
  );
}
