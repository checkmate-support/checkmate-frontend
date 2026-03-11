'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, UserResponse, RegisterDto } from '@/lib/api/auth';
import { setAccessToken, getAccessToken, setAuthInitializing } from '@/lib/api/client';
import { useRouter } from 'next/navigation';

// ============================================================
// GLOBAL INIT STATE — shared across Strict Mode re-mounts
// but RESET on page reload / HMR rebuild.
//
// Key insight: React 19 Strict Mode creates TWO separate
// component instances with their own useState hooks. The
// initAuth() captures Mount 1's setUser/setIsLoading closures,
// but Mount 1 gets unmounted. Mount 2 has its OWN setters.
//
// Solution: Store auth results in globalThis so EVERY mount
// can read from the cache and set its OWN state.
// ============================================================
declare global {
  var __AUTH_INIT_STATE__: {
    pageLoadId: number;
    started: boolean;
    completed: boolean;
    promise: Promise<void> | null;
    result?: { user: UserResponse; token: string } | null;
  } | undefined;
  interface Window {
    __ACCESS_TOKEN__?: string;
  }
}

// Generated fresh every time this module is evaluated (page load OR HMR rebuild)
const PAGE_LOAD_ID = typeof performance !== 'undefined' ? performance.now() : Date.now();

function getInitState() {
  if (typeof globalThis !== 'undefined') {
    // Reset if from a different page load / HMR cycle
    if (!globalThis.__AUTH_INIT_STATE__ || globalThis.__AUTH_INIT_STATE__.pageLoadId !== PAGE_LOAD_ID) {
      globalThis.__AUTH_INIT_STATE__ = {
        pageLoadId: PAGE_LOAD_ID,
        started: false,
        completed: false,
        promise: null,
        result: undefined,
      };
    }
    return globalThis.__AUTH_INIT_STATE__;
  }
  return { pageLoadId: PAGE_LOAD_ID, started: false, completed: false, promise: null, result: undefined as { user: UserResponse; token: string } | null | undefined };
}

interface AuthContextType {
  user: UserResponse | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const refreshToken = useCallback(async () => {
    try {
      const response = await authApi.refresh();
      setAccessToken(response.accessToken);
    } catch (error) {
      console.error('Token refresh failed:', error);
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const currentToken = getAccessToken();
    if (!currentToken) return;

    const interval = setInterval(refreshToken, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, [refreshToken]);

  useEffect(() => {
    const initState = getInitState();

    // ─── CASE 1: Init already completed (from a previous mount in this page load) ───
    if (initState.completed) {
      console.log('[AuthContext] Init already completed, applying cached result');
      // Apply cached result to THIS mount's state
      if (initState.result) {
        setAccessToken(initState.result.token);
        setUser(initState.result.user);
      } else {
        setAccessToken(null);
        setUser(null);
      }
      setIsLoading(false);
      return;
    }

    // ─── CASE 2: Init in progress (started by another mount) ───
    if (initState.started && initState.promise) {
      console.log('[AuthContext] Init already in progress, waiting for existing promise');
      initState.promise
        .then(() => {
          // Read from GLOBAL cache, not from captured closures
          if (initState.result) {
            setAccessToken(initState.result.token);
            setUser(initState.result.user);
          }
          setIsLoading(false);
        })
        .catch(() => {
          setAccessToken(null);
          setUser(null);
          setIsLoading(false);
        })
        .finally(() => {
          setAuthInitializing(false);
        });
      return;
    }

    // ─── CASE 3: First mount — start initialization ───
    initState.started = true;

    const initAuth = async () => {
      try {
        console.log('[AuthContext] Starting auth initialization');
        setAuthInitializing(true);

        console.log('[AuthContext] Calling authApi.refresh()');
        const response = await authApi.refresh();
        console.log('[AuthContext] Refresh completed, got access token');

        setAccessToken(response.accessToken);

        console.log('[AuthContext] Calling authApi.getCurrentUser()');
        const currentUser = await authApi.getCurrentUser();
        console.log('[AuthContext] User fetched:', currentUser.email);

        // Cache result globally so ALL mounts can read it
        initState.result = { user: currentUser, token: response.accessToken };

        // Also set on THIS mount (in case this IS the surviving mount)
        setUser(currentUser);

        console.log('[AuthContext] Auth initialization completed successfully');
      } catch (error: unknown) {
        // 401 from refresh = user is not logged in (expected, not an error)
        const is401 = error instanceof Error && 'response' in error && (error as any).response?.status === 401;
        if (!is401) {
          console.error('[AuthContext] Auth initialization failed:', error);
        }
        initState.result = null;
        setAccessToken(null);
        setUser(null);
      } finally {
        initState.completed = true;
        setAuthInitializing(false);
        console.log('[AuthContext] Cleared auth initializing flag');
        setIsLoading(false);
      }
    };

    initState.promise = initAuth();

    // No cleanup needed — we intentionally do NOT cancel init
  }, []); // Empty deps - only run once on mount

  const login = async (email: string, password: string) => {
    // Reset global init state so next page load can re-init
    const freshState = { pageLoadId: PAGE_LOAD_ID, started: false, completed: false, promise: null, result: undefined as { user: UserResponse; token: string } | null | undefined };
    globalThis.__AUTH_INIT_STATE__ = freshState;
    const response = await authApi.login({ email, password });
    setAccessToken(response.accessToken);
    setUser(response.user);
  };

  const register = async (data: RegisterDto) => {
    const freshState = { pageLoadId: PAGE_LOAD_ID, started: false, completed: false, promise: null, result: undefined as { user: UserResponse; token: string } | null | undefined };
    globalThis.__AUTH_INIT_STATE__ = freshState;
    const response = await authApi.register(data);
    setAccessToken(response.accessToken);
    setUser(response.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      globalThis.__AUTH_INIT_STATE__ = { pageLoadId: PAGE_LOAD_ID, started: false, completed: false, promise: null, result: undefined };
      setAccessToken(null);
      setUser(null);

      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  };

  // Get current token from window storage (single source of truth)
  const accessToken = getAccessToken();

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!accessToken && !!user,
        isLoading,
        login,
        register,
        logout,
        refreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
