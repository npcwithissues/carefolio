'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';

interface ProfileData {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  sex: string | null;
  blood_group: string | null;
  phone: string | null;
  emergency_contact: string | null;
}

export function ProfileClient({
  lang,
  profile,
}: {
  lang: Language;
  profile: ProfileData;
}) {
  const t = getDictionary(lang);
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name || '');
  const [dob, setDob] = useState(profile.date_of_birth || '');
  const [sex, setSex] = useState(profile.sex || '');
  const [bloodGroup, setBloodGroup] = useState(profile.blood_group || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(
    profile.emergency_contact || ''
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('patients')
        .update({
          full_name: fullName.trim(),
          date_of_birth: dob || null,
          sex: sex || null,
          blood_group: bloodGroup || null,
          phone: phone.trim() || null,
          emergency_contact: emergencyContact.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (!error) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const inputClasses =
    'w-full h-10 px-3 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm';

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
          {t.nav.profile}
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-surface border border-hairline p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-ink-secondary">
              {t.auth.fullName}
            </label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.doctorView.dob}
            </label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.doctorView.bloodGroup}
            </label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className={inputClasses}
            >
              <option value="">—</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.doctorView.sex}
            </label>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value)}
              className={inputClasses}
            >
              <option value="">—</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink-secondary">
              {t.auth.phone}
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+880 17XX-XXXXXX"
              className={inputClasses}
            />
          </div>

          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-medium text-ink-secondary">
              Emergency contact
            </label>
            <input
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Name & mobile number"
              className={inputClasses}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Saved
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
          >
            {saving ? t.common.loading : t.common.save}
          </button>
        </div>
      </form>
    </div>
  );
}
