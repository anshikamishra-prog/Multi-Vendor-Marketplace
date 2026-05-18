/**
 * context/store.js
 * Zustand global state: auth, cart, UI state.
 * Persisted to localStorage where appropriate.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';

// ── Auth Store ────────────────────────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user   : null,
      token  : null,
      loading: false,

      login: async (email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({ user: data.user, token: data.token, loading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return { success: false, error: err.response?.data?.error || 'Login failed' };
        }
      },

      register: async (name, email, password, role = 'buyer') => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/register', { name, email, password, role });
          set({ user: data.user, token: data.token, loading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return { success: false, error: err.response?.data?.error || 'Registration failed' };
        }
      },

      logout: () => {
        set({ user: null, token: null });
        delete api.defaults.headers.common['Authorization'];
      },

      setUser: (user) => set({ user }),
    }),
    { name: 'vaizai-auth', partialize: (s) => ({ user: s.user, token: s.token }) }
  )
);

// ── Cart Store ────────────────────────────────────────────────────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1, variant = null) => {
        const { items } = get();
        const existingIdx = items.findIndex(
          (i) => i.product._id === product._id &&
                 JSON.stringify(i.variant) === JSON.stringify(variant)
        );

        if (existingIdx >= 0) {
          const updated = [...items];
          updated[existingIdx].quantity += quantity;
          set({ items: updated });
        } else {
          set({ items: [...items, { product, quantity, variant }] });
        }
      },

      removeItem: (productId, variant = null) => {
        set({
          items: get().items.filter(
            (i) => !(i.product._id === productId &&
                     JSON.stringify(i.variant) === JSON.stringify(variant))
          ),
        });
      },

      updateQuantity: (productId, quantity, variant = null) => {
        if (quantity <= 0) { get().removeItem(productId, variant); return; }
        set({
          items: get().items.map((i) =>
            i.product._id === productId && JSON.stringify(i.variant) === JSON.stringify(variant)
              ? { ...i, quantity }
              : i
          ),
        });
      },

      clearCart: () => set({ items: [] }),

      // Computed values (call as functions)
      get total()    { return get().items.reduce((s, i) => s + (i.product.salePrice || i.product.basePrice) * i.quantity, 0); },
      get itemCount(){ return get().items.reduce((s, i) => s + i.quantity, 0); },
    }),
    { name: 'vaizai-cart' }
  )
);

// ── UI Store (non-persisted) ──────────────────────────────────────────────────
export const useUIStore = create((set) => ({
  isMegaMenuOpen  : false,
  isSearchOpen    : false,
  isMobileNavOpen : false,

  openMegaMenu  : () => set({ isMegaMenuOpen: true }),
  closeMegaMenu : () => set({ isMegaMenuOpen: false }),
  toggleSearch  : () => set((s) => ({ isSearchOpen: !s.isSearchOpen })),
  toggleMobileNav: () => set((s) => ({ isMobileNavOpen: !s.isMobileNavOpen })),
}));
