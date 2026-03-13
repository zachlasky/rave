import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';

/** A campaign cannot be both archived and favorited. Favoriting clears archived_by. */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { campaignId } = body as { campaignId?: string };

    if (!campaignId?.trim()) {
      return NextResponse.json({ error: 'Missing campaignId' }, { status: 400 });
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
      .from('product_campaigns')
      .select('id, saved_by')
      .eq('id', campaignId.trim())
      .single();

    if (!row) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const isSaved = row.saved_by === user.id;
    const newSavedBy = isSaved ? null : user.id;
    const updates = newSavedBy
      ? { saved_by: newSavedBy, archived_by: null }
      : { saved_by: newSavedBy };
    const { data: updated, error } = await supabase
      .from('product_campaigns')
      .update(updates)
      .eq('id', campaignId.trim())
      .select('id, saved_by')
      .maybeSingle();

    if (error) throw error;
    if (!updated) {
      return NextResponse.json(
        { error: 'Update did not affect any rows. Check RLS policies on product_campaigns.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ saved: !isSaved, saved_by: updated.saved_by });
  } catch (err) {
    console.error('Error saving campaign:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
