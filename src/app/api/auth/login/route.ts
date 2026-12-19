import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const LoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = LoginSchema.parse(body);

    const supabase = await createClient();

    let lastError: string | null = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { error } = await supabase.auth.signInWithPassword({
        email: payload.email,
        password: payload.password,
      });

      if (!error) {
        return NextResponse.json({ ok: true });
      }

      lastError = error.message;
      const isTransient =
        lastError.toLowerCase().includes('fetch') ||
        lastError.toLowerCase().includes('network') ||
        lastError.toLowerCase().includes('enotfound');
      if (!isTransient) {
        return NextResponse.json({ error: lastError }, { status: 401 });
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
        { error: error.issues[0]?.message ?? 'Invalid login details.' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Unable to sign in right now.' },
      { status: 500 }
    );
  }
}
