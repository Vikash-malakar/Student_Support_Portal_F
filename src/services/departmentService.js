/**
 * Department / Faculty Service
 * Connects to Django REST Framework department endpoints.
 * Privacy filtering and student identity stripping are enforced on the Django backend.
 */

import { apiRequest, normalizeQueryRecord } from './api.js';

export const departmentService = {
  /**
   * Fetch queries assigned to the authenticated department
   */
  async getQueries(departmentId, filters = {}) {
    const params = new URLSearchParams();
    if (departmentId) params.set('department_id', departmentId);
    if (filters.status && filters.status !== 'ALL') {
      params.set('status', filters.status);
    }
    if (filters.priority && filters.priority !== 'ALL') {
      params.set('priority', filters.priority);
    }
    if (filters.search && filters.search.trim()) {
      params.set('search', filters.search.trim());
    }

    const queryString = params.toString() ? `?${params.toString()}` : '';
    const data = await apiRequest(`/department/queries/${queryString}`, {
      method: 'GET',
    });

    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map(normalizeQueryRecord);
  },

  /**
   * Post a department reply to a query and update its status
   */
  async replyToQuery(queryId, { replyMessage, newStatus, staffName }) {
    const res = await apiRequest(
      `/department/queries/${encodeURIComponent(queryId)}/reply/`,
      {
        method: 'POST',
        body: JSON.stringify({
          replyMessage,
          message: replyMessage,
          newStatus,
          status: newStatus,
          staffName,
          staff_name: staffName,
        }),
      }
    );

    return normalizeQueryRecord(res);
  },

  /**
   * Update query status directly (e.g., Quick Resolve or In Review)
   */
  async updateStatus(queryId, newStatus, staffName) {
    const res = await apiRequest(
      `/department/queries/${encodeURIComponent(queryId)}/status/`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
          newStatus,
          staffName,
          staff_name: staffName,
        }),
      }
    );

    return normalizeQueryRecord(res);
  },
};
