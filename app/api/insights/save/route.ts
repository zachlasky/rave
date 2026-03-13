import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';

/** An insight cannot be both archived and favorited. Favoriting clears archived_by. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { insightId } = body as { insightId?: string };

    if (!insightId?.trim()) {
      return NextResponse.json({ error: 'Missing insightId' }, { status: 400 });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError || !user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: row } = await supabase
      .from('product_insights')
      .select('id, saved_by')
      .eq('id', insightId.trim())
      .single();

    if (!row) {
      return NextResponse.json({ error: 'Insight not found' }, { status: 404 });
    }

    const isSaved = row.saved_by === user.id;
    const newSavedBy = isSaved ? null : user.id;
    const updates = newSavedBy
      ? { saved_by: newSavedBy, archived_by: null }
      : { saved_by: newSavedBy };
    const { data: updated, error } = await supabase
      .from('product_insights')
      .update(updates)
      .eq('id', insightId.trim())
      .select('id, saved_by')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return NextResponse.json(
        { error: 'Update did not affect any rows. Check RLS policies on product_insights.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ saved: !isSaved, saved_by: updated.saved_by });
  } catch (err) {
    console.error('Error saving insight:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
