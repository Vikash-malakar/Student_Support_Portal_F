/**
 * Directorate Administrator Service
 * Connects to Django REST Framework Admin endpoints for:
 * - Executive analytics
 * - All queries & confidential Director queries
 * - Department & Staff management (including remove & granular permissions)
 * - Student feedback & Email audit logs
 */

import { apiRequest, normalizeQueryRecord } from './api.js';

function normalizeDepartment(dept) {
  if (!dept) return dept;
  const isActive = dept.is_active ?? dept.isActive ?? dept.active ?? true;
  return {
    ...dept,
    id: dept.id ?? dept.code,
    code: dept.code || String(dept.id || ''),
    name: dept.name || '',
    shortName: dept.shortName || dept.short_name || dept.name || '',
    email: dept.email || '',
    head: dept.head || '',
    slaHours: Number(dept.slaHours ?? dept.sla_hours ?? 24),
    description: dept.description || '',
    isActive,
    is_active: isActive,
    googleSheetId: dept.googleSheetId || dept.google_sheet_id || '',
    googleSheetUrl: dept.googleSheetUrl || '',
  };
}

function normalizeStaff(staff) {
  if (!staff) return staff;
  const isActive = staff.is_active ?? staff.isActive ?? staff.active ?? true;
  const isSuperuser = Boolean(
    staff.isSuperuser ?? staff.is_superuser ?? staff.isPrimarySuperuser
  );
  const permissions = staff.effectivePermissions || staff.permissions || {};

  return {
    ...staff,
    id: staff.id,
    name: staff.name || staff.full_name || staff.username || staff.email || '',
    full_name: staff.full_name || staff.name || staff.username || '',
    email: staff.email || '',
    role: staff.role || 'DEPARTMENT',
    isSuperuser,
    is_superuser: isSuperuser,
    permissions,
    departmentId:
      staff.departmentId ??
      staff.department_id ??
      staff.department?.id ??
      staff.department ??
      '',
    departmentName:
      staff.departmentName ||
      staff.department_name ||
      staff.department?.name ||
      '',
    department_name:
      staff.department_name ||
      staff.departmentName ||
      staff.department?.name ||
      '',
    allowedDepartmentIds:
      staff.allowedDepartmentIds || staff.allowed_department_ids || [],
    isActive,
    is_active: isActive,
    lastLogin: staff.lastLogin || staff.last_login || null,
    generatedPassword: staff.generated_password || staff.generatedPassword || null,
  };
}

export const adminService = {
  /**
   * Get executive analytics summary from Django backend
   */
  async getAnalytics() {
    return await apiRequest('/admin/analytics/', { method: 'GET' });
  },

  /**
   * Get all queries across the institution
   */
  async getAllQueries(filters = {}) {
    const params = new URLSearchParams();
    if (filters.type && filters.type !== 'ALL') {
      params.set('type', filters.type);
    }
    if (filters.departmentId && filters.departmentId !== 'ALL') {
      params.set('department_id', filters.departmentId);
    }
    if (filters.status && filters.status !== 'ALL') {
      params.set('status', filters.status);
    }
    if (filters.search && filters.search.trim()) {
      params.set('search', filters.search.trim());
    }

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const data = await apiRequest(`/admin/queries/${queryString}`, {
      method: 'GET',
    });

    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map(normalizeQueryRecord);
  },

  /**
   * Get confidential Director queries
   */
  async getDirectorQueries() {
    const data = await apiRequest('/admin/director-queries/', {
      method: 'GET',
    });
    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map(normalizeQueryRecord);
  },

  /**
   * Reply to any query / Director grievance as Admin
   */
  async replyDirectorQuery(queryId, payload) {
    const replyMessage =
      payload.replyMessage || payload.reply || payload.admin_reply || '';
    const newStatus = payload.newStatus || payload.status || 'RESOLVED';

    const res = await apiRequest(
      `/admin/queries/${encodeURIComponent(queryId)}/reply/`,
      {
        method: 'POST',
        body: JSON.stringify({
          reply: replyMessage,
          replyMessage,
          admin_reply: replyMessage,
          status: newStatus,
          newStatus,
        }),
      }
    );
    return normalizeQueryRecord(res);
  },

  async replyQuery(queryId, payload) {
    return this.replyDirectorQuery(queryId, payload);
  },

  /**
   * Department Management
   */
  async getDepartments() {
    const data = await apiRequest('/admin/departments/', { method: 'GET' });
    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map(normalizeDepartment);
  },

  async addDepartment(deptData) {
    const res = await apiRequest('/admin/departments/', {
      method: 'POST',
      body: JSON.stringify({
        name: deptData.name,
        code: deptData.code || '',
        shortName: deptData.shortName || deptData.short_name || '',
        email: deptData.email || '',
        head: deptData.head || '',
        slaHours: deptData.slaHours ?? deptData.sla_hours ?? 24,
        description: deptData.description || '',
        googleSheetId: deptData.googleSheetId || deptData.google_sheet_id || '',
      }),
    });
    return normalizeDepartment(res);
  },

  async createDepartment(deptData) {
    return this.addDepartment(deptData);
  },

  /**
   * Update a department's details, including its Google Sheet link.
   * Pass only the fields you want to change — unspecified fields are left as-is.
   * Set googleSheetId to '' to unlink the sheet.
   */
  async updateDepartment(deptId, deptData = {}) {
    const body = {};
    if (deptData.name !== undefined) body.name = deptData.name;
    if (deptData.email !== undefined) body.email = deptData.email;
    if (deptData.head !== undefined) body.head = deptData.head;
    if (deptData.description !== undefined) body.description = deptData.description;
    if (deptData.slaHours !== undefined || deptData.sla_hours !== undefined) {
      body.slaHours = deptData.slaHours ?? deptData.sla_hours;
    }
    if (deptData.googleSheetId !== undefined || deptData.google_sheet_id !== undefined) {
      body.googleSheetId = deptData.googleSheetId ?? deptData.google_sheet_id;
    }

    const res = await apiRequest(
      `/admin/departments/${encodeURIComponent(deptId)}/`,
      { method: 'PATCH', body: JSON.stringify(body) }
    );
    return normalizeDepartment(res);
  },

  async toggleDepartmentStatus(deptId, payload = {}) {
    const res = await apiRequest(
      `/admin/departments/${encodeURIComponent(deptId)}/toggle/`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
    return normalizeDepartment(res);
  },

  async toggleDepartment(deptId, payload = {}) {
    return this.toggleDepartmentStatus(deptId, payload);
  },

  async deleteDepartment(deptId) {
    return await apiRequest(
      `/admin/departments/${encodeURIComponent(deptId)}/`,
      { method: 'DELETE' }
    );
  },

  /**
   * Staff Management
   */
  async getStaffList() {
    const data = await apiRequest('/admin/staff/', { method: 'GET' });
    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map(normalizeStaff);
  },

  async getStaff() {
    return this.getStaffList();
  },

  async addStaff(staffData) {
    const normalizedRole =
      staffData.role === 'STAFF' ? 'DEPARTMENT' : staffData.role || 'DEPARTMENT';

    const res = await apiRequest('/admin/staff/', {
      method: 'POST',
      body: JSON.stringify({
        name: staffData.name,
        email: staffData.email?.trim().toLowerCase(),
        password: staffData.password || '',
        department: staffData.department || staffData.departmentId || null,
        departmentId: staffData.departmentId || staffData.department || null,
        allowedDepartments: staffData.allowedDepartments || [],
        role: normalizedRole,
        permissions: staffData.permissions || {},
      }),
    });
    return normalizeStaff(res);
  },

  async createStaff(staffData) {
    return this.addStaff(staffData);
  },

  async toggleStaffStatus(staffId, payload = {}) {
    const res = await apiRequest(
      `/admin/staff/${encodeURIComponent(staffId)}/toggle/`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
    return normalizeStaff(res);
  },

  async toggleStaff(staffId, payload = {}) {
    return this.toggleStaffStatus(staffId, payload);
  },

  async updateStaffPermissions(staffId, payload) {
    const res = await apiRequest(
      `/admin/staff/${encodeURIComponent(staffId)}/permissions/`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }
    );
    return normalizeStaff(res);
  },

  async deleteStaff(staffId) {
    return await apiRequest(
      `/admin/staff/${encodeURIComponent(staffId)}/`,
      {
        method: 'DELETE',
      }
    );
  },

  /**
   * Student Feedback
   */
  async getFeedback() {
    const data = await apiRequest('/admin/feedback/', { method: 'GET' });
    return Array.isArray(data) ? data : data?.results || data?.data || [];
  },

  /**
   * System Email Logs
   */
  async getEmailLogs() {
    const data = await apiRequest('/admin/email-logs/', { method: 'GET' });
    return Array.isArray(data) ? data : data?.results || data?.data || [];
  },
};
