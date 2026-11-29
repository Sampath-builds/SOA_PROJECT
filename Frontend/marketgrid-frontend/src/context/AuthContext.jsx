import { createContext, useContext, useState } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('marketgrid_token') || null;
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('marketgrid_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [loading] = useState(false);

  const login = async (email, password) => {
    // 1. Authenticate with backend and receive raw JWT token
    const jwtToken = await authService.login(email, password);

    // 2. Persist token
    localStorage.setItem('marketgrid_token', jwtToken);
    setToken(jwtToken);

    // 3. Fetch user profile by email
    const userProfile = await userService.getUserByEmail(email);

    // 4. Persist user profile
    localStorage.setItem('marketgrid_user', JSON.stringify(userProfile));
    setUser(userProfile);

    return userProfile;
  };

  const logout = () => {
    localStorage.removeItem('marketgrid_token');
    localStorage.removeItem('marketgrid_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (user && user.email) {
      try {
        const updated = await userService.getUserByEmail(user.email);
        localStorage.setItem('marketgrid_user', JSON.stringify(updated));
        setUser(updated);
        return updated;
      } catch (err) {
        console.error('Failed to refresh user profile', err);
      }
    }
    return null;
  };

  const value = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    role: user ? user.role : null,
    loading,
    login,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
