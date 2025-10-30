import React, { useState } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { getGoogleAuthUrl } from '../api/auth';

export interface LoginFormData {
  email: string;
  password?: string; // Password can be optional for Google login context, but required for local
}

export interface RegisterFormData extends LoginFormData {
  firstName?: string;
  lastName?: string;
}

interface AuthFormProps {
  type: 'login' | 'register';
  onSuccess?: () => void;
}

const AuthForm: React.FC<AuthFormProps> = ({ type, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const { loginUser, registerUser, isLoading, error } = useAuth();

  const isLogin = type === 'login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await loginUser({ email, password });
      } else {
        await registerUser({ email, password, firstName, lastName });
      }
      onSuccess && onSuccess();
    } catch (err) {
      // Error is handled by AuthProvider and exposed via useAuth hook
      console.error('Auth form submission error:', err);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = getGoogleAuthUrl();
  };

  return (
    <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center text-gray-900">
        {isLogin ? 'Sign in to your account' : 'Create an account'}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {!isLogin && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">First Name</label>
              <input
                id="firstName"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">Last Name</label>
              <input
                id="lastName"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
        )}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>
        {error && <p className="text-red-500 text-sm">Error: {error.message}</p>}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : (isLogin ? 'Sign in' : 'Register')}
        </button>
      </form>
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Or continue with</span>
        </div>
      </div>
      <div>
        <button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="w-full flex justify-center items-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.6-6.44C38.11 4.13 32.64 2 24 2 15.1 2 7.17 6.42 3.46 13.06l7.94 6.19C14.56 12.02 18.77 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.98 24.55c0-.98-.09-1.93-.25-2.87H24v4.61h12.48c-.56 2.92-2.16 5.4-4.78 7.18l7.73 6c4.51-4.18 7.11-10.59 7.11-18.12z"/>
            <path fill="#FBBC04" d="M10.42 29.18c-.81-2.43-.81-4.7-.01-7.13L2.93 15.86C1.3 19.34 0 23.64 0 28.09c0 4.29.93 8.3 2.71 11.86l7.71-6.04z"/>
            <path fill="#34A853" d="M24 46c6.46 0 11.98-2.13 15.96-5.8l-7.73-6c-2.15 1.45-4.9 2.3-8.23 2.3-6.23 0-11.52-4.22-13.47-9.91l-7.94 6.19C7.17 41.58 15.1 46 24 46z"/>
            <path fill="none" d="M0 0h48v48H0z"/>
          </svg>
          Sign {isLogin ? 'in' : 'up'} with Google
        </button>
      </div>
    </div>
  );
};

export default AuthForm;
