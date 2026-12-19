'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LANG_COOKIE_NAME, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';

interface LanguageToggleProps {
  currentLang: Language;
  syncProfile?: boolean;
}

export function LanguageToggle({
  currentLang,
  syncProfile = false,
}: LanguageToggleProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function switchLanguage(nextLang: Language) {
    if (nextLang === currentLang) return;
    document.cookie = `${LANG_COOKIE_NAME}=${nextLang}; path=/; max-age=31536000; samesite=lax`;

    if (syncProfile) {
      const supabase = createClient();
      const { data } = await supabase.auth.getClaims();
      if (data?.claims?.sub) {
        await supabase
          .from('patients')
          .update({
            preferred_language: nextLang,
            updated_at: new Date().toISOString(),
          })
          .eq('id', data.claims.sub);
      }
    }

    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      className="inline-flex items-center rounded-lg border border-hairline bg-surface p-0.5 text-xs font-medium"
      role="group"
      aria-label="Language selector"
    >
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLanguage('en')}
        className={`px-2 sm:px-2.5 py-1 rounded-md transition-colors ${
          currentLang === 'en'
            ? 'bg-accent text-white'
            : 'text-ink-secondary hover:text-ink'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => switchLanguage('bn')}
        className={`px-2 sm:px-2.5 py-1 rounded-md transition-colors ${
          currentLang === 'bn'
            ? 'bg-accent text-white'
            : 'text-ink-secondary hover:text-ink'
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
