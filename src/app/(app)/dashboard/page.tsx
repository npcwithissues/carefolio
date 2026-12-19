import Link from 'next/link';
import {
  Camera,
  QrCode,
  ShieldAlert,
  AlertTriangle,
  Pill,
  FlaskConical,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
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
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();
  const userId = (await getAuthenticatedUserId(supabase))!;

  const [
    { data: patient },
    { data: allergiesData },
    { data: medsData },
    { data: labsData },
    { data: docsData },
  ] = await Promise.all([
    supabase
      .from('patients')
      .select('full_name, preferred_language')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('allergies')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('medications')
      .select('*')
      .eq('user_id', userId)
      .order('start_date', { ascending: false }),
    supabase
      .from('lab_results')
      .select('*')
      .eq('user_id', userId)
      .order('tested_at', { ascending: false }),
    supabase
      .from('medical_documents')
      .select(
        'id, doc_type, clinic_name, doctor_name, visit_date, patient_summary_en, patient_summary_bn, status, created_at'
      )
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const lang = await getServerLanguage(patient?.preferred_language);
  const t = getDictionary(lang);

  const allergies: AllergyRecord[] = allergiesData ?? [];
  const medications: MedicationRecord[] = medsData ?? [];
  const labs: LabResultRecord[] = labsData ?? [];
  const documents = docsData ?? [];

  const recentAntibiotics = getRecentAntibiotics(medications);
  const allergyConflicts = detectAllergyConflicts(medications, allergies);
  const clashes = detectMedicineClashes(medications);
  const labRows = buildLabComparison(labs);

  const activeMedsCount = medications.filter((m) => m.status === 'active').length;

  return (
    <div className="space-y-6">
      {/* Header + Primary Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
            {t.dashboard.title}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            {t.dashboard.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/snap"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
          >
            <Camera className="w-4 h-4" />
            <span>{t.dashboard.quickSnap}</span>
          </Link>
          <Link
            href="/share"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-surface border border-control hover:bg-raised text-ink text-sm font-medium transition-colors"
          >
            <QrCode className="w-4 h-4 text-accent-text" />
            <span>{t.dashboard.quickShare}</span>
          </Link>
        </div>
      </div>

      {/* 4 Compact Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/allergies"
          className="rounded-xl bg-surface border border-hairline p-4 hover:border-control transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">
            {t.dashboard.statAllergies}
          </p>
          <p className="text-2xl lg:text-3xl font-semibold tabular-nums mt-2 text-ink">
            {allergies.length}
          </p>
        </Link>
        <Link
          href="/medications"
          className="rounded-xl bg-surface border border-hairline p-4 hover:border-control transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">
            {t.dashboard.statActiveMeds}
          </p>
          <p className="text-2xl lg:text-3xl font-semibold tabular-nums mt-2 text-ink">
            {activeMedsCount}
          </p>
        </Link>
        <Link
          href="/medications"
          className="rounded-xl bg-surface border border-hairline p-4 hover:border-control transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">
            {t.dashboard.statAntibiotics90d}
          </p>
          <p
            className={`text-2xl lg:text-3xl font-semibold tabular-nums mt-2 ${
              recentAntibiotics.length > 0
                ? 'text-amber-700 dark:text-amber-300'
                : 'text-ink'
            }`}
          >
            {recentAntibiotics.length}
          </p>
        </Link>
        <Link
          href="/labs"
          className="rounded-xl bg-surface border border-hairline p-4 hover:border-control transition-colors"
        >
          <p className="text-xs font-medium text-ink-muted">
            {t.dashboard.statLabTests}
          </p>
          <p className="text-2xl lg:text-3xl font-semibold tabular-nums mt-2 text-ink">
            {labRows.length}
          </p>
        </Link>
      </div>

      {/* Desktop 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Safety & Recent Antibiotic Guard + Lab Comparison */}
        <div className="lg:col-span-7 space-y-6">
          {/* Safety & Clash Alerts */}
          <section className="rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-accent-text" />
                <h2 className="text-base font-semibold text-ink">
                  {t.dashboard.alertsHeading}
                </h2>
              </div>
            </div>

            {allergyConflicts.length === 0 && clashes.length === 0 ? (
              <p className="text-sm text-ink-muted">{t.dashboard.noAlerts}</p>
            ) : (
              <div className="space-y-3">
                {allergyConflicts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-xl bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 p-3.5 space-y-1"
                  >
                    <p className="text-sm font-semibold text-red-900 dark:text-red-200">
                      {alert.medicationName} ({alert.genericName}) — {alert.allergen}
                    </p>
                    <p className="text-xs text-red-800 dark:text-red-300">
                      {lang === 'bn' ? alert.reasonBn : alert.reasonEn}
                    </p>
                  </div>
                ))}
                {clashes.map((clash) => (
                  <div
                    key={clash.id}
                    className={`rounded-xl border p-3.5 space-y-1 ${
                      clash.severity === 'high'
                        ? 'bg-red-50 dark:bg-red-950/45 border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60 text-amber-950 dark:text-amber-200'
                    }`}
                  >
                    <p className="text-sm font-semibold">
                      {lang === 'bn' ? clash.titleBn : clash.titleEn}
                    </p>
                    <p className="text-xs opacity-90">
                      {lang === 'bn' ? clash.detailBn : clash.detailEn}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Past Test Comparison Preview */}
          <section className="rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-accent-text" />
                <h2 className="text-base font-semibold text-ink">
                  {t.dashboard.labTrendsHeading}
                </h2>
              </div>
              <Link
                href="/labs"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline"
              >
                <span>{t.dashboard.viewAll}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {labRows.length === 0 ? (
              <p className="text-sm text-ink-muted">{t.labs.empty}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-left text-xs text-ink-muted">
                      <th className="py-2 pr-3 font-medium">{t.labs.testName}</th>
                      <th className="py-2 px-3 font-medium">{t.labs.previous}</th>
                      <th className="py-2 pl-3 font-medium text-right">
                        {t.labs.latest}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {labRows.slice(0, 5).map((row) => (
                      <tr key={row.testKey}>
                        <td className="py-2.5 pr-3">
                          <div className="font-medium text-ink">
                            {row.testName}
                          </div>
                          {row.refRangeText && (
                            <div className="text-xs text-ink-muted font-mono">
                              {t.labs.referenceRange}: {row.refRangeText}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs text-ink-muted tabular-nums">
                          {row.previous
                            ? `${row.previous.value_text}${row.unit ? ` ${row.unit}` : ''} (${row.previous.tested_at})`
                            : '—'}
                        </td>
                        <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                              row.latest.flag === 'high' ||
                              row.latest.flag === 'critical'
                                ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300'
                                : row.latest.flag === 'low'
                                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                                  : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300'
                            }`}
                          >
                            {row.latest.value_text}
                            {row.unit ? ` ${row.unit}` : ''}
                          </span>
                          <div className="text-[11px] text-ink-muted mt-0.5">
                            {row.latest.tested_at}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right 5 cols: Recent Antibiotic Guard + Recent Documents */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-700 dark:text-amber-400" />
              <h2 className="text-base font-semibold text-ink">
                {t.dashboard.recentAntibioticsHeading}
              </h2>
            </div>

            {recentAntibiotics.length === 0 ? (
              <p className="text-sm text-ink-muted">
                {t.dashboard.noAntibiotics}
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentAntibiotics.map((entry) => (
                  <div
                    key={entry.medication.id}
                    className="rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                        {entry.medication.brand_name} ({entry.medication.generic_name})
                      </span>
                      <span className="text-xs font-mono text-amber-900 dark:text-amber-300">
                        {entry.daysAgo === 0
                          ? t.common.today
                          : `${entry.daysAgo} ${t.common.daysAgo}`}
                      </span>
                    </div>
                    <p className="text-xs text-amber-900 dark:text-amber-200/90">
                      {[
                        entry.medication.dosage,
                        entry.medication.frequency_text,
                        entry.medication.duration_days
                          ? `${entry.medication.duration_days}d`
                          : null,
                        entry.medication.prescriber_clinic,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-surface border border-hairline p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-accent-text" />
                <h2 className="text-base font-semibold text-ink">
                  {t.dashboard.recentDocsHeading}
                </h2>
              </div>
              <Link
                href="/medications"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline"
              >
                <Pill className="w-3.5 h-3.5" />
                <span>{t.nav.medications}</span>
              </Link>
            </div>

            {documents.length === 0 ? (
              <p className="text-sm text-ink-muted">{t.dashboard.noDocs}</p>
            ) : (
              <div className="divide-y divide-hairline">
                {documents.map((doc) => {
                  const summary =
                    lang === 'bn'
                      ? doc.patient_summary_bn || doc.patient_summary_en
                      : doc.patient_summary_en || doc.patient_summary_bn;
                  return (
                    <div
                      key={doc.id}
                      className="py-3 first:pt-0 last:pb-0 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-ink capitalize">
                          {doc.doc_type.replace('_', ' ')}
                          {doc.clinic_name ? ` · ${doc.clinic_name}` : ''}
                        </span>
                        <span className="font-mono text-ink-muted">
                          {doc.visit_date || doc.created_at.slice(0, 10)}
                        </span>
                      </div>
                      {summary && (
                        <p className="text-xs text-ink-secondary leading-relaxed">
                          {summary}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
