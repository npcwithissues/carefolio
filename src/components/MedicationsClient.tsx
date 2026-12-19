'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import type { MedicationRecord } from '@/lib/clinical/safety';

export function MedicationsClient({
  lang,
  userId,
  initialMeds,
}: {
  lang: Language;
  userId: string;
  initialMeds: MedicationRecord[];
}) {
  const t = getDictionary(lang);
  const router = useRouter();
  const [meds, setMeds] = useState<MedicationRecord[]>(initialMeds);
  const [showAdd, setShowAdd] = useState(false);

  const [brandName, setBrandName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequencyText, setFrequencyText] = useState('1+0+1');
  const [durationDays, setDurationDays] = useState('7');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [clinic, setClinic] = useState('');
  const [isAntibiotic, setIsAntibiotic] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const days = durationDays ? Number(durationDays) : null;
      const endDate =
        days && days > 0
          ? new Date(
              Date.parse(`${startDate}T00:00:00Z`) + (days - 1) * 86_400_000
            )
              .toISOString()
              .slice(0, 10)
          : null;

      const { data, error } = await supabase
        .from('medications')
        .insert({
          user_id: userId,
          brand_name: brandName.trim(),
          generic_name: genericName.trim().toLowerCase(),
          is_antibiotic: isAntibiotic,
          dosage: dosage.trim() || null,
          frequency_text: frequencyText.trim() || null,
          duration_days: days,
          start_date: startDate,
          end_date: endDate,
          prescriber_clinic: clinic.trim() || null,
          status: 'active',
        })
        .select('*')
        .single();

      if (!error && data) {
        setMeds((prev) => [data, ...prev]);
        setBrandName('');
        setGenericName('');
        setDosage('');
        setClinic('');
        setIsAntibiotic(false);
        setShowAdd(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id: string, status: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('medications')
      .update({ status })
      .eq('id', id)
      .eq('user_id', userId);
    if (!error) {
      setMeds((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      router.refresh();
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('medications')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (!error) {
      setMeds((prev) => prev.filter((m) => m.id !== id));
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
            {t.medications.title}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            {t.medications.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>{t.medications.addManual}</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl bg-surface border border-hairline p-5 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              placeholder={t.medications.brandName}
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className={inputClasses}
            />
            <input
              required
              placeholder={t.medications.genericName}
              value={genericName}
              onChange={(e) => setGenericName(e.target.value)}
              className={inputClasses}
            />
            <input
              placeholder={t.medications.dosage}
              value={dosage}
              onChange={(e) => setDosage(e.target.value)}
              className={inputClasses}
            />
            <input
              placeholder={t.medications.frequency}
              value={frequencyText}
              onChange={(e) => setFrequencyText(e.target.value)}
              className={inputClasses}
            />
            <input
              type="number"
              min={1}
              placeholder={t.medications.durationDays}
              value={durationDays}
              onChange={(e) => setDurationDays(e.target.value)}
              className={inputClasses}
            />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className={inputClasses}
            />
            <input
              placeholder={t.medications.clinic}
              value={clinic}
              onChange={(e) => setClinic(e.target.value)}
              className={inputClasses}
            />
            <label className="inline-flex items-center gap-2 text-sm text-ink px-1">
              <input
                type="checkbox"
                checked={isAntibiotic}
                onChange={(e) => setIsAntibiotic(e.target.checked)}
                className="rounded border-control text-[#0f766e]"
              />
              <span>{t.medications.antibioticBadge}</span>
            </label>
          </div>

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
        </form>
      )}

      {meds.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-hairline p-8 text-center text-sm text-ink-muted">
          {t.medications.empty}
        </div>
      ) : (
        <div className="rounded-2xl bg-surface border border-hairline overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-raised/60 border-b border-hairline text-left text-xs text-ink-muted">
                  <th className="py-3 px-4 font-medium">
                    {t.medications.brandName} / {t.medications.genericName}
                  </th>
                  <th className="py-3 px-4 font-medium">{t.medications.dosage}</th>
                  <th className="py-3 px-4 font-medium">
                    {t.medications.frequency}
                  </th>
                  <th className="py-3 px-4 font-medium">
                    {t.medications.startDate}
                  </th>
                  <th className="py-3 px-4 font-medium">{t.medications.clinic}</th>
                  <th className="py-3 px-4 font-medium">{t.medications.status}</th>
                  <th className="py-3 px-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {meds.map((med) => (
                  <tr
                    key={med.id}
                    className="hover:bg-raised/40 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-ink">
                          {med.brand_name}
                        </span>
                        {med.is_antibiotic && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-medium">
                            {t.medications.antibioticBadge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-ink-muted">
                        {med.generic_name}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-ink-secondary">
                      {med.dosage || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-secondary">
                      {[
                        med.frequency_text,
                        med.duration_days ? `${med.duration_days}d` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || '—'}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-secondary">
                      {med.start_date}
                    </td>
                    <td className="py-3 px-4 text-xs text-ink-secondary">
                      {med.prescriber_clinic || '—'}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={med.status}
                        onChange={(e) =>
                          handleStatusChange(med.id, e.target.value)
                        }
                        className="h-8 px-2 rounded-md border border-control bg-surface text-ink text-xs"
                      >
                        <option value="active">{t.medications.active}</option>
                        <option value="completed">
                          {t.medications.completed}
                        </option>
                        <option value="stopped">{t.medications.stopped}</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(med.id)}
                        className="text-ink-muted hover:text-red-500 p-1"
                        aria-label="Delete medication"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
