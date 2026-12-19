'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import { buildLabComparison, type LabResultRecord } from '@/lib/clinical/safety';

export function LabsClient({
  lang,
  userId,
  initialLabs,
}: {
  lang: Language;
  userId: string;
  initialLabs: LabResultRecord[];
}) {
  const t = getDictionary(lang);
  const router = useRouter();
  const [labs, setLabs] = useState<LabResultRecord[]>(initialLabs);
  const [showAdd, setShowAdd] = useState(false);

  const [testName, setTestName] = useState('');
  const [valueText, setValueText] = useState('');
  const [unit, setUnit] = useState('');
  const [flag, setFlag] = useState<'low' | 'normal' | 'high' | 'critical'>('normal');
  const [testedAt, setTestedAt] = useState(new Date().toISOString().slice(0, 10));
  const [labName, setLabName] = useState('');
  const [saving, setSaving] = useState(false);

  const comparisons = buildLabComparison(labs);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const numeric = Number(valueText);
      const testKey = testName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_|_$/g, '');

      const { data, error } = await supabase
        .from('lab_results')
        .insert({
          user_id: userId,
          test_key: testKey || 'lab_test',
          test_name: testName.trim(),
          value_numeric:
            valueText.trim() !== '' && !Number.isNaN(numeric) ? numeric : null,
          value_text: valueText.trim(),
          unit: unit.trim() || null,
          flag,
          tested_at: testedAt,
          lab_name: labName.trim() || null,
        })
        .select('*')
        .single();

      if (!error && data) {
        setLabs((prev) => [data, ...prev]);
        setTestName('');
        setValueText('');
        setUnit('');
        setLabName('');
        setShowAdd(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('lab_results')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (!error) {
      setLabs((prev) => prev.filter((l) => l.id !== id));
      router.refresh();
    }
  }

  const inputClasses =
    'h-9 px-3 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
            {t.labs.title}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">{t.labs.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{t.labs.addManual}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl bg-surface border border-hairline p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <input
              required
              placeholder={t.labs.testName}
              value={testName}
              onChange={(e) => setTestName(e.target.value)}
              className={`lg:col-span-2 ${inputClasses}`}
            />
            <input
              required
              placeholder={t.labs.value}
              value={valueText}
              onChange={(e) => setValueText(e.target.value)}
              className={`${inputClasses} font-mono`}
            />
            <input
              placeholder={t.labs.unit}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={inputClasses}
            />
            <select
              value={flag}
              onChange={(e) =>
                setFlag(e.target.value as 'low' | 'normal' | 'high' | 'critical')
              }
              className="h-9 px-2.5 rounded-lg border border-control bg-surface text-ink text-sm"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="low">Low</option>
              <option value="critical">Critical</option>
            </select>
            <input
              type="date"
              value={testedAt}
              onChange={(e) => setTestedAt(e.target.value)}
              className={inputClasses}
            />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              placeholder={t.labs.labName}
              value={labName}
              onChange={(e) => setLabName(e.target.value)}
              className={`${inputClasses} sm:w-72`}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-9 px-4 rounded-lg border border-control bg-surface hover:bg-raised text-ink text-sm transition-colors"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="h-9 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
              >
                {saving ? t.common.loading : t.common.save}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Side-by-Side Comparison Matrix */}
      <section className="rounded-2xl bg-surface border border-hairline overflow-hidden">
        <div className="px-5 py-3.5 border-b border-hairline">
          <h2 className="text-base font-semibold text-ink">
            {t.labs.comparisonTitle}
          </h2>
        </div>

        {comparisons.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            {t.labs.empty}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-raised/60 border-b border-hairline text-left text-xs text-ink-muted">
                  <th className="py-3 px-4 font-medium">{t.labs.testName}</th>
                  <th className="py-3 px-4 font-medium">{t.labs.latest}</th>
                  <th className="py-3 px-4 font-medium">{t.labs.previous}</th>
                  <th className="py-3 px-4 font-medium">{t.labs.older}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {comparisons.map((row) => (
                  <tr key={row.testKey}>
                    <td className="py-3 px-4">
                      <div className="font-medium text-ink">{row.testName}</div>
                      {row.refRangeText && (
                        <div className="text-xs text-ink-muted font-mono">
                          {t.labs.referenceRange}: {row.refRangeText}
                        </div>
                      )}
                    </td>
                    {[0, 1, 2].map((colIdx) => {
                      const entry = row.entries[colIdx];
                      if (!entry) {
                        return (
                          <td
                            key={colIdx}
                            className="py-3 px-4 text-xs text-ink-muted"
                          >
                            —
                          </td>
                        );
                      }
                      const badgeClass =
                        entry.flag === 'high' || entry.flag === 'critical'
                          ? 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-300'
                          : entry.flag === 'low'
                            ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                            : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300';
                      return (
                        <td key={colIdx} className="py-3 px-4 tabular-nums">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded font-mono text-xs font-medium ${badgeClass}`}
                          >
                            {entry.value_text}
                            {row.unit ? ` ${row.unit}` : ''}
                          </span>
                          <div className="text-[11px] text-ink-muted font-mono mt-0.5">
                            {entry.tested_at}
                            {entry.lab_name ? ` · ${entry.lab_name}` : ''}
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

      {/* Raw Log with Delete Control */}
      {labs.length > 0 && (
        <section className="rounded-2xl bg-surface border border-hairline overflow-hidden">
          <div className="divide-y divide-hairline">
            {labs.map((l) => (
              <div
                key={l.id}
                className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <span className="font-medium text-ink">{l.test_name}</span>
                  <span className="ml-2 font-mono text-xs text-ink-secondary">
                    {l.value_text} {l.unit || ''}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-ink-muted">
                    {l.tested_at}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(l.id)}
                    className="text-ink-muted hover:text-red-500 p-1"
                    aria-label="Delete lab entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
