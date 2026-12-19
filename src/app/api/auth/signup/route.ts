import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const SignupSchema = z.object({
  fullName: z.string().trim().min(1),
  phone: z.string().trim().nullable().optional(),
  email: z.string().trim().email(),
  password: z.string().min(6),
  preferredLanguage: z.enum(['en', 'bn']).default('en'),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = SignupSchema.parse(body);

    const supabase = await createClient();

    let lastError: string | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName,
            phone: payload.phone || null,
            preferred_language: payload.preferredLanguage,
          },
        },
      });

      if (!error) {
        return NextResponse.json({
          ok: true,
          hasSession: Boolean(data.session),
        });
      }

      lastError = error.message;
      const isTransient =
        lastError.toLowerCase().includes('fetch') ||
        lastError.toLowerCase().includes('network') ||
        lastError.toLowerCase().includes('enotfound');
      if (!isTransient) {
        return NextResponse.json({ error: lastError }, { status: 400 });
      }
    }

    return NextResponse.json(
      {
        error:
          'Could not reach Supabase from your network (DNS lookup failed). Try switching DNS to 1.1.1.1 / 8.8.8.8 and retry.',
      },
      { status: 503 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Invalid signup details.' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Unable to create account right now.' },
      { status: 500 }
    );
  }
}
