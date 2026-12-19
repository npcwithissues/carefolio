import { describe, expect, it } from 'vitest';
import { ExtractionDraftSchema } from '../extraction-schema';

describe('ExtractionDraftSchema', () => {
  it('parses a valid prescription extraction draft', () => {
    const sample = {
      doc_type: 'prescription',
      clinic_name: 'Popular Medical Centre',
      doctor_name: 'Dr. Rahman',
      visit_or_test_date: '2026-12-10',
      patient_summary_en: 'Prescription for throat infection and fever.',
      patient_summary_bn: 'গলা ব্যথা ও জ্বরের জন্য প্রেসক্রিপশন।',
      medications: [
        {
          brand_name: 'Azith 500',
          generic_name: 'azithromycin',
          drug_class: 'Macrolide antibiotic',
          is_antibiotic: true,
          dosage: '500 mg',
          frequency_text: '1+0+0',
          duration_days: 5,
          instructions_plain_en: 'Take 1 tablet daily for 5 days.',
          instructions_plain_bn: 'প্রতিদিন ১টি করে ৫ দিন খান।',
          confidence: 'high',
          needs_review: false,
        },
      ],
      lab_results: [],
      warnings: [],
    };

    const parsed = ExtractionDraftSchema.parse(sample);
    expect(parsed.medications).toHaveLength(1);
    expect(parsed.medications[0].is_antibiotic).toBe(true);
  });

  it('rejects invalid date formats or unknown doc types', () => {
    expect(() =>
      ExtractionDraftSchema.parse({
        doc_type: 'unknown_kind',
        visit_or_test_date: '10/12/2026',
        patient_summary_en: 'Summary',
        patient_summary_bn: 'সারসংক্ষেপ',
      })
    ).toThrow();
  });
});
