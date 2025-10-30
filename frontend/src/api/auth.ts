import axios from 'axios';
import { LoginFormData, RegisterFormData } from '../components/AuthForm';
import { User } from '../types/user';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const authApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for sending and receiving cookies
});

export const register = async (userData: RegisterFormData): Promise<{ user: User; message: string }> => {
  const response = await authApi.post('/auth/register', userData);
  return response.data;
};

export const login = async (userData: LoginFormData): Promise<{ user: User; message: string }> => {
  const response = await authApi.post('/auth/login', userData);
  return response.data;
};

export const getMe = async (): Promise<{ user: User }> => {
  const response = await authApi.get('/auth/me');
  return response.data;
};

export const logout = async (): Promise<{ message: string }> => {
  const response = await authApi.get('/auth/logout');
  return response.data;
};

export const getGoogleAuthUrl = (): string => {
  return import.meta.env.VITE_GOOGLE_AUTH_URL || `${API_BASE_URL}/auth/google`;
};
