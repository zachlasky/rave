import { type EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const next = searchParams.get('next') ?? '/';
  const code = searchParams.get('code');
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(`/${next.slice(1)}`, process.env.NEXT_PUBLIC_SITE_URL));
    }
  }

  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type
    });
    if (!error) {
      return NextResponse.redirect(new URL(`/${next.slice(1)}`, process.env.NEXT_PUBLIC_SITE_URL));
    }
  }

  // redirect the user to an error page with some instructions
  return NextResponse.redirect(new URL('/error', process.env.NEXT_PUBLIC_SITE_URL));
}
