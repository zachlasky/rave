'use client';

import { useState } from 'react';

import { createClient } from '@/lib/supabase/client';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage('');

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false, // Only existing users can login
        emailRedirectTo: `${window.location.origin}/auth/confirm`
      }
    });

    if (error) {
      setMessage(`Error sending magic link: ${error.message}`);
    } else {
      setMessage('Check your email for the login link!');
    }
  };

  return (
    <form onSubmit={handleSignIn}>
      <input
        type="email"
        placeholder="Your Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <button type="submit">Send Magic Link</button>

      {message && <p>{message}</p>}
    </form>
  );
};

export { LoginForm };
