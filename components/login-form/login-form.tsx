'use client';

import { useState } from 'react';

import { login } from '@/app/auth/actions';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (email: string) => {
    const result = await login(email);
    if (result.error) {
      setMessage(`Error sending login link: ${result.error}`);
    } else {
      setMessage('Check your email for the login link!');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-4 bg-radial-fade">
      <div className="max-w-2xl mx-auto text-center space-y-6 mb-8">
        <h1 className="font-display text-4xl font-bold text-foreground tracking-tight">
          Rave
        </h1>
        <p className="text-lg text-muted-foreground">
          Product reviews, trends, and AI-powered insights.
        </p>
      </div>
      <div className="w-full max-w-md bg-card rounded-lg border border-border shadow-xl p-8 glow-gold">
        <h2 className="font-display text-2xl font-bold text-center mb-6 text-foreground">Login</h2>

        <form action={() => handleSubmit(email)} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-input bg-input rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground font-medium py-2 px-4 rounded-lg hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring focus:ring-offset-background cursor-pointer">
            Send Login Link
          </button>

          {message && (
            <div
              className={`mt-4 p-3 rounded-lg text-sm text-center ${
                message.includes('Error')
                  ? 'bg-destructive/20 text-destructive border border-destructive/50'
                  : 'bg-chart-3/20 text-chart-3 border border-chart-3/50'
              }`}>
              {message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export { LoginForm };
