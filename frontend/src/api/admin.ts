import api from './axiosConfig';
import { UserRole } from './types';

interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export const getAllUsers = async (): Promise<User[]> => {
  const response = await api.get('/admin/users');
  return response.data.data;
};

export const updateUserRole = async (userId: string, role: UserRole): Promise<User> => {
  const response = await api.put(`/admin/users/${userId}/role`, { role });
  return response.data.data;
};
