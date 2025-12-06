import axios from 'axios';

// Centralized axios instance for the frontend.
// - baseURL uses REACT_APP_API_BASE_URL if present, otherwise default to http://localhost:5000/api
// - Request interceptor injects Bearer token from localStorage (if present)
// - Response interceptor handles 401 (unauthenticated) and 403 (forbidden) in a friendly way

const baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5005/api';

const apiClient = axios.create({
  baseURL,
  // Do not set withCredentials unless backend uses cookies/sessions
  // withCredentials: false,
});

// Request interceptor: attach token if present
apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      // localStorage access may throw in some environments; ignore silently
      console.warn('apiClient: could not read localStorage token', err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 and 403
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401) {
      // Not authenticated: remove token and redirect to login
      localStorage.removeItem('token');
      // Optionally, you might want to use a state manager or event emitter instead
      // of a hard redirect in a SPA; this is an explicit fallback.
      console.warn('apiClient: 401 Unauthorized - redirecting to /login');
      try { window.location.href = '/login'; } catch (e) { /* ignore in non-browser env */ }
    } else if (status === 403) {
      // Forbidden: user is authenticated but not allowed
      console.warn('apiClient: 403 Forbidden - insufficient permissions');
      // You can show a user-facing message here, but avoid alert() in library code.
    }
    return Promise.reject(error);
  }
);

export default apiClient;
