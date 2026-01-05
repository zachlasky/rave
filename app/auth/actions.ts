'use server';

import { createClient } from '@/lib/supabase/server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

const login = async (email: string) => {
  const supabase = await createClient();

  // Get origin safely on the server
  const origin = (await headers()).get('origin');

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${origin}/auth/confirm`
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
