import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../services/api';

// Create the context
export const UserContext = createContext(null);


/**
 * UserProvider wraps the app and provides the logged-in user state
 * to all child components via useUser() hook.
 *
 * On mount it calls /api/user/me to restore session on page refresh.
 * After login, call refreshUser() to update the context from the Login component.
 */
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Fetch current user from the backend session.
   * Called on app load and after login.
   */
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      setUser(null);
      return;
    }

    try {
      const res = await authApi.authMe(); // Fixed: must use /api/auth/me (JWT-validated), not /api/user/me
      if (res.data && res.data.success) {
        setUser(res.data);
        if (res.data.id) {
          localStorage.setItem("facultyId", res.data.id);
        }
      } else {
        clearUser();
      }

    } catch (err) {
      console.error("Session restoration failed:", err);
      clearUser();
    } finally {
      setLoading(false);
    }
  }, []);



  const clearUser = () => {
    setUser(null);
    localStorage.clear(); // Nuclear clear for security
  };


  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    // Optional: call backend logout but don't block on it
    try {
      authApi.logout();
    } catch (e) {
      // ignore
    }
  };

  // On initial mount, try to restore session
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  return (
    <UserContext.Provider value={{ user, setUser, loading, refreshUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

/**
 * Hook to consume user context anywhere in the app.
 * Usage: const { user, loading, refreshUser, logout } = useUser();
 */
export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within a UserProvider');
  return ctx;
};

export default UserContext;
