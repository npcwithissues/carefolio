'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Sun, Moon } from 'lucide-react';
import { THEME_COOKIE_NAME, type Theme } from '@/lib/theme/constants';

interface ThemeToggleProps {
  currentTheme: Theme;
  lightLabel?: string;
  darkLabel?: string;
}

export function ThemeToggle({
  currentTheme,
  lightLabel = 'Light mode',
  darkLabel = 'Dark mode',
}: ThemeToggleProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [theme, setTheme] = useState<Theme>(currentTheme);

  function switchTheme(nextTheme: Theme) {
    if (nextTheme === theme) return;
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    document.cookie = `${THEME_COOKIE_NAME}=${nextTheme}; path=/; max-age=31536000; samesite=lax`;

    startTransition(() => {
      router.refresh();
    });
  }

  const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
  const nextLabel = theme === 'dark' ? lightLabel : darkLabel;

  return (
    <>
      {/* Compact single-button toggle on small mobile screens to prevent header overflow */}
      <button
        type="button"
        onClick={() => switchTheme(nextTheme)}
        title={nextLabel}
        aria-label={nextLabel}
        aria-pressed={theme === 'dark'}
        className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border border-hairline bg-surface text-ink-secondary hover:text-ink transition-colors shrink-0"
      >
        {theme === 'dark' ? (
          <Sun className="w-4 h-4 text-amber-400" strokeWidth={1.75} />
        ) : (
          <Moon className="w-4 h-4" strokeWidth={1.75} />
        )}
      </button>

      {/* Segmented pill on sm+ screens */}
      <div
        className="hidden sm:inline-flex items-center rounded-lg border border-hairline bg-surface p-0.5 text-xs font-medium shrink-0"
        role="group"
        aria-label="Theme selector"
      >
        <button
          type="button"
          onClick={() => switchTheme('light')}
          title={lightLabel}
          aria-label={lightLabel}
          aria-pressed={theme === 'light'}
          className={`inline-flex items-center justify-center w-7 h-6 rounded-md transition-colors ${
            theme === 'light'
              ? 'bg-accent text-white'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          <Sun className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={() => switchTheme('dark')}
          title={darkLabel}
          aria-label={darkLabel}
          aria-pressed={theme === 'dark'}
          className={`inline-flex items-center justify-center w-7 h-6 rounded-md transition-colors ${
            theme === 'dark'
              ? 'bg-accent text-white'
              : 'text-ink-secondary hover:text-ink'
          }`}
        >
          <Moon className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>
    </>
  );
}
