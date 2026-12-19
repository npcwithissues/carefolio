import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

const ConfirmMedicationSchema = z.object({
  brand_name: z.string().min(1),
  generic_name: z.string().min(1),
  drug_class: z.string().nullable().optional().default(null),
  is_antibiotic: z.boolean().default(false),
  dosage: z.string().nullable().optional().default(null),
  frequency_text: z.string().nullable().optional().default(null),
  duration_days: z.number().int().positive().nullable().optional().default(null),
  instructions_plain_en: z.string().nullable().optional().default(null),
  instructions_plain_bn: z.string().nullable().optional().default(null),
});

const ConfirmLabSchema = z.object({
  test_key: z.string().min(1),
  test_name: z.string().min(1),
  value_numeric: z.number().nullable().optional().default(null),
  value_text: z.string().min(1),
  unit: z.string().nullable().optional().default(null),
  ref_low: z.number().nullable().optional().default(null),
  ref_high: z.number().nullable().optional().default(null),
  flag: z.enum(['low', 'normal', 'high', 'critical']).default('normal'),
});

const ConfirmDocumentSchema = z.object({
  documentId: z.string().uuid().nullable().optional().default(null),
  doc_type: z
    .enum(['prescription', 'lab_report', 'discharge_summary', 'other'])
    .default('prescription'),
  clinic_name: z.string().nullable().optional().default(null),
  doctor_name: z.string().nullable().optional().default(null),
  visit_or_test_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .default(null),
  patient_summary_en: z.string().nullable().optional().default(null),
  patient_summary_bn: z.string().nullable().optional().default(null),
  medications: z.array(ConfirmMedicationSchema).default([]),
  lab_results: z.array(ConfirmLabSchema).default([]),
});

function computeEndDate(startDate: string, durationDays: number | null): string | null {
  if (!durationDays || durationDays <= 0) return null;
  const ms = Date.parse(`${startDate}T00:00:00Z`);
  if (Number.isNaN(ms)) return null;
  const endMs = ms + (durationDays - 1) * 86_400_000;
  return new Date(endMs).toISOString().slice(0, 10);
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const userId = await getAuthenticatedUserId(supabase);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const payload = ConfirmDocumentSchema.parse(body);

    const effectiveDate =
      payload.visit_or_test_date ?? new Date().toISOString().slice(0, 10);

    let confirmedDocId = payload.documentId;

    if (confirmedDocId) {
      const { error: updateErr } = await supabase
        .from('medical_documents')
        .update({
          doc_type: payload.doc_type,
          clinic_name: payload.clinic_name,
          doctor_name: payload.doctor_name,
          visit_date: effectiveDate,
          patient_summary_en: payload.patient_summary_en,
          patient_summary_bn: payload.patient_summary_bn,
          status: 'confirmed',
          confirmed_at: new Date().toISOString(),
        })
        .eq('id', confirmedDocId)
        .eq('user_id', userId);

      if (updateErr) {
        return NextResponse.json({ error: updateErr.message }, { status: 500 });
      }
    } else if (payload.medications.length > 0 || payload.lab_results.length > 0) {
      const { data: insertedDoc, error: insertDocErr } = await supabase
        .from('medical_documents')
        .insert({
          user_id: userId,
          doc_type: payload.doc_type,
          storage_path: 'manual-entry',
          clinic_name: payload.clinic_name,
          doctor_name: payload.doctor_name,
          visit_date: effectiveDate,
          patient_summary_en: payload.patient_summary_en,
          patient_summary_bn: payload.patient_summary_bn,
          status: 'confirmed',
          confirmed_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (insertDocErr) {
        return NextResponse.json(
          { error: insertDocErr.message },
          { status: 500 }
        );
      }
      confirmedDocId = insertedDoc.id;
    }

    if (payload.medications.length > 0) {
      const medRows = payload.medications.map((med) => ({
        user_id: userId,
        document_id: confirmedDocId,
        brand_name: med.brand_name.trim(),
        generic_name: med.generic_name.trim().toLowerCase(),
        drug_class: med.drug_class,
        is_antibiotic: med.is_antibiotic,
        dosage: med.dosage,
        frequency_text: med.frequency_text,
        duration_days: med.duration_days,
        start_date: effectiveDate,
        end_date: computeEndDate(effectiveDate, med.duration_days),
        prescriber_clinic: payload.clinic_name,
        status: 'active',
        instructions_plain_en: med.instructions_plain_en,
        instructions_plain_bn: med.instructions_plain_bn,
      }));

      const { error: medErr } = await supabase
        .from('medications')
        .insert(medRows);
      if (medErr) {
        return NextResponse.json({ error: medErr.message }, { status: 500 });
      }
    }

    if (payload.lab_results.length > 0) {
      const labRows = payload.lab_results.map((lab) => ({
        user_id: userId,
        document_id: confirmedDocId,
        test_key: lab.test_key.trim().toLowerCase().replace(/\s+/g, '_'),
        test_name: lab.test_name.trim(),
        value_numeric: lab.value_numeric,
        value_text: lab.value_text.trim(),
        unit: lab.unit,
        ref_low: lab.ref_low,
        ref_high: lab.ref_high,
        flag: lab.flag,
        tested_at: effectiveDate,
        lab_name: payload.clinic_name,
      }));

      const { error: labErr } = await supabase
        .from('lab_results')
        .insert(labRows);
      if (labErr) {
        return NextResponse.json({ error: labErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      ok: true,
      documentId: confirmedDocId,
      savedMedications: payload.medications.length,
      savedLabs: payload.lab_results.length,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Save failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
