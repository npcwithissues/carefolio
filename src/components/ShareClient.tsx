'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QRCode from 'qrcode';
import { QrCode, Copy, Check, ExternalLink, Ban } from 'lucide-react';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';

export interface ShareTokenSummary {
  id: string;
  label: string;
  include_images: boolean;
  expires_at: string;
  revoked_at: string | null;
  access_count: number;
  created_at: string;
}

export function ShareClient({
  lang,
  initialTokens,
}: {
  lang: Language;
  initialTokens: ShareTokenSummary[];
}) {
  const t = getDictionary(lang);
  const router = useRouter();

  const [tokens, setTokens] = useState<ShareTokenSummary[]>(initialTokens);
  const [nowMs, setNowMs] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => setNowMs(Date.now()), 1000);
    const immediate = setTimeout(() => setNowMs(Date.now()), 0);
    return () => {
      clearInterval(tick);
      clearTimeout(immediate);
    };
  }, []);
  const [label, setLabel] = useState('Doctor Consultation');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [includeImages, setIncludeImages] = useState(false);
  const [generating, setGenerating] = useState(false);

  const [activeShareUrl, setActiveShareUrl] = useState<string | null>(null);
  const [activeQrSvg, setActiveQrSvg] = useState<string | null>(null);
  const [activeExpiresAt, setActiveExpiresAt] = useState<string | null>(null);
  const [activeTokenId, setActiveTokenId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [remainingText, setRemainingText] = useState('');

  useEffect(() => {
    if (!activeExpiresAt) return;

    function updateCountdown() {
      const current = Date.now();
      setNowMs(current);
      const diffMs = Date.parse(activeExpiresAt!) - current;
      if (diffMs <= 0) {
        setRemainingText('00:00');
        return;
      }
      const mins = Math.floor(diffMs / 60_000);
      const secs = Math.floor((diffMs % 60_000) / 1000);
      setRemainingText(
        `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      );
    }

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [activeExpiresAt]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: label.trim() || 'Clinic Visit',
          durationMinutes,
          includeImages,
        }),
      });
      const data = await res.json();
      if (!res.ok) return;

      const fullUrl = `${window.location.origin}${data.visitPath}`;
      const svg = await QRCode.toString(fullUrl, {
        type: 'svg',
        margin: 1,
        width: 240,
        color: { dark: '#111b18', light: '#ffffff' },
      });

      setActiveShareUrl(fullUrl);
      setActiveQrSvg(svg);
      setActiveExpiresAt(data.tokenRow.expires_at);
      setActiveTokenId(data.tokenRow.id);

      setTokens((prev) => [
        {
          ...data.tokenRow,
          revoked_at: null,
          access_count: 0,
        },
        ...prev,
      ]);
      router.refresh();
    } finally {
      setGenerating(false);
    }
  }

  async function handleRevoke(id: string) {
    const res = await fetch('/api/share', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    if (res.ok) {
      const nowIso = new Date().toISOString();
      setTokens((prev) =>
        prev.map((tok) => (tok.id === id ? { ...tok, revoked_at: nowIso } : tok))
      );
      if (activeTokenId === id) {
        setActiveShareUrl(null);
        setActiveQrSvg(null);
        setActiveExpiresAt(null);
        setActiveTokenId(null);
      }
      router.refresh();
    }
  }

  async function handleCopy() {
    if (!activeShareUrl) return;
    await navigator.clipboard.writeText(activeShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const inputClasses =
    'w-full h-10 px-3 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
          {t.share.title}
        </h1>
        <p className="text-sm text-ink-secondary mt-1">{t.share.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Create QR Form */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-5 rounded-2xl bg-surface border border-hairline p-5 sm:p-6 space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.share.visitLabel}
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.share.durationLabel}
            </label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className={inputClasses}
            >
              <option value={15}>15 minutes</option>
              <option value={30}>30 minutes</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
            </select>
          </div>

          <label className="flex items-start gap-2.5 text-sm text-ink-secondary pt-1">
            <input
              type="checkbox"
              checked={includeImages}
              onChange={(e) => setIncludeImages(e.target.checked)}
              className="mt-1 rounded border-control text-[#0f766e]"
            />
            <span>{t.share.includeImagesLabel}</span>
          </label>

          <button
            type="submit"
            disabled={generating}
            className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            <QrCode className="w-4 h-4" />
            <span>
              {generating ? t.common.loading : t.share.generateButton}
            </span>
          </button>
        </form>

        {/* Right: Active QR Card */}
        <div className="lg:col-span-7">
          {activeQrSvg && activeShareUrl ? (
            <div className="rounded-2xl bg-surface border border-hairline p-6 flex flex-col xl:flex-row items-center xl:items-start gap-6">
              {/* Keep crisp white quiet zone so phone cameras scan reliably in both light & dark modes */}
              <div
                className="p-3 rounded-xl border border-black/10 bg-white shrink-0"
                dangerouslySetInnerHTML={{ __html: activeQrSvg }}
              />
              <div className="flex-1 min-w-0 space-y-4 w-full">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {t.share.activeQrTitle}
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 font-mono text-xs font-medium tabular-nums whitespace-nowrap">
                    {t.share.expiresIn}: {remainingText}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-raised/70 border border-hairline text-xs font-mono text-ink-secondary break-all">
                  {activeShareUrl}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-control bg-surface hover:bg-raised text-ink text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copied ? t.share.copied : t.share.copyLink}</span>
                  </button>

                  <a
                    href={activeShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium whitespace-nowrap transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.share.openDoctorView}</span>
                  </a>

                  {activeTokenId && (
                    <button
                      type="button"
                      onClick={() => handleRevoke(activeTokenId)}
                      className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-950/70 text-red-700 dark:text-red-300 text-xs font-medium whitespace-nowrap transition-colors"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>{t.share.revokeButton}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-surface border border-hairline p-8 text-center text-sm text-ink-muted">
              {t.share.subtitle}
            </div>
          )}
        </div>
      </div>

      {/* Token History */}
      {tokens.length > 0 && (
        <section className="rounded-2xl bg-surface border border-hairline overflow-hidden">
          <div className="px-5 py-3.5 border-b border-hairline">
            <h2 className="text-base font-semibold text-ink">
              {t.share.historyTitle}
            </h2>
          </div>
          <div className="divide-y divide-hairline">
            {tokens.map((tok) => {
              const isRevoked = Boolean(tok.revoked_at);
              const isExpired = nowMs > 0 && Date.parse(tok.expires_at) <= nowMs;
              return (
                <div
                  key={tok.id}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <div className="font-medium text-ink">{tok.label}</div>
                    <div className="text-xs font-mono text-ink-muted">
                      Expires {new Date(tok.expires_at).toLocaleString()} · Scans:{' '}
                      {tok.access_count}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {isRevoked ? (
                      <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-medium">
                        {t.share.revokedBadge}
                      </span>
                    ) : isExpired ? (
                      <span className="px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs font-medium">
                        {t.share.expiredBadge}
                      </span>
                    ) : (
                      <>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                          {t.share.activeBadge}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRevoke(tok.id)}
                          className="text-xs font-medium text-red-700 dark:text-red-400 hover:underline"
                        >
                          {t.share.revokeButton}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
