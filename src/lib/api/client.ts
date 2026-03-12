import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export const setAccessToken = (token: string | null) => {
  if (typeof window !== 'undefined') {
    if (token) {
      // Store in both localStorage (persistent) and memory (performance)
      localStorage.setItem('accessToken', token);
      window.__ACCESS_TOKEN__ = token;
    } else {
      // Clear both storages
      localStorage.removeItem('accessToken');
      delete window.__ACCESS_TOKEN__;
    }
  }
};

export const getAccessToken = () => {
  if (typeof window !== 'undefined') {
    // Check memory first (fast), then fallback to localStorage (persistent)
    if (!window.__ACCESS_TOKEN__) {
      const stored = localStorage.getItem('accessToken');
      if (stored) {
        // Restore to memory cache for subsequent calls
        window.__ACCESS_TOKEN__ = stored;
      }
    }
    return window.__ACCESS_TOKEN__ || null;
  }
  return null;
};

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let refreshPromise: Promise<string> | null = null;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Use globalThis to prevent HMR reset issues
declare global {
  var __AUTH_INITIALIZING__: boolean | undefined;
}

// Functions to control auth initialization state
export const setAuthInitializing = (value: boolean) => {
  if (typeof globalThis !== 'undefined') {
    globalThis.__AUTH_INITIALIZING__ = value;
  }
};

export const isAuthInitializing = () => {
  if (typeof globalThis !== 'undefined') {
    return globalThis.__AUTH_INITIALIZING__ === true;
  }
  return false;
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const url = originalRequest?.url || '';
    const isAuthEndpoint =
      url.endsWith('/auth/login') ||
      url.endsWith('/auth/register') ||
      url.endsWith('/auth/refresh');

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      // If auth is initializing (AuthContext is doing initial refresh),
      // WAIT for it to complete, then retry with the new token
      if (isAuthInitializing() && typeof globalThis !== 'undefined' && globalThis.__AUTH_INIT_STATE__?.promise) {
        console.log('[API Client] Auth initializing, waiting for init to complete before retrying...');
        try {
          await globalThis.__AUTH_INIT_STATE__.promise;
          // Auth init completed — retry with the new token
          const newToken = getAccessToken();
          if (newToken && originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return apiClient(originalRequest);
        } catch {
          return Promise.reject(error);
        }
      }

      originalRequest._retry = true;

      // If already refreshing, queue this request to wait for the existing refresh
      if (isRefreshing && refreshPromise) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers && token) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      // Start new refresh - only one refresh at a time
      isRefreshing = true;
      refreshPromise = (async () => {
        try {
          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
            {},
            { withCredentials: true }
          );

          const newAccessToken = response.data.accessToken;
          setAccessToken(newAccessToken);
          processQueue(null, newAccessToken);

          return newAccessToken;
        } catch (refreshError) {
          processQueue(refreshError as Error, null);

          if (typeof window !== 'undefined') {
            setAccessToken(null);
            // Only redirect if this is a genuine auth failure (not during app initialization)
            const currentPath = window.location.pathname;
            if (!currentPath.startsWith('/?')) {
              window.location.href = '/?login=true';
            }
          }

          throw refreshError;
        } finally {
          isRefreshing = false;
          refreshPromise = null;
        }
      })();

      try {
        const newAccessToken = await refreshPromise;
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return apiClient(originalRequest);
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export { apiClient };
export default apiClient;
