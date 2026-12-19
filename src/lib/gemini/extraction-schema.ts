import { z } from 'zod';

export const ExtractedMedicationSchema = z.object({
  brand_name: z.string().min(1),
  generic_name: z.string().min(1),
  drug_class: z.string().nullable().optional().default(null),
  is_antibiotic: z.boolean(),
  dosage: z.string().nullable().optional().default(null),
  frequency_text: z.string().nullable().optional().default(null),
  duration_days: z.number().int().positive().nullable().optional().default(null),
  instructions_plain_en: z.string().nullable().optional().default(null),
  instructions_plain_bn: z.string().nullable().optional().default(null),
  confidence: z.enum(['high', 'medium', 'low']),
  needs_review: z.boolean(),
});

export const ExtractedLabResultSchema = z.object({
  test_key: z.string().min(1),
  test_name: z.string().min(1),
  value_numeric: z.number().nullable().optional().default(null),
  value_text: z.string().min(1),
  unit: z.string().nullable().optional().default(null),
  ref_low: z.number().nullable().optional().default(null),
  ref_high: z.number().nullable().optional().default(null),
  flag: z.enum(['low', 'normal', 'high', 'critical']),
  confidence: z.enum(['high', 'medium', 'low']),
  needs_review: z.boolean(),
});

export const ExtractionDraftSchema = z.object({
  doc_type: z.enum(['prescription', 'lab_report', 'discharge_summary', 'other']),
  clinic_name: z.string().nullable().optional().default(null),
  doctor_name: z.string().nullable().optional().default(null),
  visit_or_test_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .default(null),
  patient_summary_en: z.string().min(1),
  patient_summary_bn: z.string().min(1),
  medications: z.array(ExtractedMedicationSchema).default([]),
  lab_results: z.array(ExtractedLabResultSchema).default([]),
  warnings: z.array(z.string()).default([]),
});

export type ExtractionDraft = z.infer<typeof ExtractionDraftSchema>;

/** JSON Schema passed to Gemini Interactions API response_format.schema */
export const EXTRACTION_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: [
    'doc_type',
    'clinic_name',
    'doctor_name',
    'visit_or_test_date',
    'patient_summary_en',
    'patient_summary_bn',
    'medications',
    'lab_results',
    'warnings',
  ],
  properties: {
    doc_type: {
      type: 'string',
      enum: ['prescription', 'lab_report', 'discharge_summary', 'other'],
    },
    clinic_name: { type: ['string', 'null'] },
    doctor_name: { type: ['string', 'null'] },
    visit_or_test_date: {
      type: ['string', 'null'],
      description: 'ISO date YYYY-MM-DD if clearly visible on the document, else null.',
    },
    patient_summary_en: {
      type: 'string',
      description: 'Short, warm, plain-English 2-3 sentence summary for the patient.',
    },
    patient_summary_bn: {
      type: 'string',
      description: 'Short, clear 2-3 sentence summary in natural Bangla (বাংলা) for the patient.',
    },
    medications: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'brand_name',
          'generic_name',
          'drug_class',
          'is_antibiotic',
          'dosage',
          'frequency_text',
          'duration_days',
          'instructions_plain_en',
          'instructions_plain_bn',
          'confidence',
          'needs_review',
        ],
        properties: {
          brand_name: { type: 'string' },
          generic_name: {
            type: 'string',
            description: 'WHO INN lowercase generic name (e.g. paracetamol, omeprazole, azithromycin).',
          },
          drug_class: { type: ['string', 'null'] },
          is_antibiotic: { type: 'boolean' },
          dosage: { type: ['string', 'null'] },
          frequency_text: { type: ['string', 'null'] },
          duration_days: { type: ['integer', 'null'] },
          instructions_plain_en: { type: ['string', 'null'] },
          instructions_plain_bn: { type: ['string', 'null'] },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          needs_review: { type: 'boolean' },
        },
      },
    },
    lab_results: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'test_key',
          'test_name',
          'value_numeric',
          'value_text',
          'unit',
          'ref_low',
          'ref_high',
          'flag',
          'confidence',
          'needs_review',
        ],
        properties: {
          test_key: {
            type: 'string',
            description: 'Normalized snake_case key (e.g. hemoglobin, hba1c, serum_creatinine, alt_sgpt, fasting_blood_glucose).',
          },
          test_name: { type: 'string' },
          value_numeric: { type: ['number', 'null'] },
          value_text: { type: 'string' },
          unit: { type: ['string', 'null'] },
          ref_low: { type: ['number', 'null'] },
          ref_high: { type: ['number', 'null'] },
          flag: { type: 'string', enum: ['low', 'normal', 'high', 'critical'] },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          needs_review: { type: 'boolean' },
        },
      },
    },
    warnings: {
      type: 'array',
      items: { type: 'string' },
    },
  },
} as const;

export const CAREFOLIO_EXTRACTION_PROMPT = `You are a clinical document extraction assistant for Carefolio in Bangladesh.
Analyze this uploaded photo of a medical prescription, lab report, or discharge summary and extract clean, structured JSON.

Rules for Bangladesh prescriptions & lab reports:
1. Prescriptions often mix English abbreviations (Tab., Cap., Syp., Inj., 1+0+1, 0+0+1, BD, TDS, OD, after/before meal) with Bangla notes (e.g. ৭ দিন, খাওয়ার পর).
2. Always resolve Bangladesh brand names to their WHO INN generic_name in lowercase (e.g. Napa -> paracetamol, Seclo/Losectil -> omeprazole, Sergel -> esomeprazole, Azith/Zimax -> azithromycin, Cef-3 -> cefixime, Moxacil -> amoxicillin, Ciprocin -> ciprofloxacin, Montair -> montelukast). If unsure of a generic, state your best read and set confidence="low" and needs_review=true.
3. Set is_antibiotic=true accurately for all antibacterial agents (penicillins, cephalosporins, macrolides, fluoroquinolones, tetracyclines, metronidazole, etc.).
4. For lab reports, normalize test_key to consistent snake_case slugs (hemoglobin, hba1c, fasting_blood_glucose, serum_creatinine, alt_sgpt, ast_sgot, wbc_count, platelet_count, tsh, total_cholesterol) so repeated tests from different labs align side by side.
5. Never invent values that are illegible or missing. If handwriting is unclear or cropped, add a clear warning and mark confidence="low", needs_review=true.
6. Provide concise, reassuring plain-language summaries in both English (patient_summary_en) and Bangla (patient_summary_bn) that explain what the medicines or lab results mean without jargon.`;
