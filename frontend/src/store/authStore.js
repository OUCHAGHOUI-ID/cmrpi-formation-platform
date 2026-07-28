import { jwtDecode } from 'jwt-decode';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { login as loginService, logout as logoutService, getProfile, updateProfile, changePassword } from '../services/auth.service';

const isTokenExpired = (token) => {
  if (!token) return false;
  try {
    const decoded = jwtDecode(token);
    return decoded?.exp ? decoded.exp * 1000 <= Date.now() : false;
  } catch (error) {
    return true;
  }
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      loading: false,

      login: async (credentials) => {
        set({ loading: true });
        try {
          const data = await loginService(credentials);
          set({
            token: data.token,
            user: data.user,
            isAuthenticated: true,
            loading: false,
          });
          return data;
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },

      logout: async () => {
        await logoutService();
        set({ token: null, user: null, isAuthenticated: false, loading: false });
      },

      setUser: (user) => set({ user }),

      updateUser: async (payload) => {
        set({ loading: true });
        try {
          const data = await updateProfile(payload);
          set({ user: data, loading: false });
          return data;
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },

      fetchProfile: async () => {
        if (!get().token) {
          return null;
        }

        set({ loading: true });
        try {
          const profile = await getProfile();
          set({ user: profile, loading: false });
          return profile;
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },

      changePassword: async (payload) => {
        set({ loading: true });
        try {
          const result = await changePassword(payload);
          set({ loading: false });
          return result;
        } catch (error) {
          set({ loading: false });
          throw error;
        }
      },
    }),
    {
      name: 'cmrpi-auth-storage',
      partialize: (state) => ({ token: state.token, user: state.user, isAuthenticated: state.isAuthenticated }),
      onRehydrateStorage: () => (state) => {
        if (state?.token && isTokenExpired(state.token)) {
          localStorage.removeItem('cmrpi-auth-storage');
          useAuthStore.setState({ token: null, user: null, isAuthenticated: false, loading: false });
        }
      },
    }
  )
);
