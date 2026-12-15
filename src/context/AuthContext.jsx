import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { authService } from '../services/authService.js';
import { USER_ROLES } from '../utils/constants.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function verifySession() {
      const storedUser = authService.getCurrentUser();
      if (!storedUser) {
        if (mounted) setLoading(false);
        return;
      }

      const verifiedUser = await authService.fetchCurrentUser();
      if (mounted) {
        setUser(verifiedUser);
        setLoading(false);
      }
    }

    verifySession();

    return () => {
      mounted = false;
    };
  }, []);

  const login = async (email, password) => {
    const loggedUser = await authService.login(email, password);
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const isAdmin = user?.role === USER_ROLES.ADMIN;
  const isSuperuser = Boolean(user?.isSuperuser || user?.is_superuser);
  const isDepartmentStaff = user?.role === USER_ROLES.DEPARTMENT;
  const departmentId = user?.departmentId ?? null;
  const permissions = useMemo(() => user?.permissions || {}, [user?.permissions]);

  const hasPermission = useCallback(
    (permKey) => {
      if (!user) return false;
      if (isSuperuser) return true;
      return Boolean(permissions[permKey]);
    },
    [user, isSuperuser, permissions]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        isAdmin,
        isSuperuser,
        isDepartmentStaff,
        departmentId,
        permissions,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
