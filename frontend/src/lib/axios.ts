import axios from 'axios';

// Get base URL from env or use default localhost
const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add a request interceptor to inject auth token
axiosInstance.interceptors.request.use(
  (config) => {
    // We can't directly use zustand hook here since it's not a React component,
    // so we retrieve it from localStorage directly if running in the browser.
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
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor for global error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle unauthorized (401) globally
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      // Clear storage and redirect to login
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const api = axiosInstance;
export default axiosInstance;
