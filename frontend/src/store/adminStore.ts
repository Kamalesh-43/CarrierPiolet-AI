import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { adminService } from '../services/admin.service';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AdminState {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  login: (credentials: any) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      clearError: () => set({ error: null }),

      login: async (credentials: any) => {
        set({ isLoading: true, error: null });
        try {
          const response = await adminService.login(credentials);
          const { admin, token } = response.data;
          set({
            admin,
            token,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({
            error: errorMessage,
            isLoading: false,
          });
          throw error;
        }
      },

      logout: () => {
        set({
          admin: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },
    }),
    {
      name: 'admin-auth-storage',
      partialize: (state) => ({ token: state.token, isAuthenticated: state.isAuthenticated, admin: state.admin }),
    }
  )
);
