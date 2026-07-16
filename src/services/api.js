import axios from 'axios';

// Create central Axios instance pointing to Flask API server
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
});

// Request interceptor: automatically binds Authorization Bearer header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('quiznova_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: automatically handles JWT session expiries (401 Unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear cache fields
      localStorage.removeItem('quiznova_token');
      localStorage.removeItem('quiznova_username');
      localStorage.removeItem('quiznova_userrole');
      
      // Dispatch custom event to notify App.jsx root router to reset its memory states
      window.dispatchEvent(new Event('quiznova-unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
