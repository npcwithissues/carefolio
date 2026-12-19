import Link from 'next/link';
import {
  ShieldAlert,
  AlertTriangle,
  Pill,
  FlaskConical,
  Clock,
} from 'lucide-react';
import { CarefolioMark } from '@/components/CarefolioMark';
import {
  DoctorDocumentGallery,
  type SignedDocThumbnail,
} from '@/components/DoctorDocumentGallery';
import { LanguageToggle } from '@/components/LanguageToggle';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  buildLabComparison,
  detectAllergyConflicts,
  detectMedicineClashes,
  getRecentAntibiotics,
  type AllergyRecord,
  type LabResultRecord,
  type MedicationRecord,
} from '@/lib/clinical/safety';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { getServerLanguage } from '@/lib/i18n/server';
import { hashShareToken } from '@/lib/share/token';
import { createClient, createOptionalAdminClient } from '@/lib/supabase/server';
import { getServerTheme } from '@/lib/theme/server';

interface ResolvedSharePayload {
  valid: boolean;
  reason?: string;
  label?: string;
  include_images?: boolean;
  expires_at?: string;
  patient?: {
    full_name?: string;
    date_of_birth?: string | null;
    sex?: string | null;
    blood_group?: string | null;
  };
  allergies?: AllergyRecord[];
  medications?: MedicationRecord[];
  lab_results?: LabResultRecord[];
  documents?: Array<{
    id: string;
    doc_type: string;
    storage_path: string;
    clinic_name: string | null;
    doctor_name: string | null;
    visit_date: string | null;
  }>;
}

export default async function DoctorVisitPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [lang, theme] = await Promise.all([
    getServerLanguage(),
    getServerTheme(),
  ]);
  const t = getDictionary(lang);

  const tokenHash = hashShareToken(token);
  const supabase = await createClient();

  const { data: rawData, error } = await supabase.rpc('resolve_share_token', {
    p_token_hash: tokenHash,
  });

  const payload = (rawData ?? {
    valid: false,
  }) as unknown as ResolvedSharePayload;

  if (error || !payload.valid) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-page text-ink text-center">
        <div className="max-w-md w-full bg-surface rounded-2xl border border-hairline p-8 space-y-4">
          <div className="flex justify-center">
            <CarefolioMark className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-semibold text-ink">
            {t.doctorView.expiredTitle}
          </h1>
          <p className="text-sm text-ink-secondary">
            {t.doctorView.expiredBody}
          </p>
          <div className="pt-2 flex items-center justify-center gap-2.5">
            <ThemeToggle
              currentTheme={theme}
              lightLabel={t.common.lightMode}
              darkLabel={t.common.darkMode}
            />
            <LanguageToggle currentLang={lang} />
            <Link
              href="/"
              className="text-sm font-medium text-accent-text hover:underline ml-1"
            >
              Carefolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const patient = payload.patient ?? {};
  const allergies = payload.allergies ?? [];
  const medications = payload.medications ?? [];
  const labResults = payload.lab_results ?? [];

  const recentAntibiotics = getRecentAntibiotics(medications);
  const allergyConflicts = detectAllergyConflicts(medications, allergies);
  const clashes = detectMedicineClashes(medications);
  const labRows = buildLabComparison(labResults);

  const activeMeds = medications.filter((m) => m.status === 'active');

  // Optional 5-minute signed URLs for original document photos when patient enabled include_images
  const signedDocs: SignedDocThumbnail[] = [];
  if (payload.include_images && payload.documents?.length) {
    const admin = createOptionalAdminClient();
    if (admin) {
      for (const doc of payload.documents) {
        if (!doc.storage_path || doc.storage_path === 'manual-entry') continue;
        const { data: signed } = await admin.storage
          .from('medical-docs')
          .createSignedUrl(doc.storage_path, 300);
        if (signed?.signedUrl) {
          signedDocs.push({
            id: doc.id,
            doc_type: doc.doc_type,
            clinic_name: doc.clinic_name,
            visit_date: doc.visit_date,
            signed_url: signed.signedUrl,
          });
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-page text-ink pb-12">
      {/* Top Clinical Bar */}
      <header className="bg-[#0e1513] text-white border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CarefolioMark className="w-4 h-4" />
            <div>
              <p className="text-xs font-mono text-emerald-300">
                {t.doctorView.badge}
              </p>
              <h1 className="text-base sm:text-lg font-semibold">
                {t.doctorView.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {payload.expires_at && (
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-white/80">
                <Clock className="w-3.5 h-3.5 text-emerald-300" />
                {t.doctorView.expiresAt}:{' '}
                {new Date(payload.expires_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            )}
            <ThemeToggle
              currentTheme={theme}
              lightLabel={t.common.lightMode}
              darkLabel={t.common.darkMode}
            />
            <LanguageToggle currentLang={lang} />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Patient Demographics Strip */}
        <section className="rounded-2xl bg-surface border border-hairline p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-ink-muted">
              {t.doctorView.patientLabel}
            </p>
            <p className="text-base font-semibold text-ink mt-0.5">
              {patient.full_name || 'Patient'}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">{t.doctorView.bloodGroup}</p>
            <p className="text-base font-semibold font-mono text-ink mt-0.5">
              {patient.blood_group || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">{t.doctorView.sex}</p>
            <p className="text-base font-medium capitalize text-ink mt-0.5">
              {patient.sex || '—'}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">{t.doctorView.dob}</p>
            <p className="text-base font-mono text-ink mt-0.5">
              {patient.date_of_birth || '—'}
            </p>
          </div>
        </section>

        {/* Pinned Safety Banner: Allergies + 30-90d Antibiotics + Medicine Clashes */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Known Allergies */}
          <div className="rounded-2xl bg-surface border-2 border-red-200 dark:border-red-900/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-red-800 dark:text-red-300">
              <ShieldAlert className="w-4 h-4" />
              <h2 className="text-sm font-semibold">
                {t.doctorView.allergiesTitle}
              </h2>
            </div>
            {allergies.length === 0 ? (
              <p className="text-xs text-ink-muted">
                {t.doctorView.noAllergies}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {allergies.map((alg) => (
                  <div
                    key={alg.id}
                    className="rounded-lg bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 px-2.5 py-1.5"
                  >
                    <span className="text-xs font-semibold text-red-900 dark:text-red-200">
                      {alg.allergen}
                    </span>
                    <span className="ml-1.5 text-[11px] uppercase font-mono text-red-700 dark:text-red-300">
                      ({alg.severity})
                    </span>
                    {alg.reaction && (
                      <p className="text-[11px] text-red-800 dark:text-red-300/90">
                        {alg.reaction}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Antibiotic Guard (30-90d) */}
          <div className="rounded-2xl bg-surface border-2 border-amber-300 dark:border-amber-800/70 p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <h2 className="text-sm font-semibold">
                {t.doctorView.antibioticGuardTitle}
              </h2>
            </div>
            {recentAntibiotics.length === 0 ? (
              <p className="text-xs text-ink-muted">
                {t.doctorView.noRecentAntibiotics}
              </p>
            ) : (
              <div className="space-y-2">
                {recentAntibiotics.map((entry) => (
                  <div
                    key={entry.medication.id}
                    className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-amber-950 dark:text-amber-200">
                        {entry.medication.generic_name} (
                        {entry.medication.brand_name})
                      </span>
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-amber-200/70 dark:bg-amber-900/70 text-amber-950 dark:text-amber-200">
                        {entry.window === 'last_30_days'
                          ? t.doctorView.last30Days
                          : t.doctorView.days31To90}
                      </span>
                    </div>
                    <p className="text-amber-900 dark:text-amber-200/90 mt-0.5">
                      {entry.daysAgo === 0
                        ? t.common.today
                        : `${entry.daysAgo} ${t.common.daysAgo}`}
                      {entry.medication.duration_days
                        ? ` · ${entry.medication.duration_days}d`
                        : ''}
                      {entry.medication.prescriber_clinic
                        ? ` · ${entry.medication.prescriber_clinic}`
                        : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Allergy & Medicine-Clash Alerts */}
          <div className="rounded-2xl bg-surface border border-hairline p-4 sm:p-5 space-y-3">
            <div className="flex items-center gap-2 text-ink">
              <AlertTriangle className="w-4 h-4 text-red-700 dark:text-red-400" />
              <h2 className="text-sm font-semibold">
                {t.doctorView.clashAlertsTitle}
              </h2>
            </div>
            {allergyConflicts.length === 0 && clashes.length === 0 ? (
              <p className="text-xs text-ink-muted">{t.doctorView.noClashes}</p>
            ) : (
              <div className="space-y-2">
                {allergyConflicts.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 p-2.5 text-xs text-red-900 dark:text-red-200"
                  >
                    <p className="font-semibold">
                      {c.medicationName} ({c.genericName})
                    </p>
                    <p>{lang === 'bn' ? c.reasonBn : c.reasonEn}</p>
                  </div>
                ))}
                {clashes.map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-lg border p-2.5 text-xs ${
                      c.severity === 'high'
                        ? 'bg-red-50 dark:bg-red-950/45 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-200'
                    }`}
                  >
                    <p className="font-semibold">
                      {lang === 'bn' ? c.titleBn : c.titleEn}
                    </p>
                    <p>{lang === 'bn' ? c.detailBn : c.detailEn}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Desktop 2-column body: Current Meds + Past Test Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4 text-accent-text" />
              <h2 className="text-base font-semibold text-ink">
                {t.doctorView.activeMedsTitle}
              </h2>
            </div>

            {activeMeds.length === 0 ? (
              <p className="text-sm text-ink-muted">
                {t.doctorView.noActiveMeds}
              </p>
            ) : (
              <div className="divide-y divide-hairline">
                {activeMeds.map((med) => (
                  <div key={med.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-ink">
                        {med.brand_name}{' '}
                        <span className="text-ink-muted font-normal">
                          ({med.generic_name})
                        </span>
                      </span>
                      {med.is_antibiotic && (
                        <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-medium">
                          {t.medications.antibioticBadge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-ink-secondary mt-1">
                      {[
                        med.dosage,
                        med.frequency_text,
                        med.duration_days ? `${med.duration_days}d` : null,
                        med.start_date,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-7 rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-accent-text" />
              <h2 className="text-base font-semibold text-ink">
                {t.doctorView.labComparisonTitle}
              </h2>
            </div>

            {labRows.length === 0 ? (
              <p className="text-sm text-ink-muted">{t.doctorView.noLabs}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-left text-xs text-ink-muted">
                      <th className="py-2 pr-3 font-medium">
                        {t.labs.testName}
                      </th>
                      <th className="py-2 px-3 font-medium">{t.labs.latest}</th>
                      <th className="py-2 px-3 font-medium">
                        {t.labs.previous}
                      </th>
                      <th className="py-2 pl-3 font-medium">{t.labs.older}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {labRows.map((row) => (
                      <tr key={row.testKey}>
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-ink">
                            {row.testName}
                          </div>
                          {row.refRangeText && (
                            <div className="text-xs font-mono text-ink-muted">
                              {row.refRangeText}
                            </div>
                          )}
                        </td>
                        {[0, 1, 2].map((idx) => {
                          const entry = row.entries[idx];
                          if (!entry) {
                            return (
                              <td
                                key={idx}
                                className="py-2.5 px-3 text-xs text-ink-muted"
                              >
                                —
                              </td>
                            );
                          }
                          return (
                            <td key={idx} className="py-2.5 px-3 tabular-nums">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded font-mono text-xs font-medium ${
                                  entry.flag === 'high' ||
                                  entry.flag === 'critical'
                                    ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300'
                                    : entry.flag === 'low'
                                      ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                                      : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                                }`}
                              >
                                {entry.value_text}
                                {row.unit ? ` ${row.unit}` : ''}
                              </span>
                              <div className="text-[11px] font-mono text-ink-muted mt-0.5">
                                {entry.tested_at}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {signedDocs.length > 0 && (
          <section className="rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <h2 className="text-base font-semibold text-ink">
              {t.doctorView.originalDocsTitle}
            </h2>
            <DoctorDocumentGallery docs={signedDocs} />
          </section>
        )}

        <p className="text-xs text-ink-muted leading-relaxed border-t border-hairline pt-4">
          {t.doctorView.disclaimer}
        </p>
      </main>
    </div>
  );
}
