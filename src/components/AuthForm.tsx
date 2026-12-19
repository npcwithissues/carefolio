'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CarefolioMark } from '@/components/CarefolioMark';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';

export function AuthForm({
  mode,
  lang,
}: {
  mode: 'login' | 'signup';
  lang: Language;
}) {
  const t = getDictionary(lang);
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error || 'Unable to sign in.');
          return;
        }
        router.push(nextPath);
        router.refresh();
      } else {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: fullName.trim(),
            phone: phone.trim() || null,
            email,
            password,
            preferredLanguage: lang,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data?.error || 'Unable to create account.');
          return;
        }
        if (data.hasSession) {
          router.push('/dashboard');
          router.refresh();
        } else {
          setNotice(t.auth.checkEmailNotice);
        }
      }
    } catch {
      setError('Could not connect to the Carefolio server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const inputClasses =
    'w-full h-10 px-3 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm focus:outline-none focus:ring-2 focus:ring-[#0f766e]/35 focus:border-[#0f766e]';

  return (
    <div className="w-full max-w-md bg-surface rounded-2xl border border-hairline p-6 sm:p-8 shadow-sm space-y-6">
      <div className="space-y-2">
        <Link href="/" className="inline-flex items-center gap-2">
          <CarefolioMark className="w-4 h-4" />
          <span className="font-semibold text-base text-ink">Carefolio</span>
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          {mode === 'login' ? t.auth.loginTitle : t.auth.signupTitle}
        </h1>
        <p className="text-sm text-ink-secondary">
          {mode === 'login' ? t.auth.loginSubtitle : t.auth.signupSubtitle}
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 px-3.5 py-2.5 text-sm text-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200 dark:border-emerald-900/60 px-3.5 py-2.5 text-sm text-emerald-900 dark:text-emerald-200">
          {notice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="auth-full-name"
                className="block text-sm font-medium text-ink"
              >
                {t.auth.fullName}
              </label>
              <input
                id="auth-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rahim Uddin"
                className={inputClasses}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-phone"
                className="block text-sm font-medium text-ink"
              >
                {t.auth.phone}
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 17XX-XXXXXX"
                className={inputClasses}
              />
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="auth-email"
            className="block text-sm font-medium text-ink"
          >
            {t.auth.email}
          </label>
          <input
            id="auth-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={inputClasses}
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="auth-password"
            className="block text-sm font-medium text-ink"
          >
            {t.auth.password}
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={inputClasses}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-10 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
        >
          {loading
            ? t.common.loading
            : mode === 'login'
              ? t.auth.signInButton
              : t.auth.signUpButton}
        </button>
      </form>

      <p className="text-sm text-center text-ink-secondary">
        {mode === 'login' ? t.auth.noAccount : t.auth.haveAccount}{' '}
        <Link
          href={mode === 'login' ? '/signup' : '/login'}
          className="font-medium text-accent-text hover:underline"
        >
          {mode === 'login' ? t.nav.getStarted : t.nav.signIn}
        </Link>
      </p>
    </div>
  );
}
