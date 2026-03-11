import { getAccessToken } from './api/client';

/**
 * Decode JWT token to get user ID
 * Simple JWT decode without verification (verification happens on backend)
 */
export function getUserIdFromToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const token = getAccessToken();
  if (!token) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub || null;
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
}

/**
 * Get current user data from localStorage
 */
export interface UserData {
  id: string;
  email: string;
  username: string;
  walletAddress?: string | null;
  avatar?: string | null;
  eloRating: number;
  balance: string;
  verified: boolean;
  createdAt: string;
}

export function getCurrentUser(): UserData | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const userStr = localStorage.getItem('user');
  if (!userStr) {
    return null;
  }

  try {
    return JSON.parse(userStr);
  } catch (error) {
    console.error('Failed to parse user data:', error);
    return null;
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!getUserIdFromToken();
}
