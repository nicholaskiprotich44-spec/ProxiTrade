import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // 1. Initialize user state straight from local hardware storage to prevent flickering on refresh
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user_node');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(true);

  // Synchronize auth state on app boot or refresh
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user_node');

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch {
          localStorage.removeItem('user_node');
        }
      }

      if (token) {
        try {
          // 🎯 VERIFIED ROUTE PATH: Points to /api/users/me matching userController setup
          const response = await axios.get('/api/users/me', {
            headers: { Authorization: `Bearer ${token}` }
          });

          const incomingUser = response.data.user || response.data;
          setUser(incomingUser);
          localStorage.setItem('user_node', JSON.stringify(incomingUser));
        } catch (error) {
          console.error("Session re-authentication failed:", error);
          if (!savedUser) {
            logout();
          }
        }
      } else {
        localStorage.removeItem('user_node');
        setUser(null);
      }
      setLoading(false);
    };
    initializeAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post('/api/users/login', { email, password });
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user_node', JSON.stringify(userData)); // Commit payload cache
      setUser(userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Authentication framework failure.'
      };
    }
  };

  // 🎯 FIXED: Destructured phoneNumber and profileImage explicitly out of the unified argument object
  const register = async ({ username, email, password, phoneNumber, accountType, location, profileImage }) => {
    try {
      const normalizedAccountType = accountType || 'casual';
      const normalizedLocation = location || null;
      const normalizedPhone = phoneNumber || null;

      let payload;
      let config = {};

      if (profileImage instanceof File || profileImage instanceof Blob) {
        const formData = new FormData();
        formData.append('username', username);
        formData.append('email', email);
        formData.append('password', password);
        formData.append('accountType', normalizedAccountType);
        if (normalizedLocation) formData.append('location', normalizedLocation);
        if (normalizedPhone) formData.append('phoneNumber', normalizedPhone);
        formData.append('profileImage', profileImage);
        payload = formData;
      } else {
        payload = {
          username,
          email,
          password,
          accountType: normalizedAccountType,
          location: normalizedLocation,
          phoneNumber: normalizedPhone,
          ...(typeof profileImage === 'string' && profileImage.trim() ? { profileImage: profileImage.trim() } : {})
        };
      }

      const response = await axios.post('/api/users/register', payload, config);

      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user_node', JSON.stringify(userData)); // Commit payload cache
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error("CRITICAL BACKEND REGISTRATION REJECTION:", error.response?.data);
      const validationMsg = error.response?.data?.errors?.[0]?.msg;
      return {
        success: false,
        message: validationMsg || error.response?.data?.message || error.response?.data?.error || 'Schema write validation failure.'
      };
    }
  };

  // Google sign-in / sign-up: `credential` is the ID token from Google Identity Services.
  // `extra` ({accountType, location}) is only used when the Google account is new to ProxiTrade.
  const googleLogin = async (credential, extra = {}) => {
    try {
      const response = await axios.post('/api/users/google', { credential, ...extra });
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user_node', JSON.stringify(userData));
      setUser(userData);
      return { success: true, isNew: !!response.data.isNew };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || (error.request && !error.response ? 'Cannot reach the server. Check your internet connection and try again.' : 'Google sign-in failed. Please try again.')
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user_node'); // Purge payload cache
    setUser(null);
  };

  // ✅ Live context synchronize handler for profile alterations loop
  const updateUser = (newUserData) => {
    setUser((prev) => {
      const updated = { ...prev, ...newUserData };
      localStorage.setItem('user_node', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, register, googleLogin, logout, updateUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);