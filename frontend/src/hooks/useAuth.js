import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        // apiClient request interceptor will attach the token, but we also
        // attempt to verify and fetch the user object from the backend.
        try {
          const res = await apiClient.get('/auth/me');
          setUser(res.data.user || res.data || null);
          if (apiClient.defaults && apiClient.defaults.headers) {
            apiClient.defaults.headers.common = apiClient.defaults.headers.common || {};
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          }
        } catch (err) {
          console.warn('Token verification failed', err);
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/auth/login', { email, password });
      const { token, user: userData } = response.data;
    // Persist token and set apiClient header immediately so subsequent requests
    // during the same render cycle include Authorization.
    localStorage.setItem('token', token);
    localStorage.setItem('currentUser', JSON.stringify(userData));
    if (apiClient.defaults && apiClient.defaults.headers) {
      apiClient.defaults.headers.common = apiClient.defaults.headers.common || {};
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
      setUser(userData);
      setLoading(false);
      return { ok: true, user: userData };
    } catch (err) {
      setLoading(false);
      return { ok: false, message: err.response?.data?.message || err.message };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    // Remove any cached Authorization header on the api client (if present)
    if (apiClient.defaults && apiClient.defaults.headers) {
      delete apiClient.defaults.headers.common?.Authorization;
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
