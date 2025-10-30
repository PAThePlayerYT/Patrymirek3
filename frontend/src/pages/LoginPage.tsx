import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { toast } from 'sonner';

const LoginSchema = z.object({
  email: z.string().min(1, { message: 'email_required' }).email({ message: 'email_invalid' }),
  password: z.string().min(1, { message: 'password_required' }),
});

type LoginFormInputs = z.infer<typeof LoginSchema>;

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormInputs>({
    resolver: zodResolver(LoginSchema),
  });

  const onSubmit = async (data: LoginFormInputs) => {
    try {
      // Simulate API call
      const response = await new Promise<{ token: string; user: { id: string; email: string } }>((resolve, reject) => {
        setTimeout(() => {
          if (data.email === 'test@example.com' && data.password === 'password123') {
            resolve({ token: 'mock-jwt-token', user: { id: '1', email: data.email } });
          } else {
            reject(new Error('Invalid credentials'));
          }
        }, 1000);
      });
      login(response.token, response.user);
      toast.success(t('login_success'));
      navigate('/dashboard');
    } catch (error) {
      toast.error(t('login_failed'));
      console.error('Login error:', error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-6rem)] bg-gray-100 dark:bg-gray-900">
      <div className="w-full max-w-md p-8 space-y-6 bg-white dark:bg-gray-800 rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white">{t('login')}</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('email')}
            </label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              disabled={isSubmitting}
            />
            {errors.email && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{t(errors.email.message as string)}</p>}
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('password')}
            </label>
            <input
              id="password"
              type="password"
              {...register('password')}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              disabled={isSubmitting}
            />
            {errors.password && <p className="mt-2 text-sm text-red-600 dark:text-red-400">{t(errors.password.message as string)}</p>}
          </div>
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              disabled={isSubmitting}
            >
              {isSubmitting ? '...' : t('submit')}
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-gray-600 dark:text-gray-400">
          {t('no_account')}{' '}
          <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300">
            {t('register')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
