'use client';

import { create } from 'zustand';
import { api, loginRequest } from '@/lib/api';
import type { AuthTokens, User } from '@/lib/types';

const TOKEN_KEY = 'shopmaker.tokens';

type AuthState = {
  tokens: AuthTokens | null;
  user: User | null;
  loading: boolean;
  init: () => Promise<void>;
  login: (username: string, password: string) => Promise<User>;
  register: (payload: Record<string, string>) => Promise<void>;
  logout: () => void;
  setTokens: (tokens: AuthTokens | null) => void;
};

function loadTokens(): AuthTokens | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(TOKEN_KEY);
  return raw ? JSON.parse(raw) : null;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  tokens: null,
  user: null,
  loading: true,
  setTokens(tokens) {
    if (typeof window !== 'undefined') {
      if (tokens) localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
      else localStorage.removeItem(TOKEN_KEY);
    }
    set({ tokens });
  },
  async init() {
    const tokens = loadTokens();
    if (!tokens) return set({ loading: false });
    try {
      const user = await api<User>('/auth/me/', { token: tokens.access });
      set({ tokens, user, loading: false });
    } catch {
      get().setTokens(null);
      set({ user: null, loading: false });
    }
  },
  async login(username, password) {
    const tokens = await loginRequest(username, password);
    get().setTokens(tokens);
    const user = await api<User>('/auth/me/', { token: tokens.access });
    set({ user });
    return user;
  },
  async register(payload) {
    await api('/auth/register/', { method: 'POST', body: JSON.stringify(payload) });
  },
  logout() {
    const tokens = get().tokens;
    if (tokens) {
      void api('/auth/logout/', { method: 'POST', token: tokens.access, body: JSON.stringify({ refresh: tokens.refresh }) }).catch(() => undefined);
    }
    get().setTokens(null);
    set({ user: null });
  },
}));
