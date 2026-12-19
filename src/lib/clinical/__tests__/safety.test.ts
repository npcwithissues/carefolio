import { describe, expect, it } from 'vitest';
import {
  buildLabComparison,
  detectAllergyConflicts,
  detectMedicineClashes,
  getRecentAntibiotics,
  type AllergyRecord,
  type LabResultRecord,
  type MedicationRecord,
} from '../safety';

function makeMed(overrides: Partial<MedicationRecord>): MedicationRecord {
  return {
    id: 'med-1',
    brand_name: 'Seclo 20',
    generic_name: 'omeprazole',
    drug_class: 'PPI',
    is_antibiotic: false,
    dosage: '20 mg',
    frequency_text: '1+0+1',
    duration_days: 14,
    start_date: '2026-12-01',
    end_date: null,
    prescriber_clinic: 'Dhaka Clinic',
    status: 'active',
    ...overrides,
  };
}

describe('getRecentAntibiotics', () => {
  const refDate = new Date('2026-12-17T00:00:00Z');

  it('categorizes 0-30 days and 31-90 days windows and excludes >90 days', () => {
    const meds: MedicationRecord[] = [
      makeMed({
        id: 'abx-recent',
        brand_name: 'Azith 500',
        generic_name: 'azithromycin',
        is_antibiotic: true,
        start_date: '2026-12-05',
      }),
      makeMed({
        id: 'abx-mid',
        brand_name: 'Cef-3',
        generic_name: 'cefixime',
        is_antibiotic: true,
        start_date: '2026-10-15',
      }),
      makeMed({
        id: 'abx-old',
        brand_name: 'Ciprocin',
        generic_name: 'ciprofloxacin',
        is_antibiotic: true,
        start_date: '2026-08-01',
      }),
      makeMed({
        id: 'non-abx',
        brand_name: 'Napa',
        generic_name: 'paracetamol',
        is_antibiotic: false,
        start_date: '2026-12-10',
      }),
    ];

    const alerts = getRecentAntibiotics(meds, refDate);
    expect(alerts).toHaveLength(2);
    expect(alerts[0].medication.id).toBe('abx-recent');
    expect(alerts[0].window).toBe('last_30_days');
    expect(alerts[1].medication.id).toBe('abx-mid');
    expect(alerts[1].window).toBe('days_31_to_90');
  });
});

describe('detectAllergyConflicts', () => {
  it('flags penicillin family matches and cephalosporin cross-sensitivity', () => {
    const allergies: AllergyRecord[] = [
      {
        id: 'alg-1',
        allergen: 'Penicillin',
        normalized_allergen: 'penicillin',
        reaction: 'Hives',
        severity: 'severe',
      },
    ];

    const meds: MedicationRecord[] = [
      makeMed({
        id: 'm-amox',
        brand_name: 'Moxacil 500',
        generic_name: 'amoxicillin',
        is_antibiotic: true,
      }),
      makeMed({
        id: 'm-cefix',
        brand_name: 'Cef-3',
        generic_name: 'cefixime',
        is_antibiotic: true,
      }),
      makeMed({
        id: 'm-safe',
        brand_name: 'Napa',
        generic_name: 'paracetamol',
      }),
    ];

    const alerts = detectAllergyConflicts(meds, allergies);
    expect(alerts).toHaveLength(2);
    expect(alerts.find((a) => a.genericName === 'amoxicillin')?.severity).toBe('high');
    expect(alerts.find((a) => a.genericName === 'cefixime')?.severity).toBe('moderate');
  });
});

describe('detectMedicineClashes', () => {
  it('detects duplicate generics across different Bangladesh brand names', () => {
    const meds: MedicationRecord[] = [
      makeMed({ id: 'm1', brand_name: 'Seclo 20', generic_name: 'omeprazole' }),
      makeMed({ id: 'm2', brand_name: 'Losectil 20', generic_name: 'omeprazole' }),
    ];

    const clashes = detectMedicineClashes(meds);
    expect(clashes.some((c) => c.type === 'duplicate_generic')).toBe(true);
  });

  it('detects curated drug interactions such as Azithromycin + Domperidone', () => {
    const meds: MedicationRecord[] = [
      makeMed({
        id: 'm1',
        brand_name: 'Azith 500',
        generic_name: 'azithromycin',
        is_antibiotic: true,
      }),
      makeMed({
        id: 'm2',
        brand_name: 'Motigut',
        generic_name: 'domperidone',
      }),
    ];

    const clashes = detectMedicineClashes(meds);
    expect(clashes.some((c) => c.id === 'interaction:macrolide-qt')).toBe(true);
  });
});

describe('buildLabComparison', () => {
  it('groups repeated tests chronologically and calculates numeric delta', () => {
    const labs: LabResultRecord[] = [
      {
        id: 'l1',
        test_key: 'hba1c',
        test_name: 'HbA1c',
        value_numeric: 7.4,
        value_text: '7.4',
        unit: '%',
        ref_low: 4.0,
        ref_high: 5.6,
        flag: 'high',
        tested_at: '2026-09-01',
        lab_name: 'Popular Diagnostic',
      },
      {
        id: 'l2',
        test_key: 'hba1c',
        test_name: 'HbA1c',
        value_numeric: 6.8,
        value_text: '6.8',
        unit: '%',
        ref_low: 4.0,
        ref_high: 5.6,
        flag: 'high',
        tested_at: '2026-12-01',
        lab_name: 'Ibn Sina',
      },
    ];

    const rows = buildLabComparison(labs);
    expect(rows).toHaveLength(1);
    expect(rows[0].latest.value_numeric).toBe(6.8);
    expect(rows[0].previous?.value_numeric).toBe(7.4);
    expect(rows[0].deltaNumeric).toBe(-0.6);
    expect(rows[0].trend).toBe('down');
  });
});
