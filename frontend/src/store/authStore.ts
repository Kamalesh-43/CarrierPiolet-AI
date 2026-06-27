import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, LoginPayload, RegisterPayload } from '../types/auth';
import { api } from '../lib/axios';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  fetchCurrentUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      login: async (payload: LoginPayload) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/login', payload);
          const { user, token } = response.data.data;
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          const err = error as { response?: { data?: { message?: string, errors?: { message: string }[] } } };
          const data = err.response?.data;
          let errorMessage = data?.message || 'Login failed';
          if (data?.errors && data.errors.length > 0) {
            errorMessage = data.errors[0].message;
          }
          set({
            error: errorMessage,
            isLoading: false,
          });
          throw error;
        }
      },

      register: async (payload: RegisterPayload) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/auth/register', payload);
          const { user, token } = response.data.data;
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          const err = error as { response?: { data?: { message?: string, errors?: { message: string }[] } } };
          const data = err.response?.data;
          let errorMessage = data?.message || 'Registration failed';
          if (data?.errors && data.errors.length > 0) {
            errorMessage = data.errors[0].message;
          }
          set({
            error: errorMessage,
            isLoading: false,
          });
          throw error;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await api.post('/auth/logout');
        } catch (error) {
          console.error('Logout API error', error);
        } finally {
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      fetchCurrentUser: async () => {
        if (!get().token) return;
        
        set({ isLoading: true, error: null });
        try {
          const response = await api.get('/auth/me');
          set({
            user: response.data.data,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          console.error('Failed to fetch user', error);
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ token: state.token, isAuthenticated: state.isAuthenticated, user: state.user }),
    }
  )
);
