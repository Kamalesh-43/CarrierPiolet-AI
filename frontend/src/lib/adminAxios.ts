import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const adminAxiosInstance = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

adminAxiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      try {
        const authStorage = localStorage.getItem('admin-auth-storage');
        if (authStorage) {
          const { state } = JSON.parse(authStorage);
          if (state?.token) {
            config.headers['Authorization'] = `Bearer ${state.token}`;
          }
        }
      } catch (error) {
        console.error('Error reading admin token from storage', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

adminAxiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('admin-auth-storage');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

export const adminApi = adminAxiosInstance;
export default adminAxiosInstance;
