import axios from 'axios';

// Base URL strictly read from NEXT_PUBLIC_API_URL with default fallback
export const getApiBaseUrl = () => {
  const envUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envUrl) return envUrl;
  return 'http://localhost:5000/api';
};

const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      try {
        const authStorage = localStorage.getItem('auth-storage');
        if (authStorage) {
          const { state } = JSON.parse(authStorage);
          if (state?.token) {
            config.headers['Authorization'] = `Bearer ${state.token}`;
          }
        }
      } catch (error) {
        console.error('Error reading auth token from storage', error);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== 'undefined' && error.response) {
      const status = error.response.status;

      switch (status) {
        case 401:
          // Unauthorized: Clear token and redirect to login
          localStorage.removeItem('auth-storage');
          if (!window.location.pathname.startsWith('/login')) {
            window.location.href = '/login';
          }
          break;
        case 403:
          console.warn('Access Forbidden:', error.response.data?.message || 'Forbidden');
          break;
        case 429:
          console.warn('Rate Limit Exceeded. Please slow down requests.');
          break;
        case 500:
        case 503:
          console.error('Server Error:', error.response.data?.message || 'Internal Server Error');
          break;
      }
    }
    return Promise.reject(error);
  }
);

export const api = axiosInstance;
export default axiosInstance;
