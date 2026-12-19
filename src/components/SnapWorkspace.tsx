'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Upload,
  Sparkles,
  Check,
  Plus,
  Trash2,
  AlertCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { getDictionary, type Language } from '@/lib/i18n/dictionaries';
import { compressMedicalImage } from '@/lib/image/compress';
import { createClient } from '@/lib/supabase/client';
import type { ExtractionDraft } from '@/lib/gemini/extraction-schema';

interface SnapWorkspaceProps {
  lang: Language;
  userId: string;
  hasGeminiKey: boolean;
}

const EMPTY_DRAFT: ExtractionDraft = {
  doc_type: 'prescription',
  clinic_name: '',
  doctor_name: '',
  visit_or_test_date: new Date().toISOString().slice(0, 10),
  patient_summary_en: '',
  patient_summary_bn: '',
  medications: [],
  lab_results: [],
  warnings: [],
};

export function SnapWorkspace({
  lang,
  userId,
  hasGeminiKey,
}: SnapWorkspaceProps) {
  const t = getDictionary(lang);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ExtractionDraft>(EMPTY_DRAFT);
  const [hasDraft, setHasDraft] = useState<boolean>(false);
  const [dragOver, setDragOver] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileSelect(file: File) {
    setError(null);
    try {
      const { blob, previewUrl: url } = await compressMedicalImage(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(url);
      setCompressedBlob(blob);
      setDocumentId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to read image.');
    }
  }

  async function handleExtract() {
    if (!compressedBlob) return;
    setError(null);
    setExtracting(true);

    try {
      const supabase = createClient();
      const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

      const { error: uploadErr } = await supabase.storage
        .from('medical-docs')
        .upload(filePath, compressedBlob, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploadErr) {
        throw new Error(uploadErr.message);
      }

      const { data: docRow, error: insertErr } = await supabase
        .from('medical_documents')
        .insert({
          user_id: userId,
          storage_path: filePath,
          status: 'uploaded',
        })
        .select('id')
        .single();

      if (insertErr || !docRow) {
        throw new Error(
          insertErr?.message ?? 'Failed to register uploaded document.'
        );
      }

      setDocumentId(docRow.id);

      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: docRow.id }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data?.code === 'GEMINI_KEY_MISSING') {
          setHasDraft(true);
          setDraft({
            ...EMPTY_DRAFT,
            warnings: [t.snap.geminiKeyMissing],
          });
          return;
        }
        throw new Error(data?.error || 'Extraction failed');
      }

      setDraft(data.draft);
      setHasDraft(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
    } finally {
      setExtracting(false);
    }
  }

  async function handleConfirmSave() {
    setError(null);
    setSaving(true);
    try {
      const response = await fetch('/api/documents/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentId,
          ...draft,
          clinic_name: draft.clinic_name || null,
          doctor_name: draft.doctor_name || null,
          visit_or_test_date: draft.visit_or_test_date || null,
          patient_summary_en: draft.patient_summary_en || null,
          patient_summary_bn: draft.patient_summary_bn || null,
        }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result?.error || 'Failed to save record.');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save record.');
    } finally {
      setSaving(false);
    }
  }

  function addEmptyMedication() {
    setHasDraft(true);
    setDraft((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        {
          brand_name: '',
          generic_name: '',
          drug_class: null,
          is_antibiotic: false,
          dosage: '',
          frequency_text: '1+0+1',
          duration_days: 7,
          instructions_plain_en: null,
          instructions_plain_bn: null,
          confidence: 'medium',
          needs_review: true,
        },
      ],
    }));
  }

  function addEmptyLab() {
    setHasDraft(true);
    setDraft((prev) => ({
      ...prev,
      lab_results: [
        ...prev.lab_results,
        {
          test_key: '',
          test_name: '',
          value_numeric: null,
          value_text: '',
          unit: '',
          ref_low: null,
          ref_high: null,
          flag: 'normal',
          confidence: 'medium',
          needs_review: true,
        },
      ],
    }));
  }

  const inputClasses =
    'h-9 px-2.5 rounded-lg border border-control bg-surface text-ink placeholder:text-ink-muted text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl lg:text-3xl font-semibold tracking-tight text-ink">
            {t.snap.title}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">{t.snap.subtitle}</p>
        </div>
        {!hasDraft && (
          <button
            type="button"
            onClick={() => {
              setHasDraft(true);
            }}
            className="self-start sm:self-auto h-9 px-3.5 rounded-lg border border-control bg-surface hover:bg-raised text-xs font-medium text-ink transition-colors"
          >
            + {t.medications.addManual}
          </button>
        )}
      </div>

      {!hasGeminiKey && (
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-4 py-3 text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
          <span>{t.snap.geminiKeyMissing}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 dark:bg-red-950/45 border border-red-200 dark:border-red-900/60 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      {/* Split-screen on PC (left photo viewer, right review editor); stacked on mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Drag-and-drop upload + Zoomable photo viewer */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-6">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className={`rounded-2xl border-2 border-dashed bg-surface p-5 transition-colors ${
              dragOver
                ? 'border-[#0f766e] bg-[#0f766e]/10'
                : 'border-control hover:border-ink-muted'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileSelect(file);
              }}
            />

            {!previewUrl ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-11 h-11 rounded-xl bg-[#0f766e]/15 text-accent-text flex items-center justify-center mx-auto">
                  <Upload className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-ink">
                    {t.snap.dropzoneTitle}
                  </p>
                  <p className="text-xs text-ink-muted max-w-xs mx-auto">
                    {t.snap.dropzoneHint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
                >
                  {t.snap.choosePhoto}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-medium text-accent-text hover:underline"
                  >
                    {t.snap.choosePhoto}
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomed((z) => !z)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-secondary hover:text-ink"
                  >
                    {zoomed ? (
                      <ZoomOut className="w-3.5 h-3.5" />
                    ) : (
                      <ZoomIn className="w-3.5 h-3.5" />
                    )}
                    <span>{zoomed ? 'Fit' : 'Zoom'}</span>
                  </button>
                </div>

                <div className="rounded-xl border border-hairline bg-raised overflow-auto max-h-[480px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Uploaded medical document preview"
                    className={`w-full object-contain transition-transform ${
                      zoomed
                        ? 'scale-150 origin-top-left cursor-zoom-out'
                        : 'cursor-zoom-in'
                    }`}
                    onClick={() => setZoomed((z) => !z)}
                  />
                </div>

                <button
                  type="button"
                  disabled={extracting}
                  onClick={handleExtract}
                  className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {extracting ? t.snap.extracting : t.snap.extractButton}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Review & Confirm Editor */}
        <div className="lg:col-span-7">
          {!hasDraft ? (
            <div className="rounded-2xl bg-surface border border-hairline p-8 text-center space-y-2 text-ink-muted">
              <p className="text-sm font-medium text-ink">
                {t.snap.reviewTitle}
              </p>
              <p className="text-xs max-w-md mx-auto">
                {t.snap.reviewSubtitle}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-surface border border-hairline p-5 sm:p-6 space-y-6">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  {t.snap.reviewTitle}
                </h2>
                <p className="text-xs text-ink-muted mt-0.5">
                  {t.snap.reviewSubtitle}
                </p>
              </div>

              {draft.warnings.length > 0 && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                    {t.snap.warningsLabel}
                  </p>
                  <ul className="list-disc pl-4 text-xs text-amber-900 dark:text-amber-200/90 space-y-0.5">
                    {draft.warnings.map((w, idx) => (
                      <li key={idx}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Document Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-ink-secondary">
                    {t.snap.docTypeLabel}
                  </label>
                  <select
                    value={draft.doc_type}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        doc_type: e.target.value as ExtractionDraft['doc_type'],
                      }))
                    }
                    className={`w-full ${inputClasses}`}
                  >
                    <option value="prescription">Prescription</option>
                    <option value="lab_report">Lab Report</option>
                    <option value="discharge_summary">Discharge Summary</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-ink-secondary">
                    {t.snap.dateLabel}
                  </label>
                  <input
                    type="date"
                    value={draft.visit_or_test_date ?? ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        visit_or_test_date: e.target.value || null,
                      }))
                    }
                    className={`w-full ${inputClasses}`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-ink-secondary">
                    {t.snap.clinicLabel}
                  </label>
                  <input
                    type="text"
                    value={draft.clinic_name ?? ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        clinic_name: e.target.value,
                      }))
                    }
                    placeholder="Square Hospital / Upazila Health Complex"
                    className={`w-full ${inputClasses}`}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-ink-secondary">
                    {t.snap.doctorLabel}
                  </label>
                  <input
                    type="text"
                    value={draft.doctor_name ?? ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        doctor_name: e.target.value,
                      }))
                    }
                    placeholder="Dr. ..."
                    className={`w-full ${inputClasses}`}
                  />
                </div>
              </div>

              {/* Plain-Language Summary */}
              {(draft.patient_summary_en || draft.patient_summary_bn) && (
                <div className="rounded-xl bg-raised/60 border border-hairline p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-accent-text">
                    {t.snap.plainSummaryLabel}
                  </p>
                  <p className="text-sm text-ink leading-relaxed">
                    {lang === 'bn'
                      ? draft.patient_summary_bn || draft.patient_summary_en
                      : draft.patient_summary_en || draft.patient_summary_bn}
                  </p>
                </div>
              )}

              {/* Medications Editor */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">
                    {t.snap.medicationsLabel} ({draft.medications.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addEmptyMedication}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.snap.addMedRow}</span>
                  </button>
                </div>

                {draft.medications.map((med, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 space-y-3 ${
                      med.needs_review
                        ? 'border-amber-300 dark:border-amber-700/60 bg-amber-50/40 dark:bg-amber-950/25'
                        : 'border-hairline bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {med.needs_review && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-medium">
                            {t.snap.needsReviewBadge}
                          </span>
                        )}
                        <label className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary">
                          <input
                            type="checkbox"
                            checked={med.is_antibiotic}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setDraft((prev) => ({
                                ...prev,
                                medications: prev.medications.map((item, i) =>
                                  i === idx
                                    ? { ...item, is_antibiotic: checked }
                                    : item
                                ),
                              }));
                            }}
                            className="rounded border-control text-[#0f766e]"
                          />
                          <span>{t.snap.antibioticLabel}</span>
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.filter(
                              (_, i) => i !== idx
                            ),
                          }))
                        }
                        className="text-ink-muted hover:text-red-500 p-1"
                        aria-label="Remove medication"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                      <input
                        type="text"
                        placeholder={t.medications.brandName}
                        value={med.brand_name}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.map((item, i) =>
                              i === idx
                                ? { ...item, brand_name: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                      <input
                        type="text"
                        placeholder={t.medications.genericName}
                        value={med.generic_name}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.map((item, i) =>
                              i === idx
                                ? { ...item, generic_name: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                      <input
                        type="text"
                        placeholder={t.medications.dosage}
                        value={med.dosage ?? ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.map((item, i) =>
                              i === idx
                                ? { ...item, dosage: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                      <input
                        type="text"
                        placeholder={t.medications.frequency}
                        value={med.frequency_text ?? ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.map((item, i) =>
                              i === idx
                                ? { ...item, frequency_text: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder={t.medications.durationDays}
                        value={med.duration_days ?? ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            medications: prev.medications.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    duration_days: e.target.value
                                      ? Number(e.target.value)
                                      : null,
                                  }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Lab Results Editor */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">
                    {t.snap.labsLabel} ({draft.lab_results.length})
                  </h3>
                  <button
                    type="button"
                    onClick={addEmptyLab}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.snap.addLabRow}</span>
                  </button>
                </div>

                {draft.lab_results.map((lab, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-hairline bg-surface p-3.5 space-y-2.5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center">
                      <input
                        type="text"
                        placeholder={t.labs.testName}
                        value={lab.test_name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            lab_results: prev.lab_results.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    test_name: name,
                                    test_key:
                                      item.test_key ||
                                      name
                                        .toLowerCase()
                                        .replace(/[^a-z0-9]+/g, '_')
                                        .replace(/^_|_$/g, ''),
                                  }
                                : item
                            ),
                          }));
                        }}
                        className={`sm:col-span-2 ${inputClasses}`}
                      />
                      <input
                        type="text"
                        placeholder={t.labs.value}
                        value={lab.value_text}
                        onChange={(e) => {
                          const val = e.target.value;
                          const num = Number(val);
                          setDraft((prev) => ({
                            ...prev,
                            lab_results: prev.lab_results.map((item, i) =>
                              i === idx
                                ? {
                                    ...item,
                                    value_text: val,
                                    value_numeric:
                                      val.trim() !== '' && !Number.isNaN(num)
                                        ? num
                                        : null,
                                  }
                                : item
                            ),
                          }));
                        }}
                        className={`${inputClasses} font-mono`}
                      />
                      <input
                        type="text"
                        placeholder={t.labs.unit}
                        value={lab.unit ?? ''}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            lab_results: prev.lab_results.map((item, i) =>
                              i === idx
                                ? { ...item, unit: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClasses}
                      />
                      <div className="flex items-center gap-1.5">
                        <select
                          value={lab.flag}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              lab_results: prev.lab_results.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      flag: e.target.value as
                                        | 'low'
                                        | 'normal'
                                        | 'high'
                                        | 'critical',
                                    }
                                  : item
                              ),
                            }))
                          }
                          className="w-full h-9 px-2 rounded-lg border border-control bg-surface text-ink text-xs"
                        >
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                          <option value="low">Low</option>
                          <option value="critical">Critical</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              lab_results: prev.lab_results.filter(
                                (_, i) => i !== idx
                              ),
                            }))
                          }
                          className="text-ink-muted hover:text-red-500 p-1"
                          aria-label="Remove lab test"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleConfirmSave}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-white text-sm font-medium transition-colors"
                >
                  <Check className="w-4 h-4" />
                  <span>{saving ? t.snap.saving : t.snap.saveRecord}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
