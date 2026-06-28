import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';

/** An insight cannot be both archived and favorited. Archiving clears saved_by. */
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
      .select('id')
      .eq('id', insightId.trim())
      .single();

    if (!row) {
      return NextResponse.json({ error: 'Insight not found' }, { status: 404 });
    }

    const { error } = await supabase
      .from('product_insights')
      .update({ archived_by: user.id, saved_by: null })
      .eq('id', insightId.trim());

    if (error) throw error;

    return NextResponse.json({ archived: true });
  } catch (err) {
    console.error('Error archiving insight:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
