'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

const login = async (email: string) => {
  console.log('SITE URL:', process.env.NEXT_PUBLIC_SITE_URL);
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm`
    }
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
};

const logout = async () => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/auth/login');
};

export { login, logout };
