'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authApi, UserResponse, RegisterDto } from '@/lib/api/auth';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: UserResponse | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterDto) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  setAccessToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Prevent duplicate initialization calls
  const initAuthRef = useRef(false);

  const setAccessToken = useCallback((token: string | null) => {
    setAccessTokenState(token);
    if (typeof window !== 'undefined') {
      if (token) {
        window.__ACCESS_TOKEN__ = token;
      } else {
        delete window.__ACCESS_TOKEN__;
      }
    }
  }, []);

  const refreshToken = useCallback(async () => {
    try {
      const response = await authApi.refresh();
      setAccessToken(response.accessToken);
    } catch (error) {
      console.error('Token refresh failed:', error);
      setAccessToken(null);
      setUser(null);
    }
  }, [setAccessToken]);

  useEffect(() => {
    if (!accessToken) return;

    const interval = setInterval(refreshToken, 14 * 60 * 1000);

    return () => clearInterval(interval);
  }, [accessToken, refreshToken]);

  useEffect(() => {
    // Prevent duplicate initialization
    if (initAuthRef.current) return;
    initAuthRef.current = true;

    const initAuth = async () => {
      try {
        const response = await authApi.refresh();
        setAccessToken(response.accessToken);

        const currentUser = await authApi.getCurrentUser();
        setUser(currentUser);
      } catch (error) {
        setAccessToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []); // Empty deps - only run once on mount

  const login = async (email: string, password: string) => {
    const response = await authApi.login({ email, password });
    setAccessToken(response.accessToken);
    setUser(response.user);
  };

  const register = async (data: RegisterDto) => {
    const response = await authApi.register(data);
    setAccessToken(response.accessToken);
    setUser(response.user);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } finally {
      setAccessToken(null);
      setUser(null);

      // Use hard redirect to ensure complete state reset and immediate navigation
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
  };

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
        setAccessToken,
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

declare global {
  interface Window {
    __ACCESS_TOKEN__?: string;
  }
}
