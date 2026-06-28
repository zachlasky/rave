import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';

/** A campaign cannot be both archived and favorited. Archiving clears saved_by. */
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
      .select('id')
      .eq('id', campaignId.trim())
      .single();

    if (!row) {
      return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('product_campaigns')
      .update({ archived_by: user.id, saved_by: null })
      .eq('id', campaignId.trim());

    if (error) throw error;

    return NextResponse.json({ archived: true });
  } catch (err) {
    console.error('Error archiving campaign:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
