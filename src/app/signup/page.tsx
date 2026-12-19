import { Suspense } from 'react';
import { AuthForm } from '@/components/AuthForm';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getServerLanguage } from '@/lib/i18n/server';
import { getServerTheme } from '@/lib/theme/server';

export default async function SignupPage() {
  const [lang, theme] = await Promise.all([
    getServerLanguage(),
    getServerTheme(),
  ]);
  const t = getDictionary(lang);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-page text-ink">
      <div className="w-full max-w-md flex justify-end gap-2 mb-3">
        <ThemeToggle
          currentTheme={theme}
          lightLabel={t.common.lightMode}
          darkLabel={t.common.darkMode}
        />
        <LanguageToggle currentLang={lang} />
      </div>
      <Suspense fallback={null}>
        <AuthForm mode="signup" lang={lang} />
      </Suspense>
    </div>
  );
}
