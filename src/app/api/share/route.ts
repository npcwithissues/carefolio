import { NextResponse } from 'next/server';
import { z } from 'zod';
import { generateShareToken } from '@/lib/share/token';
import { getAuthenticatedUserId } from '@/lib/supabase/auth';
import { createClient } from '@/lib/supabase/server';

const CreateShareSchema = z.object({
  label: z.string().min(1).max(80).default('Clinic Visit'),
  durationMinutes: z.number().int().min(5).max(1440).default(15),
  includeImages: z.boolean().default(false),
});

const RevokeShareSchema = z.object({
  id: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const userId = await getAuthenticatedUserId(supabase);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { label, durationMinutes, includeImages } =
      CreateShareSchema.parse(body);

    const { rawToken, tokenHash } = generateShareToken();
    const expiresAt = new Date(
      Date.now() + durationMinutes * 60_000
    ).toISOString();

    const { data, error } = await supabase
      .from('share_tokens')
      .insert({
        user_id: userId,
        token_hash: tokenHash,
        label: label.trim(),
        include_images: includeImages,
        expires_at: expiresAt,
      })
      .select('id, label, include_images, expires_at, created_at')
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? 'Failed to create share link' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      tokenRow: data,
      rawToken,
      visitPath: `/visit/${rawToken}`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Invalid share request';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const userId = await getAuthenticatedUserId(supabase);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id } = RevokeShareSchema.parse(body);

    const { error } = await supabase
      .from('share_tokens')
      .update({ revoked_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Invalid revoke request';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
