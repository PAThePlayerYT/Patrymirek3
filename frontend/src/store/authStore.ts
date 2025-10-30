import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  user: { id: string; email: string } | null;
  login: (token: string, user: { id: string; email: string }) => void;
  logout: () => void;
  checkAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({
        token: null,
        isAuthenticated: false,
        user: null,
        login: (token, user) => set({ token, user, isAuthenticated: true }),
        logout: () => set({ token: null, user: null, isAuthenticated: false }),
        checkAuth: () => {
          // This is primarily for rehydrating from localStorage.
          // The actual token validation should happen on the backend.
          const storedState = JSON.parse(localStorage.getItem('auth-store') || '{}');
          const state = storedState.state;
          if (state && state.token && state.user) {
            set({ token: state.token, user: state.user, isAuthenticated: true });
          } else {
            set({ token: null, user: null, isAuthenticated: false });
          }
        },
      }),
      {
        name: 'auth-store', // name of the item in the storage (e.g. localStorage)
      }
    )
  )
);
