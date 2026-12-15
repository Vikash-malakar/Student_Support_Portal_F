/**
 * Authentication Service (Department Staff & Admin)
 * Connects directly to Django REST Framework Auth endpoints
 */

import {
  apiRequest,
  ACTIVE_USER_KEY,
  AUTH_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
} from './api.js';
import { USER_ROLES } from '../utils/constants.js';

function normalizeUser(rawUser, token = null) {
  if (!rawUser) return null;
  const isSuperuser = Boolean(
    rawUser.isSuperuser ?? rawUser.is_superuser ?? rawUser.isPrimarySuperuser
  );
  const permissions =
    rawUser.effectivePermissions ||
    rawUser.permissions ||
    {};

  return {
    ...rawUser,
    id: rawUser.id,
    name: rawUser.name || rawUser.full_name || rawUser.username || rawUser.email || '',
    email: rawUser.email || '',
    role: rawUser.role || USER_ROLES.DEPARTMENT,
    isSuperuser,
    is_superuser: isSuperuser,
    permissions,
    departmentId:
      rawUser.departmentId ??
      rawUser.department_id ??
      rawUser.department?.id ??
      rawUser.department?.code ??
      null,
    departmentName:
      rawUser.departmentName ||
      rawUser.department_name ||
      rawUser.department?.name ||
      '',
    allowedDepartmentIds:
      rawUser.allowedDepartmentIds || rawUser.allowed_department_ids || [],
    isActive: rawUser.isActive ?? rawUser.is_active ?? true,
    lastLogin: rawUser.lastLogin || rawUser.last_login || null,
    ...(token ? { token } : {}),
  };
}

export const authService = {
  /**
   * Login user (Department staff or Admin) via Django API
   */
  async login(email, password) {
    const data = await apiRequest(
      '/auth/login/',
      {
        method: 'POST',
        skipAuth: true,
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      }
    );

    const token = data.access || data.token || data.key || '';
    const refresh = data.refresh || '';
    const userPayload = data.user || data;
    const normalizedUser = normalizeUser(userPayload, token);

    if (token) {
      localStorage.setItem(AUTH_TOKEN_KEY, token);
    }
    if (refresh) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refresh);
    }
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalizedUser));

    return normalizedUser;
  },

  /**
   * Verify and refresh logged-in user session from Django backend
   */
  async fetchCurrentUser() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return null;

    try {
      const data = await apiRequest('/auth/me/', { method: 'GET' });
      const activeToken = localStorage.getItem(AUTH_TOKEN_KEY) || token;
      const normalizedUser = normalizeUser(data.user || data, activeToken);
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(normalizedUser));
      return normalizedUser;
    } catch {
      this.clearLocalSession();
      return null;
    }
  },

  /**
   * Get currently stored user session
   */
  getCurrentUser() {
    try {
      const raw = localStorage.getItem(ACTIVE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  clearLocalSession() {
    localStorage.removeItem(ACTIVE_USER_KEY);
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  /**
   * Logout user: blacklist refresh token on backend BEFORE clearing local tokens
   */
  async logout() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);

    if (token) {
      try {
        await apiRequest('/auth/logout/', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ refresh: refresh || '' }),
        });
      } catch {
        // Ignore network errors during logout cleanup
      }
    }

    this.clearLocalSession();
  },

  /**
   * Check if current user is admin
   */
  isAdmin() {
    const user = this.getCurrentUser();
    return Boolean(user && user.role === USER_ROLES.ADMIN);
  },

  /**
   * Check if current user is department staff
   */
  isDepartmentStaff() {
    const user = this.getCurrentUser();
    return Boolean(user && user.role === USER_ROLES.DEPARTMENT);
  },

  /**
   * Get department ID for active staff
   */
  getUserDepartment() {
    const user = this.getCurrentUser();
    return user ? user.departmentId : null;
  },
};
