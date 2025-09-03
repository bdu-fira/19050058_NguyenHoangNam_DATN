import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (username: string, pass: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('authToken');
      if (storedToken) {
        setToken(storedToken);
        api.setToken(storedToken);
      }
    } catch (e) {
        console.error("Could not read token from local storage", e);
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, pass: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await api.login(username, pass);
      const new_token = response.token;
      setToken(new_token);
      api.setToken(new_token);
      localStorage.setItem('authToken', new_token);
      navigate('/courses');
    } catch (err: any) {
      setError(err.message || 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = useCallback(() => {
    setToken(null);
    api.setToken(null);
    localStorage.removeItem('authToken');
    navigate('/login');
  }, [navigate]);

  const value = {
    isAuthenticated: !!token,
    token,
    isLoading,
    error,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
