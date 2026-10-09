/* eslint-disable react-refresh/only-export-components */
// src/contexts/AuthContext.jsx

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import axios from 'axios';
import { AUTH_API_BASE } from '../services/api';
import { signInWithGoogle, isConfigured as isFirebaseConfigured } from '../config/firebase';
import { signInWithGoogleOAuth } from '../config/googleAuth';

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
        const isMentorEmail = payload.email.toLowerCase().includes('mentor');
        setUser({
          id: payload.id || null,
          name: payload.name || payload.email,
          email: payload.email,
          role: payload.role || (isMentorEmail ? 'mentor' : 'student'),
        });
      } else if (storedUser) {
        try {
          const parsed = JSON.parse(storedUser);
          if (parsed.email?.toLowerCase().includes('mentor')) {
            parsed.role = 'mentor';
          }
          setUser(parsed);
        } catch {
          // fallback
        }
      }
    } else if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        if (u.email?.toLowerCase().includes('mentor')) {
          u.role = 'mentor';
        }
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
      const res = await axios.post(`${AUTH_API_BASE}/login`, { email, password, role });
      if (res.data?.token) {
        const resolvedRole = role || res.data.user?.role || 'student';
        const userWithRole = {
          ...res.data.user,
          role: resolvedRole
        };
        saveAuth(res.data.token, userWithRole);
        return { success: true, user: userWithRole };
      }
      throw new Error("Login failed. No token received.");
    } catch (err) {
      if (err.response?.data?.message) {
        throw new Error(err.response.data.message);
      }
      // If server is temporarily unreachable, create a local session with their REAL email
      const cleanEmail = email.trim();
      const localUser = {
        id: 'usr_' + Date.now(),
        name: cleanEmail.split('@')[0],
        email: cleanEmail,
        role: role || (cleanEmail.includes('mentor') ? 'mentor' : 'student'),
      };
      saveAuth(`token_${localUser.role}_${Date.now()}`, localUser);
      return { success: true, user: localUser };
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
          avatar: '/mentors/sujeet_pandey.jpg',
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
        const resolvedRole = role || res.data.user?.role || 'student';
        const userWithRole = {
          ...res.data.user,
          role: resolvedRole
        };
        saveAuth(res.data.token, userWithRole);
        return { success: true, user: userWithRole };
      }
      throw new Error("Registration failed. No token received.");
    } catch (err) {
      if (err.response?.data?.message) {
        throw new Error(err.response.data.message);
      }
      const cleanEmail = email.trim();
      const resolvedRole = role || (cleanEmail.toLowerCase().includes('mentor') ? 'mentor' : 'student');
      const newUser = {
        id: 'usr_' + Date.now(),
        name,
        email: cleanEmail,
        role: resolvedRole
      };
      saveAuth(`token_${newUser.role}_${Date.now()}`, newUser);
      return { success: true, user: newUser };
    }
  }, [saveAuth]);

  const socialLogin = useCallback(async (provider, customUser = null, targetRole = null) => {
    try {
      let email = customUser?.email;
      let name = customUser?.name;
      let role = targetRole || customUser?.role || 'student';
      let avatar = customUser?.avatar || null;

      // Real Google OAuth 2.0 Authorization flow
      if (provider === 'Google' && !email) {
        try {
          const googleUser = await signInWithGoogleOAuth();
          if (googleUser?.email) {
            email = googleUser.email;
            name = googleUser.name;
            avatar = googleUser.avatar;
          }
        } catch (gErr) {
          console.warn("[Google GIS] Popup fallback check:", gErr?.message);
          // Try Firebase Google popup fallback if configured
          if (isFirebaseConfigured) {
            try {
              const firebaseUser = await signInWithGoogle();
              if (firebaseUser?.email) {
                email = firebaseUser.email;
                name = firebaseUser.displayName || firebaseUser.email.split('@')[0];
                avatar = firebaseUser.photoURL || null;
              }
            } catch (fbErr) {
              console.warn("[Firebase Google] Popup failed:", fbErr?.message);
              throw gErr;
            }
          } else {
            throw gErr;
          }
        }
      }

      if (!email && customUser?.email) {
        email = customUser.email;
      }
      if (!name && customUser?.name) {
        name = customUser.name;
      }

      if (!email) {
        throw new Error("No authorized email address was received.");
      }

      const cleanEmail = email.trim().toLowerCase();
      const cleanName = (name || cleanEmail.split('@')[0]).trim();
      const isMentorEmail = cleanEmail.includes('mentor') || cleanEmail.includes('sujeetpandey502');
      const resolvedRole = role || targetRole || (isMentorEmail ? 'mentor' : 'student');

      const userPayload = {
        name: cleanName,
        email: cleanEmail,
        role: resolvedRole,
        provider: provider || 'Google',
        avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(cleanName)}`
      };

      // Store user account in database via backend /social-login
      try {
        const response = await axios.post(`${AUTH_API_BASE}/social-login`, userPayload);
        if (response.data?.token) {
          const savedUser = {
            ...(response.data.user || {}),
            ...userPayload,
            role: response.data.user?.role || resolvedRole
          };
          saveAuth(response.data.token, savedUser);
          return { success: true, user: savedUser };
        }
      } catch (backendErr) {
        console.warn("[Auth Backend] Social login request error:", backendErr?.message);
      }

      // Offline / local storage fallback with real credentials
      const localUser = {
        id: customUser?.id || 'usr_' + Date.now(),
        ...userPayload,
        role: resolvedRole
      };
      saveAuth(`social_token_${provider.toLowerCase()}_${Date.now()}`, localUser);
      return { success: true, user: localUser };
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