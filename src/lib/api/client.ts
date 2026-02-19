import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect on login/register 401 errors - let the form handle them
    const url = error.config?.url || '';
    const isAuthEndpoint = url.endsWith('/auth/login') || url.endsWith('/auth/register');
    // Wallet sync endpoints should not trigger a global logout on 401
    const isWalletSyncEndpoint = url.includes('/wallet/connected') || url.includes('/wallet/connect');

    if (error.response?.status === 401 && !isAuthEndpoint && !isWalletSyncEndpoint) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/?login=true';
      }
    }
    return Promise.reject(error);
  }
);

export { apiClient };
export default apiClient;
