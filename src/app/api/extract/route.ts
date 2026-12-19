import { NextResponse } from 'next/server';
import { z } from 'zod';
import { extractMedicalDocument } from '@/lib/gemini/extract';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

const ExtractRequestSchema = z.object({
  documentId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const userId = await getAuthenticatedUserId(supabase);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          code: 'GEMINI_KEY_MISSING',
          error: 'GEMINI_API_KEY is not configured on the server.',
        },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { documentId } = ExtractRequestSchema.parse(body);

    const { data: doc, error: docError } = await supabase
      .from('medical_documents')
      .select('id, user_id, storage_path')
      .eq('id', documentId)
      .eq('user_id', userId)
      .single();

    if (docError || !doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 });
    }

    const { data: fileBlob, error: downloadError } = await supabase.storage
      .from('medical-docs')
      .download(doc.storage_path);

    if (downloadError || !fileBlob) {
      return NextResponse.json(
        { error: 'Unable to load uploaded image from storage.' },
        { status: 500 }
      );
    }

    const buffer = Buffer.from(await fileBlob.arrayBuffer());
    const base64Image = buffer.toString('base64');
    const mimeType = fileBlob.type || 'image/jpeg';

    const draft = await extractMedicalDocument(base64Image, mimeType);

    await supabase
      .from('medical_documents')
      .update({
        doc_type: draft.doc_type,
        clinic_name: draft.clinic_name,
        doctor_name: draft.doctor_name,
        visit_date: draft.visit_or_test_date,
        patient_summary_en: draft.patient_summary_en,
        patient_summary_bn: draft.patient_summary_bn,
        raw_extraction: draft,
        status: 'extracted',
      })
      .eq('id', doc.id)
      .eq('user_id', userId);

    return NextResponse.json({ documentId: doc.id, draft });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Extraction failed';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
