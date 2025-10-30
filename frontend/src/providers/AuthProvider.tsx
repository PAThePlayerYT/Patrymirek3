import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { getMe, login, register, logout } from '../api/auth';
import { User } from '../types/user';
import { LoginFormData, RegisterFormData } from '../components/AuthForm';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginUser: (data: LoginFormData) => Promise<void>;
  registerUser: (data: RegisterFormData) => Promise<void>;
  logoutUser: () => Promise<void>;
  error: Error | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Query to fetch current user (on app load or refresh)
  const { data, isLoading, isError, error, refetch } = useQuery<{
    user: User;
  }, Error>('me', getMe, {
    retry: false, // Don't retry on auth errors
    onSuccess: (data) => {
      setCurrentUser(data.user);
      setIsAuthenticated(true);
    },
    onError: () => {
      setCurrentUser(null);
      setIsAuthenticated(false);
      // Ensure any stale 'me' data is removed if auth fails
      queryClient.setQueryData('me', null);
    },
  });

  // Mutation for login
  const loginMutation = useMutation(login, {
    onSuccess: (response) => {
      setCurrentUser(response.user);
      setIsAuthenticated(true);
      queryClient.setQueryData('me', response);
    },
    onError: (err: Error) => {
      console.error('Login error:', err);
      setCurrentUser(null);
      setIsAuthenticated(false);
    },
  });

  // Mutation for registration
  const registerMutation = useMutation(register, {
    onSuccess: (response) => {
      setCurrentUser(response.user);
      setIsAuthenticated(true);
      queryClient.setQueryData('me', response);
    },
    onError: (err: Error) => {
      console.error('Registration error:', err);
      setCurrentUser(null);
      setIsAuthenticated(false);
    },
  });

  // Mutation for logout
  const logoutMutation = useMutation(logout, {
    onSuccess: () => {
      setCurrentUser(null);
      setIsAuthenticated(false);
      queryClient.removeQueries('me'); // Invalidate and remove user data
    },
    onError: (err: Error) => {
      console.error('Logout error:', err);
      // Even if logout API call fails, we should clear local state
      setCurrentUser(null);
      setIsAuthenticated(false);
      queryClient.removeQueries('me');
    },
  });

  // Public functions to be exposed by the context
  const loginUser = useCallback(async (data: LoginFormData) => {
    await loginMutation.mutateAsync(data);
  }, [loginMutation]);

  const registerUser = useCallback(async (data: RegisterFormData) => {
    await registerMutation.mutateAsync(data);
  }, [registerMutation]);

  const logoutUser = useCallback(async () => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

  const authContextValue = {
    user: currentUser,
    isAuthenticated: isAuthenticated,
    isLoading: isLoading || loginMutation.isLoading || registerMutation.isLoading || logoutMutation.isLoading,
    loginUser,
    registerUser,
    logoutUser,
    error: (isError ? error : null) || loginMutation.error || registerMutation.error || logoutMutation.error,
  };

  return <AuthContext.Provider value={authContextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
