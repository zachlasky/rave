'use client';

import { useState } from 'react';

import { login } from '@/app/auth/actions';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (email: string) => {
    console.log('SITE URL:', process.env.NEXT_PUBLIC_SITE_URL);
    const result = await login(email);
    if (result.error) {
      setMessage(`Error sending login link: ${result.error}`);
    } else {
      setMessage('Check your email for the login link!');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-8 border border-gray-200">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Login</h2>

        <form action={() => handleSubmit(email)} className="flex flex-col gap-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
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
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-black text-white font-medium py-2 px-4 rounded-md hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black cursor-pointer">
            Send Login Link
          </button>

          {message && (
            <div
              className={`mt-4 p-3 rounded-md text-sm text-center ${
                message.includes('Error')
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-green-50 text-green-600 border border-green-200'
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
