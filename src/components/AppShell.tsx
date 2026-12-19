'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Camera,
  Pill,
  FlaskConical,
  ShieldAlert,
  QrCode,
  User,
  LogOut,
} from 'lucide-react';
import { CarefolioMark } from './CarefolioMark';
import { LanguageToggle } from './LanguageToggle';
import { ThemeToggle } from './ThemeToggle';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import type { Theme } from '@/lib/theme/constants';

interface AppShellProps {
  children: React.ReactNode;
  lang: Language;
  theme: Theme;
  patientName: string;
}

export function AppShell({
  children,
  lang,
  theme,
  patientName,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const t = getDictionary(lang);

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { href: '/snap', label: t.nav.snapToSave, icon: Camera },
    { href: '/medications', label: t.nav.medications, icon: Pill },
    { href: '/labs', label: t.nav.labs, icon: FlaskConical },
    { href: '/allergies', label: t.nav.allergies, icon: ShieldAlert },
    { href: '/share', label: t.nav.shareQr, icon: QrCode },
    { href: '/profile', label: t.nav.profile, icon: User },
  ];

  const mobileItems = navItems.slice(0, 5);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-page text-ink">
      {/* Desktop persistent left sidebar (256px) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-hairline bg-sidebar">
        <div className="flex items-center justify-between h-16 px-5 border-b border-hairline">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <CarefolioMark className="w-4 h-4" />
            <span className="text-[17px] font-semibold tracking-tight text-ink">
              Carefolio
            </span>
          </Link>
          <ThemeToggle
            currentTheme={theme}
            lightLabel={t.common.lightMode}
            darkLabel={t.common.darkMode}
          />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#0f766e]/15 text-accent-text'
                    : 'text-ink-secondary hover:bg-raised hover:text-ink'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-accent-text' : 'text-ink-muted'
                  }`}
                  strokeWidth={1.75}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-hairline space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs text-ink-muted">
                {t.doctorView.patientLabel}
              </p>
              <p className="text-sm font-medium text-ink truncate">
                {patientName || 'Patient'}
              </p>
            </div>
            <LanguageToggle currentLang={lang} syncProfile />
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 h-9 px-3 rounded-lg text-sm font-medium text-ink-secondary hover:bg-raised hover:text-ink transition-colors"
          >
            <LogOut className="w-4 h-4 text-ink-muted" strokeWidth={1.75} />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-3 sm:px-4 bg-surface/95 backdrop-blur border-b border-hairline">
        <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
          <CarefolioMark className="w-4 h-4" />
          <span className="text-base font-semibold tracking-tight text-ink">
            Carefolio
          </span>
        </Link>
        <div className="flex items-center gap-1.5 shrink-0">
          <ThemeToggle
            currentTheme={theme}
            lightLabel={t.common.lightMode}
            darkLabel={t.common.darkMode}
          />
          <LanguageToggle currentLang={lang} syncProfile />
          <Link
            href="/share"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-colors"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>QR</span>
          </Link>
        </div>
      </header>

      {/* Main fluid desktop/mobile content */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>

      {/* Mobile bottom navigation bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-hairline px-1 py-1.5 grid grid-cols-5">
        {mobileItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 rounded-lg text-[11px] font-medium ${
                active ? 'text-accent-text' : 'text-ink-muted'
              }`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
