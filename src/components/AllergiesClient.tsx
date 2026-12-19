'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, ShieldAlert } from 'lucide-react';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import { normalizeText, type AllergyRecord } from '@/lib/clinical/safety';

export function AllergiesClient({
  lang,
  userId,
  initialAllergies,
}: {
  lang: Language;
  userId: string;
  initialAllergies: AllergyRecord[];
}) {
  const t = getDictionary(lang);
  const router = useRouter();
  const [allergies, setAllergies] = useState<AllergyRecord[]>(initialAllergies);
  const [allergen, setAllergen] = useState('');
  const [reaction, setReaction] = useState('');
  const [severity, setSeverity] = useState<'mild' | 'moderate' | 'severe'>('severe');
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!allergen.trim()) return;
    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('allergies')
        .insert({
          user_id: userId,
          allergen: allergen.trim(),
          normalized_allergen: normalizeText(allergen),
          reaction: reaction.trim() || null,
          severity,
        })
        .select('*')
        .single();

      if (!error && data) {
        setAllergies((prev) => [data, ...prev]);
        setAllergen('');
        setReaction('');
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('allergies')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);
    if (!error) {
      setAllergies((prev) => prev.filter((a) => a.id !== id));
      router.refresh();
    }
  }

  const inputClasses =
    'h-10 px-3 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm';

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
          {t.allergies.title}
        </h1>
        <p className="text-sm text-ink-secondary mt-1">{t.allergies.subtitle}</p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-surface border border-hairline p-5 space-y-4"
      >
        <p className="text-sm font-semibold text-ink">{t.allergies.addLabel}</p>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            required
            placeholder={t.allergies.allergenPlaceholder}
            value={allergen}
            onChange={(e) => setAllergen(e.target.value)}
            className={`sm:col-span-2 ${inputClasses}`}
          />
          <input
            placeholder={t.allergies.reactionPlaceholder}
            value={reaction}
            onChange={(e) => setReaction(e.target.value)}
            className={inputClasses}
          />
          <select
            value={severity}
            onChange={(e) =>
              setSeverity(e.target.value as 'mild' | 'moderate' | 'severe')
            }
            className={inputClasses}
          >
            <option value="mild">{t.allergies.mild}</option>
            <option value="moderate">{t.allergies.moderate}</option>
            <option value="severe">{t.allergies.severe}</option>
          </select>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
          >
            {saving ? t.common.loading : t.allergies.addButton}
          </button>
        </div>
      </form>

      {allergies.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-hairline p-8 text-center text-sm text-ink-muted">
          {t.allergies.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {allergies.map((item) => (
            <div
              key={item.id}
              className="rounded-xl bg-surface border border-hairline p-4 flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400" />
                  <span className="font-semibold text-ink">{item.allergen}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                      item.severity === 'severe'
                        ? 'bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300'
                        : item.severity === 'moderate'
                          ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                    }`}
                  >
                    {item.severity}
                  </span>
                </div>
                {item.reaction && (
                  <p className="text-xs text-ink-secondary">{item.reaction}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="text-ink-muted hover:text-red-500 p-1"
                aria-label="Remove allergy"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
