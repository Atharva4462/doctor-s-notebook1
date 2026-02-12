import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  isAuthenticated: boolean;
  doctor: { id: string; name: string; email: string; clinic: string } | null;
  token: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      doctor: null,
      token: null,
      login: async (email: string, password: string) => {
        try {
          const res = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          const payload = await res.json();
          if (!res.ok) throw payload;
          const doctor = payload.data;
          const token = doctor.token || null;
          // persist token separately for api helper
          if (token) localStorage.setItem('auth-token', token);
          set({ isAuthenticated: true, doctor, token });
          return true;
        } catch (err) {
          return false;
        }
      },
      logout: () => {
        localStorage.removeItem('auth-token');
        set({ isAuthenticated: false, doctor: null, token: null });
      },
    }),
    { name: 'auth-storage' }
  )
);

// Try to load current user from token on startup
(async () => {
  const token = localStorage.getItem('auth-token');
  if (!token) return;
  try {
    const res = await fetch('http://localhost:5000/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const payload = await res.json();
    if (res.ok && payload.data) {
      const store = useAuthStore.getState();
      useAuthStore.setState({ isAuthenticated: true, doctor: payload.data, token });
    }
  } catch (err) {
    // ignore
  }
})();
