export interface MedicationRecord {
  id: string;
  brand_name: string;
  generic_name: string;
  drug_class: string | null;
  is_antibiotic: boolean;
  dosage: string | null;
  frequency_text: string | null;
  duration_days: number | null;
  start_date: string;
  end_date: string | null;
  prescriber_clinic: string | null;
  status: string;
  instructions_plain_en?: string | null;
  instructions_plain_bn?: string | null;
}

export interface AllergyRecord {
  id: string;
  allergen: string;
  normalized_allergen: string;
  reaction: string | null;
  severity: string;
}

export interface LabResultRecord {
  id: string;
  test_key: string;
  test_name: string;
  value_numeric: number | null;
  value_text: string;
  unit: string | null;
  ref_low: number | null;
  ref_high: number | null;
  flag: string;
  tested_at: string;
  lab_name: string | null;
  created_at?: string;
}

export interface RecentAntibioticAlert {
  medication: MedicationRecord;
  daysAgo: number;
  window: 'last_30_days' | 'days_31_to_90';
}

export interface AllergyConflictAlert {
  id: string;
  severity: 'high' | 'moderate';
  allergen: string;
  medicationName: string;
  genericName: string;
  reasonEn: string;
  reasonBn: string;
}

export interface MedicineClashAlert {
  id: string;
  type: 'duplicate_generic' | 'same_class' | 'drug_interaction';
  severity: 'high' | 'moderate';
  medications: string[];
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
}

export interface LabComparisonRow {
  testKey: string;
  testName: string;
  unit: string | null;
  refRangeText: string | null;
  entries: LabResultRecord[];
  latest: LabResultRecord;
  previous: LabResultRecord | null;
  deltaNumeric: number | null;
  trend: 'up' | 'down' | 'steady' | 'none';
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9+/\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ANTIBIOTIC_GENERICS = [
  'amoxicillin',
  'ampicillin',
  'azithromycin',
  'cefixime',
  'ceftriaxone',
  'cefuroxime',
  'cephalexin',
  'cefpodoxime',
  'cefadroxil',
  'ciprofloxacin',
  'levofloxacin',
  'moxifloxacin',
  'ofloxacin',
  'clarithromycin',
  'erythromycin',
  'doxycycline',
  'tetracycline',
  'metronidazole',
  'tinidazole',
  'cotrimoxazole',
  'sulfamethoxazole',
  'trimethoprim',
  'flucloxacillin',
  'cloxacillin',
  'piperacillin',
  'meropenem',
  'linezolid',
  'nitrofurantoin',
  'vancomycin',
  'gentamicin',
];

const DRUG_FAMILY_MEMBERS: Record<string, string[]> = {
  penicillin: [
    'penicillin',
    'amoxicillin',
    'ampicillin',
    'flucloxacillin',
    'cloxacillin',
    'piperacillin',
    'co-amoxiclav',
    'clavulanate',
  ],
  cephalosporin: [
    'cephalosporin',
    'cefixime',
    'ceftriaxone',
    'cefuroxime',
    'cephalexin',
    'cefpodoxime',
    'cefadroxil',
    'cefradine',
    'ceftazidime',
  ],
  sulfa: [
    'sulfa',
    'sulfonamide',
    'sulfamethoxazole',
    'cotrimoxazole',
    'sulfasalazine',
  ],
  nsaid: [
    'nsaid',
    'ibuprofen',
    'diclofenac',
    'naproxen',
    'ketorolac',
    'aceclofenac',
    'indomethacin',
    'etoricoxib',
    'celecoxib',
    'mefenamic',
    'aspirin',
  ],
  macrolide: ['macrolide', 'azithromycin', 'clarithromycin', 'erythromycin'],
  fluoroquinolone: [
    'fluoroquinolone',
    'quinolone',
    'ciprofloxacin',
    'levofloxacin',
    'moxifloxacin',
    'ofloxacin',
  ],
  ppi: ['omeprazole', 'esomeprazole', 'pantoprazole', 'rabeprazole', 'lansoprazole', 'dexlansoprazole'],
  anticoagulant_antiplatelet: ['warfarin', 'clopidogrel', 'rivaroxaban', 'apixaban', 'aspirin', 'heparin'],
  ace_arb: ['enalapril', 'ramipril', 'lisinopril', 'captopril', 'losartan', 'valsartan', 'telmisartan', 'olmesartan'],
  potassium_sparing: ['spironolactone', 'eplerenone', 'amiloride'],
  qt_prolonging_gi: ['domperidone', 'ondansetron'],
  nitrate: ['nitroglycerin', 'isosorbide', 'glyceryl trinitrate'],
  pde5: ['sildenafil', 'tadalafil'],
};

function matchesFamily(genericOrClass: string, familyKey: string): boolean {
  const norm = normalizeText(genericOrClass);
  const members = DRUG_FAMILY_MEMBERS[familyKey] ?? [];
  return members.some((member) => norm.includes(member));
}

function isLikelyAntibiotic(med: MedicationRecord): boolean {
  if (med.is_antibiotic) return true;
  const hay = `${normalizeText(med.generic_name)} ${normalizeText(med.drug_class)}`;
  return (
    hay.includes('antibiotic') ||
    ANTIBIOTIC_GENERICS.some((abx) => hay.includes(abx))
  );
}

function parseDateUtcMs(dateStr: string): number | null {
  const parsed = Date.parse(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00Z`);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Filter antibiotics taken within the last 90 days (splitting 0-30d and 31-90d windows).
 */
export function getRecentAntibiotics(
  medications: MedicationRecord[],
  referenceDate: Date = new Date()
): RecentAntibioticAlert[] {
  const refMs = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate()
  );
  const msPerDay = 86_400_000;

  const alerts: RecentAntibioticAlert[] = [];

  for (const med of medications) {
    if (!isLikelyAntibiotic(med)) continue;
    const anchorStr = med.end_date || med.start_date;
    const anchorMs = parseDateUtcMs(anchorStr);
    const startMs = parseDateUtcMs(med.start_date);
    if (anchorMs === null && startMs === null) continue;

    // Use the most recent relevant date between start_date and end_date (capped at today)
    const effectiveMs = Math.max(anchorMs ?? 0, startMs ?? 0);
    const rawDiff = Math.floor((refMs - effectiveMs) / msPerDay);
    const daysAgo = Math.max(0, rawDiff);

    if (daysAgo <= 90) {
      alerts.push({
        medication: med,
        daysAgo,
        window: daysAgo <= 30 ? 'last_30_days' : 'days_31_to_90',
      });
    }
  }

  return alerts.sort((a, b) => a.daysAgo - b.daysAgo);
}

/**
 * Cross-check active/recent medications against known patient allergies.
 */
export function detectAllergyConflicts(
  medications: MedicationRecord[],
  allergies: AllergyRecord[]
): AllergyConflictAlert[] {
  const alerts: AllergyConflictAlert[] = [];
  const seen = new Set<string>();

  for (const allergy of allergies) {
    const normAllergen = normalizeText(allergy.normalized_allergen || allergy.allergen);
    if (!normAllergen) continue;

    for (const med of medications) {
      if (med.status === 'stopped') continue;
      const normGeneric = normalizeText(med.generic_name);
      const normBrand = normalizeText(med.brand_name);
      const medCombined = `${normGeneric} ${normBrand} ${normalizeText(med.drug_class)}`;

      let matchedReason: { severity: 'high' | 'moderate'; en: string; bn: string } | null = null;

      if (normGeneric.includes(normAllergen) || normBrand.includes(normAllergen)) {
        matchedReason = {
          severity: 'high',
          en: `Direct match with recorded allergy (${allergy.allergen}).`,
          bn: `রোগীর নথিভুক্ত অ্যালার্জির (${allergy.allergen}) সাথে সরাসরি মিল রয়েছে।`,
        };
      } else {
        for (const [family, members] of Object.entries(DRUG_FAMILY_MEMBERS)) {
          const allergenInFamily = members.some((m) => normAllergen.includes(m));
          const medInFamily = matchesFamily(medCombined, family);
          if (allergenInFamily && medInFamily) {
            matchedReason = {
              severity: 'high',
              en: `Same drug family (${family}) as recorded allergy "${allergy.allergen}".`,
              bn: `নথিভুক্ত অ্যালার্জি "${allergy.allergen}"-এর একই ওষুধ গোষ্ঠীর (${family}) অন্তর্ভুক্ত।`,
            };
            break;
          }
        }

        // Beta-lactam cross-sensitivity: penicillin allergy + cephalosporin
        if (
          !matchedReason &&
          matchesFamily(normAllergen, 'penicillin') &&
          matchesFamily(medCombined, 'cephalosporin')
        ) {
          matchedReason = {
            severity: 'moderate',
            en: `Possible beta-lactam cross-sensitivity with recorded penicillin allergy (${allergy.allergen}).`,
            bn: `পেনিসিলিন অ্যালার্জি (${allergy.allergen}) থাকায় সেফালোস্পোরিনে ক্রস-অ্যালার্জির ঝুঁকি থাকতে পারে।`,
          };
        }
      }

      if (matchedReason) {
        const key = `${allergy.id}:${med.id}`;
        if (seen.has(key)) continue;
        seen.add(key);

        alerts.push({
          id: key,
          severity: matchedReason.severity,
          allergen: allergy.allergen,
          medicationName: med.brand_name,
          genericName: med.generic_name,
          reasonEn: matchedReason.en,
          reasonBn: matchedReason.bn,
        });
      }
    }
  }

  return alerts;
}

interface InteractionRule {
  id: string;
  familyA: string;
  familyB: string;
  severity: 'high' | 'moderate';
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
}

const INTERACTION_RULES: InteractionRule[] = [
  {
    id: 'nsaid-anticoagulant',
    familyA: 'nsaid',
    familyB: 'anticoagulant_antiplatelet',
    severity: 'high',
    titleEn: 'Bleeding Risk: NSAID + Blood Thinner',
    titleBn: 'রক্তপাতের ঝুঁকি: ব্যথানাশক (NSAID) + রক্ত পাতলা করার ওষুধ',
    detailEn: 'Combining an NSAID with an anticoagulant/antiplatelet increases gastrointestinal bleeding risk.',
    detailBn: 'ব্যথানাশক ও রক্ত পাতলা করার ওষুধ একসাথে সেবনে পাকস্থলীতে রক্তপাতের ঝুঁকি বাড়ে।',
  },
  {
    id: 'macrolide-qt',
    familyA: 'macrolide',
    familyB: 'qt_prolonging_gi',
    severity: 'moderate',
    titleEn: 'Heart Rhythm Caution: Macrolide + Domperidone/Ondansetron',
    titleBn: 'হৃদ্‌স্পন্দন সতর্কতা: ম্যাক্রোলাইড + ডমপেরিডন/অনডানসেট্রন',
    detailEn: 'Concurrent macrolide antibiotic and domperidone/ondansetron can prolong the QT interval.',
    detailBn: 'একসাথে ম্যাক্রোলাইড অ্যান্টিবায়োটিক ও ডমপেরিডন/অনডানসেট্রন হৃদযন্ত্রের ছন্দে (QT) প্রভাব ফেলতে পারে।',
  },
  {
    id: 'fluoroquinolone-qt',
    familyA: 'fluoroquinolone',
    familyB: 'qt_prolonging_gi',
    severity: 'moderate',
    titleEn: 'Heart Rhythm Caution: Fluoroquinolone + Domperidone/Ondansetron',
    titleBn: 'হৃদ্‌স্পন্দন সতর্কতা: ফ্লুরোকুইনোলন + ডমপেরিডন/অনডানসেট্রন',
    detailEn: 'Concurrent fluoroquinolone and domperidone/ondansetron increases QT-prolongation risk.',
    detailBn: 'ফ্লুরোকুইনোলন ও ডমপেরিডন/অনডানসেট্রন একসাথে ব্যবহারে QT দীর্ঘায়িত হওয়ার ঝুঁকি থাকে।',
  },
  {
    id: 'ace-arb-ksparing',
    familyA: 'ace_arb',
    familyB: 'potassium_sparing',
    severity: 'high',
    titleEn: 'Hyperkalemia Risk: ACE/ARB + Spironolactone',
    titleBn: 'পটাশিয়াম বৃদ্ধির ঝুঁকি: ACE/ARB + স্পাইরোনোল্যাকটোন',
    detailEn: 'Combining ACE inhibitors/ARBs with potassium-sparing diuretics can raise serum potassium.',
    detailBn: 'এই দুটি ওষুধ একসাথে সেবনে রক্তে পটাশিয়ামের মাত্রা বেড়ে যেতে পারে।',
  },
  {
    id: 'nitrate-pde5',
    familyA: 'nitrate',
    familyB: 'pde5',
    severity: 'high',
    titleEn: 'Severe Hypotension Risk: Nitrate + PDE5 Inhibitor',
    titleBn: 'তীব্র নিম্ন রক্তচাপের ঝুঁকি: নাইট্রেট + PDE5 ইনহিবিটর',
    detailEn: 'Co-administration of nitrates and PDE5 inhibitors can cause life-threatening blood pressure drops.',
    detailBn: 'নাইট্রেট ও PDE5 ইনহিবিটর একসাথে সেবনে রক্তচাপ মারাত্মকভাবে কমে যেতে পারে।',
  },
];

/**
 * Detect duplicate generic active ingredients across brands, same-class overlaps, and curated interactions.
 */
export function detectMedicineClashes(
  medications: MedicationRecord[]
): MedicineClashAlert[] {
  const activeMeds = medications.filter((m) => m.status === 'active');
  const alerts: MedicineClashAlert[] = [];

  // 1. Duplicate generic active ingredient across different prescriptions/brands
  const byGeneric = new Map<string, MedicationRecord[]>();
  for (const med of activeMeds) {
    const key = normalizeText(med.generic_name);
    if (!key) continue;
    const list = byGeneric.get(key) ?? [];
    list.push(med);
    byGeneric.set(key, list);
  }

  for (const [generic, group] of byGeneric.entries()) {
    if (group.length >= 2) {
      const labels = group.map((m) => `${m.brand_name} (${m.generic_name})`);
      alerts.push({
        id: `dup-generic:${generic}`,
        type: 'duplicate_generic',
        severity: 'high',
        medications: labels,
        titleEn: `Duplicate Active Ingredient: ${group[0].generic_name}`,
        titleBn: `একই উপাদানের দ্বৈত ওষুধ: ${group[0].generic_name}`,
        detailEn: `Multiple active brands contain ${group[0].generic_name}: ${group.map((g) => g.brand_name).join(', ')}.`,
        detailBn: `একাধিক ওষুধে একই জেনেরিক (${group[0].generic_name}) রয়েছে: ${group.map((g) => g.brand_name).join(', ')}।`,
      });
    }
  }

  // 2. Same-class overlaps (PPIs, NSAIDs, Antibiotics) where generics differ
  const overlapClasses: Array<{ family: string; labelEn: string; labelBn: string }> = [
    { family: 'ppi', labelEn: 'PPI (Gastric)', labelBn: 'গ্যাস্ট্রিকের ওষুধ (PPI)' },
    { family: 'nsaid', labelEn: 'NSAID (Painkiller)', labelBn: 'ব্যথানাশক (NSAID)' },
    { family: 'cephalosporin', labelEn: 'Cephalosporin Antibiotic', labelBn: 'সেফালোস্পোরিন অ্যান্টিবায়োটিক' },
    { family: 'fluoroquinolone', labelEn: 'Fluoroquinolone Antibiotic', labelBn: 'ফ্লুরোকুইনোলন অ্যান্টিবায়োটিক' },
  ];

  for (const cls of overlapClasses) {
    const matches = activeMeds.filter((m) =>
      matchesFamily(`${m.generic_name} ${m.drug_class ?? ''}`, cls.family)
    );
    const uniqueGenerics = new Set(matches.map((m) => normalizeText(m.generic_name)));
    if (matches.length >= 2 && uniqueGenerics.size >= 2) {
      alerts.push({
        id: `same-class:${cls.family}`,
        type: 'same_class',
        severity: 'moderate',
        medications: matches.map((m) => `${m.brand_name} (${m.generic_name})`),
        titleEn: `Same-Class Overlap: ${cls.labelEn}`,
        titleBn: `একই শ্রেণির একাধিক ওষুধ: ${cls.labelBn}`,
        detailEn: `Multiple ${cls.labelEn} medicines active concurrently: ${matches.map((m) => m.brand_name).join(', ')}.`,
        detailBn: `একসাথে একাধিক ${cls.labelBn} চালু আছে: ${matches.map((m) => m.brand_name).join(', ')}।`,
      });
    }
  }

  // 3. Curated drug-drug interaction rules
  for (const rule of INTERACTION_RULES) {
    const medsA = activeMeds.filter((m) =>
      matchesFamily(`${m.generic_name} ${m.drug_class ?? ''}`, rule.familyA)
    );
    const medsB = activeMeds.filter((m) =>
      matchesFamily(`${m.generic_name} ${m.drug_class ?? ''}`, rule.familyB)
    );

    if (medsA.length > 0 && medsB.length > 0) {
      const pairMeds = [...medsA, ...medsB].filter(
        (m, idx, arr) => arr.findIndex((x) => x.id === m.id) === idx
      );
      if (pairMeds.length >= 2) {
        alerts.push({
          id: `interaction:${rule.id}`,
          type: 'drug_interaction',
          severity: rule.severity,
          medications: pairMeds.map((m) => `${m.brand_name} (${m.generic_name})`),
          titleEn: rule.titleEn,
          titleBn: rule.titleBn,
          detailEn: rule.detailEn,
          detailBn: rule.detailBn,
        });
      }
    }
  }

  return alerts;
}

/**
 * Group repeated lab results by normalized test_key so doctors can scan trends side by side.
 */
export function buildLabComparison(labResults: LabResultRecord[]): LabComparisonRow[] {
  const groups = new Map<string, LabResultRecord[]>();

  for (const item of labResults) {
    const key = normalizeText(item.test_key || item.test_name).replace(/\s+/g, '_');
    if (!key) continue;
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  const rows: LabComparisonRow[] = [];

  for (const [testKey, entries] of groups.entries()) {
    const sorted = [...entries].sort((a, b) => {
      const diff = (parseDateUtcMs(b.tested_at) ?? 0) - (parseDateUtcMs(a.tested_at) ?? 0);
      return diff !== 0 ? diff : (b.created_at ?? '').localeCompare(a.created_at ?? '');
    });

    const latest = sorted[0];
    const previous = sorted[1] ?? null;

    let deltaNumeric: number | null = null;
    let trend: 'up' | 'down' | 'steady' | 'none' = 'none';

    if (
      latest.value_numeric !== null &&
      previous?.value_numeric !== null &&
      previous !== null
    ) {
      deltaNumeric = Number((latest.value_numeric - previous.value_numeric).toFixed(2));
      if (deltaNumeric > 0) trend = 'up';
      else if (deltaNumeric < 0) trend = 'down';
      else trend = 'steady';
    }

    const refRangeText =
      latest.ref_low !== null && latest.ref_high !== null
        ? `${latest.ref_low}–${latest.ref_high}${latest.unit ? ` ${latest.unit}` : ''}`
        : null;

    rows.push({
      testKey,
      testName: latest.test_name,
      unit: latest.unit,
      refRangeText,
      entries: sorted.slice(0, 5),
      latest,
      previous,
      deltaNumeric,
      trend,
    });
  }

  return rows.sort((a, b) => {
    // Abnormal latest values bubble to the top for 10-second triage
    const aAbnormal = a.latest.flag !== 'normal' ? 1 : 0;
    const bAbnormal = b.latest.flag !== 'normal' ? 1 : 0;
    if (aAbnormal !== bAbnormal) return bAbnormal - aAbnormal;
    return b.latest.tested_at.localeCompare(a.latest.tested_at);
  });
}
