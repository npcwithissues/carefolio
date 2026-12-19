import Link from 'next/link';
import { Camera, ShieldAlert, QrCode, FlaskConical, ArrowRight, CheckCircle2 } from 'lucide-react';
import { CarefolioMark } from '@/components/CarefolioMark';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getServerLanguage } from '@/lib/i18n/server';
import { getServerTheme } from '@/lib/theme/server';

export default async function HomePage() {
  const [lang, theme] = await Promise.all([
    getServerLanguage(),
    getServerTheme(),
  ]);
  const t = getDictionary(lang);

  const features = [
    {
      icon: Camera,
      title: t.landing.feature1Title,
      body: t.landing.feature1Body,
    },
    {
      icon: ShieldAlert,
      title: t.landing.feature2Title,
      body: t.landing.feature2Body,
    },
    {
      icon: QrCode,
      title: t.landing.feature3Title,
      body: t.landing.feature3Body,
    },
    {
      icon: FlaskConical,
      title: t.landing.feature4Title,
      body: t.landing.feature4Body,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-page text-ink">
      <header className="border-b border-hairline bg-surface/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <CarefolioMark className="w-4 h-4" />
            <span className="text-[15px] sm:text-[17px] font-semibold tracking-tight text-ink">
              Carefolio
            </span>
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <ThemeToggle
              currentTheme={theme}
              lightLabel={t.common.lightMode}
              darkLabel={t.common.darkMode}
            />
            <LanguageToggle currentLang={lang} />
            <Link
              href="/login"
              className="hidden md:inline-flex items-center text-sm font-medium text-ink-secondary hover:text-ink px-2.5 py-1.5 whitespace-nowrap"
            >
              {t.nav.signIn}
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs sm:text-sm font-medium whitespace-nowrap transition-colors"
            >
              <span>{t.nav.getStarted}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Asymmetric desktop split hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono uppercase tracking-wider text-accent-text">
              Carefolio · Bangladesh Digital Health Record
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.1] tracking-tight text-ink">
              {t.landing.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
              {t.landing.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
              >
                <span>{t.landing.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center h-11 px-5 rounded-lg bg-surface border border-control hover:bg-raised text-ink text-sm font-medium transition-colors"
              >
                {t.landing.ctaSecondary}
              </Link>
            </div>
          </div>

          {/* Product Moment: Live 10-second Doctor Triage Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl bg-surface border border-hairline shadow-sm overflow-hidden">
              <div className="px-5 py-3.5 bg-[#0e1513] text-white flex items-center justify-between text-xs border-b border-white/10">
                <span className="font-mono">{t.doctorView.badge}</span>
                <span className="text-emerald-300 font-mono">QR · 14m left</span>
              </div>

              <div className="p-5 space-y-4">
                {/* Allergy & Recent Antibiotic Alert Banner */}
                <div className="rounded-xl bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-red-900 dark:text-red-200">
                      {t.doctorView.allergiesTitle}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[11px] font-medium">
                      Penicillin (Severe)
                    </span>
                  </div>
                  <p className="text-xs text-red-800 dark:text-red-300">
                    Amoxicillin / Co-amoxiclav contraindicated · Beta-lactam caution
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-amber-950 dark:text-amber-200">
                      {t.doctorView.antibioticGuardTitle}
                    </span>
                    <span className="font-mono text-amber-800 dark:text-amber-300">
                      12d ago
                    </span>
                  </div>
                  <p className="text-xs text-amber-900 dark:text-amber-200 font-medium">
                    Azith 500 (azithromycin) · 5 days · Ibn Sina Clinic
                  </p>
                </div>

                {/* Side-by-Side Lab Comparison Preview */}
                <div className="rounded-xl border border-hairline overflow-hidden">
                  <div className="px-3.5 py-2 bg-raised/70 border-b border-hairline flex items-center justify-between text-xs font-medium text-ink-secondary">
                    <span>{t.doctorView.labComparisonTitle}</span>
                    <span className="font-mono">Sep → Dec</span>
                  </div>
                  <div className="divide-y divide-hairline text-xs">
                    <div className="px-3.5 py-2.5 flex items-center justify-between tabular-nums">
                      <span className="font-medium text-ink">HbA1c (%)</span>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="text-ink-muted">7.4</span>
                        <span className="text-ink-muted">→</span>
                        <span className="font-semibold text-amber-700 dark:text-amber-300">
                          6.8 (High)
                        </span>
                      </div>
                    </div>
                    <div className="px-3.5 py-2.5 flex items-center justify-between tabular-nums">
                      <span className="font-medium text-ink">Serum Creatinine</span>
                      <div className="flex items-center gap-3 font-mono">
                        <span className="text-ink-muted">1.0</span>
                        <span className="text-ink-muted">→</span>
                        <span className="font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 0.9 mg/dL
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core MVP Feature Grid */}
        <section className="border-t border-hairline bg-surface py-14 lg:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-xl border border-hairline bg-page/70 p-5 space-y-3"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#0f766e]/15 text-accent-text flex items-center justify-center">
                      <Icon className="w-4 h-4" strokeWidth={1.75} />
                    </div>
                    <h2 className="text-base font-semibold text-ink">
                      {feature.title}
                    </h2>
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {feature.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
