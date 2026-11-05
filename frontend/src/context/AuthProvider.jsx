import React, { useState, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import { registerAuthCallbacks } from '../services/api';

// Native JWT decode helper
const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window.atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [role, setRole] = useState(() => localStorage.getItem('user_role'));
  const [username, setUsername] = useState(() => localStorage.getItem('username'));
  const [loading, setLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [isBackendDown, setIsBackendDown] = useState(false);

  const syncAuthState = useCallback((nextToken, nextRole = localStorage.getItem('user_role'), nextUsername = localStorage.getItem('username')) => {
    setToken(nextToken);
    setRole(nextRole);
    setUsername(nextUsername);
    setLoading(false);
  }, []);

  // Sync dark theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('refresh');
    localStorage.removeItem('user_role');
    localStorage.removeItem('username');

    setToken(null);
    setRole(null);
    setUsername(null);
    setLoading(false);
  }, []);

  // Check auth validity on mount
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const refreshToken = localStorage.getItem('refresh');
      
      if (!storedToken) {
        logout();
        return;
      }

      const decoded = decodeToken(storedToken);
      if (!decoded) {
        logout();
        return;
      }

      // Check if access token is expired (giving a 10s grace window)
      const currentTime = Date.now() / 1000;
      if (decoded.exp < currentTime + 10) {
        // Access token is expired. Let's see if we have a refresh token
        if (refreshToken) {
          const decodedRefresh = decodeToken(refreshToken);
          if (decodedRefresh && decodedRefresh.exp > currentTime) {
            // Refresh token is valid. The Axios interceptor or init call will refresh it.
            // The app can keep the session pending until a successful refresh occurs.
            syncAuthState(storedToken);
            return;
          }
        }
        // No valid refresh token or both expired
        logout();
      } else {
        // Token is still valid
        syncAuthState(storedToken);
      }
    };

    initAuth();
  }, [logout, syncAuthState]);

  // Interceptor callback synchronization
  useEffect(() => {
    registerAuthCallbacks({
      onSessionExpired: () => {
        logout();
      },
      onTokenRefreshed: (newToken) => {
        syncAuthState(newToken);
      },
      onBackendDown: (isDown) => {
        setIsBackendDown(isDown);
      }
    });
  }, [logout, syncAuthState]);

  const login = (accessToken, refreshToken, userObj, userRole) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refresh', refreshToken);
    localStorage.setItem('user_role', userRole);
    localStorage.setItem('username', userObj.username);

    syncAuthState(accessToken, userRole, userObj.username);
  };

  const toggleTheme = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const value = {
    token,
    role,
    username,
    isAuthenticated: !!token,
    loading,
    isDarkMode,
    isBackendDown,
    login,
    logout,
    toggleTheme,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
