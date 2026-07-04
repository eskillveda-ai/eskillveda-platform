/* eslint-disable react-refresh/only-export-components */
// src/contexts/AuthContext.jsx

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
// Make sure you have a config file for your API base URL
// For example: export const AUTH_API_BASE = 'http://localhost:5000';
import { AUTH_API_BASE } from '../services/api';
import { signInWithGoogle, isConfigured as isFirebaseConfigured } from '../config/firebase';

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      setToken(storedToken);
      const payload = decodeJwtPayload(storedToken);
      if (payload?.email) {
        setUser({
          id: payload.id || null,
          name: payload.name || payload.email,
          email: payload.email,
          role: payload.role || 'student',
        });
      }
    }
  }, []);

  const saveAuth = useCallback((jwt) => {
    localStorage.setItem('auth_token', jwt);
    setToken(jwt);
    const payload = decodeJwtPayload(jwt);
    setUser(
      payload
        ? {
            id: payload.id || null,
            name: payload.name || payload.email || 'Guest User',
            email: payload.email || '',
            role: payload.role || 'student',
          }
        : null
    );
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
  }, []);

  // ==========================================================
  // ==      THIS IS THE CODE THAT WAS MISSING             ==
  // ==========================================================
  const login = useCallback(async ({ email, password }) => {
    try {
      const res = await axios.post(`${AUTH_API_BASE}/login`, { email, password });
      if (res.data?.token) {
        saveAuth(res.data.token);
      }
    } catch (error) {
      console.error("Login failed:", error);
      throw error; // Re-throw error to be caught by the component
    }
  }, [saveAuth]);

  const signup = useCallback(async ({ name, email, password, role }) => {
    try {
      const res = await axios.post(`${AUTH_API_BASE}/signup`, { name, email, password, role });
      if (res.data?.token) {
        saveAuth(res.data.token);
      }
    } catch (error) {
      console.error("Signup failed:", error);
      throw error; // Re-throw error to be caught by the component
    }
  }, [saveAuth]);

  const socialLogin = useCallback(async (provider, customUser = null) => {
    try {
      let email = customUser?.email;
      let name = customUser?.name;
      let role = customUser?.role || 'student';
      let mode = 'demo';

      if (provider === 'Google' && isFirebaseConfigured) {
        // Trigger real Google authentication via Firebase
        const firebaseUser = await signInWithGoogle();
        if (firebaseUser) {
          email = firebaseUser.email;
          name = firebaseUser.displayName || firebaseUser.email.split('@')[0];
          mode = 'live';
        }
      }

      // Fallback details if they were not populated by Firebase (e.g. demo mode or other providers)
      if (!email) {
        email = customUser?.email || `${provider.toLowerCase()}_user@eskillveda.com`;
      }
      if (!name) {
        name = customUser?.name || `${provider} User`;
      }

      const res = await axios.post(`${AUTH_API_BASE}/social-login`, {
        name,
        email,
        role,
        provider
      });
      
      if (res.data?.token) {
        saveAuth(res.data.token);
        return { success: true, user: { name, email, role }, mode };
      }
      throw new Error("No token returned from social login server.");
    } catch (error) {
      console.error(`${provider} social login failed:`, error);
      throw error;
    }
  }, [saveAuth]);

  const authHeader = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const updateUser = useCallback(async (updatedData) => {
    try {
      const res = await axios.put(
        `${AUTH_API_BASE}/profile`,
        updatedData, 
        { headers: authHeader() }
      );
      
      if (res.data?.token) {
        saveAuth(res.data.token);
      }
      return true;
    } catch (error) {
      console.error("Failed to update profile:", error);
      throw error;
    }
  }, [authHeader, saveAuth]);

  const logout = useCallback(() => clearAuth(), [clearAuth]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      loading: false,
      user: user || { name: 'Guest User', email: 'guest@eskillveda.com', role: 'student', id: null },
      token,
      login,
      signup,
      socialLogin,
      updateUser,
      logout,
      authHeader,
    }),
    [token, user, authHeader, login, signup, socialLogin, updateUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}