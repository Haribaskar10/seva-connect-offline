import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthState, User } from '../types';

interface AuthStore extends AuthState {
  login: (role: 'asha' | 'phc', credentials: { username: string; password: string }) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User) => void;
}

// Demo credentials - in production, this would be handled by backend
const DEMO_CREDENTIALS = {
  asha: { username: 'asha123', password: 'health@123' },
  phc: { username: 'phc456', password: 'care@456' }
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      role: null,

      login: async (role, credentials) => {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const validCredentials = DEMO_CREDENTIALS[role];
        
        if (credentials.username === validCredentials.username && 
            credentials.password === validCredentials.password) {
          
          const user: User = {
            id: `${role}_${Date.now()}`,
            name: role === 'asha' ? 'ASHA Worker' : 'PHC Staff',
            role,
            email: `${credentials.username}@health.gov.in`
          };

          set({
            isAuthenticated: true,
            user,
            role
          });
          
          return true;
        }
        
        return false;
      },

      logout: () => {
        set({
          isAuthenticated: false,
          user: null,
          role: null
        });
        // Clear persisted data
        localStorage.removeItem('auth-store');
      },

      setUser: (user) => {
        set({ user });
      }
    }),
    {
      name: 'auth-store'
    }
  )
);