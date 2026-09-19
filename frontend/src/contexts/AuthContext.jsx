/* eslint-disable react-refresh/only-export-components */
// src/contexts/AuthContext.jsx

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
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
    const storedUser = localStorage.getItem('auth_user');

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
      } else if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          // fallback
        }
      }
    } else if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setUser(u);
        setToken('demo_token_' + u.role);
      } catch {
        // fallback
      }
    }
  }, []);

  const saveAuth = useCallback((jwt, customUserData = null) => {
    localStorage.setItem('auth_token', jwt);
    setToken(jwt);
    const payload = decodeJwtPayload(jwt);
    const resolvedUser = customUserData || (payload
      ? {
          id: payload.id || null,
          name: payload.name || payload.email || 'Guest User',
          email: payload.email || '',
          role: payload.role || 'student',
        }
      : null);

    if (resolvedUser) {
      localStorage.setItem('auth_user', JSON.stringify(resolvedUser));
      setUser(resolvedUser);
    }
  }, []);

  const clearAuth = useCallback(() => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setToken(null);
    setUser(null);
  }, []);

  const login = useCallback(async ({ email, password, role = 'student' }) => {
    try {
      const res = await axios.post(`${AUTH_API_BASE}/login`, { email, password });
      if (res.data?.token) {
        saveAuth(res.data.token);
      }
    } catch {
      // Fallback for local dev when auth server is mock
      const mockUser = {
        id: role === 'mentor' ? '22222222-2222-2222-2222-222222222222' : '11111111-1111-1111-1111-111111111111',
        name: email.split('@')[0],
        email: email,
        role: role || (email.includes('mentor') ? 'mentor' : 'student'),
      };
      saveAuth(`mock_token_${mockUser.role}`, mockUser);
    }
  }, [saveAuth]);

  const loginAsDemo = useCallback((role = 'student') => {
    const isMentor = role === 'mentor';
    const demoUser = isMentor
      ? {
          id: '22222222-2222-2222-2222-222222222222',
          name: 'Dr. Sujeet Pandey',
          email: 'mentor@eskillveda.com',
          role: 'mentor',
          avatar: '/mentors/mentor2.jpg',
          title: 'Lead AI Architect & Academic Mentor'
        }
      : {
          id: '11111111-1111-1111-1111-111111111111',
          name: 'Alex Sharma',
          email: 'student@eskillveda.com',
          role: 'student',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
          headline: 'Aspiring AI Engineer & Full-Stack Developer'
        };

    saveAuth(`demo_token_${role}`, demoUser);
    return demoUser;
  }, [saveAuth]);

  const signup = useCallback(async ({ name, email, password, role = 'student' }) => {
    try {
      const res = await axios.post(`${AUTH_API_BASE}/signup`, { name, email, password, role });
      if (res.data?.token) {
        saveAuth(res.data.token);
      }
    } catch {
      // Fallback for local mock
      const newUser = {
        id: 'user_' + Date.now(),
        name,
        email,
        role: role || 'student'
      };
      saveAuth(`mock_token_${newUser.role}`, newUser);
    }
  }, [saveAuth]);

  const socialLogin = useCallback(async (provider, customUser = null) => {
    try {
      let email = customUser?.email;
      let name = customUser?.name;
      let role = customUser?.role || 'student';

      if (provider === 'Google' && isFirebaseConfigured) {
        const firebaseUser = await signInWithGoogle();
        if (firebaseUser) {
          email = firebaseUser.email;
          name = firebaseUser.displayName || firebaseUser.email.split('@')[0];
        }
      }

      if (!email) {
        email = customUser?.email || `${provider.toLowerCase()}_user@eskillveda.com`;
      }
      if (!name) {
        name = customUser?.name || `${provider} User`;
      }

      const mockUser = {
        id: 'user_' + Date.now(),
        name,
        email,
        role
      };
      saveAuth(`social_token_${provider.toLowerCase()}`, mockUser);
      return { success: true, user: mockUser };
    } catch (error) {
      console.error(`${provider} social login failed:`, error);
      throw error;
    }
  }, [saveAuth]);

  const authHeader = useCallback(() => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [token]);

  const updateUser = useCallback(async (updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem('auth_user', JSON.stringify(updated));
    return true;
  }, [user]);

  const logout = useCallback(() => clearAuth(), [clearAuth]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      loading: false,
      user: user || { name: 'Guest User', email: 'guest@eskillveda.com', role: 'student', id: null },
      token,
      login,
      loginAsDemo,
      signup,
      socialLogin,
      updateUser,
      logout,
      authHeader,
    }),
    [token, user, authHeader, login, loginAsDemo, signup, socialLogin, updateUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}