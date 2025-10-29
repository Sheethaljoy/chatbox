import { create } from 'zustand';
import { jwtDecode } from 'jwt-decode';

const useAuthStore = create((set) => ({
  user: null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),

  login: (token) => {
    localStorage.setItem('token', token);
    set({ 
      token, 
      isAuthenticated: true 
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ 
      token: null, 
      user: null, 
      isAuthenticated: false 
    });
  },

  initializeAuth: () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Check if token is expired
        if (decoded.exp * 1000 < Date.now()) {
          localStorage.removeItem('token');
          set({ token: null, user: null, isAuthenticated: false });
        } else {
          set({ token, user: decoded, isAuthenticated: true });
        }
      } catch (error) {
        localStorage.removeItem('token');
        set({ token: null, user: null, isAuthenticated: false });
      }
    }
  },
}));

export default useAuthStore;