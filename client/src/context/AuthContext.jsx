import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCachedSession());

  useEffect(() => {
    let active = true;
    if (authService.getCachedSession()) {
      authService.verifySession().then((verifiedUser) => {
        if (active) {
          setUser(verifiedUser);
        }
      });
    }
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const registerStudent = useCallback(async (payload) => {
    const createdUser = await authService.registerStudent(payload);
    setUser(createdUser);
    return createdUser;
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const updated = await authService.updateOwnProfile(updates);
    setUser(updated);
    return updated;
  }, []);

  const changePassword = useCallback(async (currentPassword, newPassword) => {
    return authService.changePassword(currentPassword, newPassword);
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        registerStudent,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return ctx;
}
