'use client';

import { useState } from 'react';

import { login } from '@/app/auth/actions';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (email: string) => {
    setMessage('');

    const result = await login(email);
    if (result.error) {
      setMessage(`Error sending magic link: ${result.error}`);
    } else {
      setMessage('Check your email for the login link!');
    }
  };

  return (
    <form action={() => handleSubmit(email)}>
      <input
        type="email"
        placeholder="Your Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        name="email"
        required
      />
      <button type="submit">Send Magic Link</button>

      {message && <p>{message}</p>}
    </form>
  );
};

export { LoginForm };
