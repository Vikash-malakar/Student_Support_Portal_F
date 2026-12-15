/**
 * Centralized API Communication Service
 * Connects directly to the Django REST Framework backend (via VITE_API_BASE_URL).
 */

import { formatFileSize } from '../utils/formatters.js';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'cybrom_auth_token';
export const REFRESH_TOKEN_KEY = 'cybrom_refresh_token';
export const ACTIVE_USER_KEY = 'cybrom_active_user';

let refreshPromise = null;

async function refreshAccessToken() {
  const refresh = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refresh) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh }),
        });
        if (!res.ok) {
          localStorage.removeItem(AUTH_TOKEN_KEY);
          localStorage.removeItem(REFRESH_TOKEN_KEY);
          localStorage.removeItem(ACTIVE_USER_KEY);
          return null;
        }
        const data = await res.json().catch(() => ({}));
        if (data.access) {
          localStorage.setItem(AUTH_TOKEN_KEY, data.access);
        }
        if (data.refresh) {
          localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
        }
        return data.access || null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

/**
 * Normalize backend query object so both camelCase and snake_case properties
 * work seamlessly across Student, Department, and Admin views.
 */
export function normalizeQueryRecord(raw) {
  if (!raw || typeof raw !== 'object') return raw;

  const queryId = raw.queryId || raw.ticket_id || raw.query_id || raw.id || '';
  const queryType = raw.queryType || raw.query_type || 'NORMAL';
  const departmentId =
    raw.departmentId !== undefined
      ? raw.departmentId
      : raw.department_id !== undefined
      ? raw.department_id
      : raw.department?.id || raw.department?.code || null;
  const departmentName =
    raw.departmentName ||
    raw.department_name ||
    raw.department?.name ||
    (queryType === 'DIRECTOR' ? 'DIRECTORATE (Private & Confidential)' : '');

  const studentDetailsRaw = raw.studentDetails ?? raw.student_details ?? null;
  const studentDetails = studentDetailsRaw
    ? {
        fullName:
          studentDetailsRaw.fullName ||
          studentDetailsRaw.full_name ||
          raw.full_name ||
          raw.student_name ||
          '',
        email: studentDetailsRaw.email || raw.email || '',
        mobile: studentDetailsRaw.mobile || raw.mobile || '',
        course: studentDetailsRaw.course || raw.course || '',
        batch: studentDetailsRaw.batch || raw.batch || '',
      }
    : raw.full_name || raw.student_name || raw.email
    ? {
        fullName: raw.full_name || raw.student_name || '',
        email: raw.email || '',
        mobile: raw.mobile || '',
        course: raw.course || '',
        batch: raw.batch || '',
      }
    : null;

  const replies = Array.isArray(raw.replies)
    ? raw.replies.map((r) => ({
        id: r.id,
        author: r.author || r.author_name || 'Staff',
        role: r.role || 'DEPARTMENT',
        message: r.message || '',
        createdAt: r.createdAt || r.created_at || '',
      }))
    : [];

  const feedbackRaw = raw.feedback || null;
  const feedback = feedbackRaw
    ? {
        rating: Number(feedbackRaw.rating || 5),
        comment: feedbackRaw.comment || feedbackRaw.message || '',
        submittedAt:
          feedbackRaw.submittedAt ||
          feedbackRaw.submitted_at ||
          feedbackRaw.created_at ||
          '',
      }
    : null;

  const attachmentRaw = raw.attachment || raw.attachment_info || null;
  const attachment =
    attachmentRaw && typeof attachmentRaw === 'object'
      ? {
          name: attachmentRaw.name || attachmentRaw.filename || 'Attachment',
          size: formatFileSize(attachmentRaw.size),
          type: attachmentRaw.type || attachmentRaw.content_type || '',
          url: attachmentRaw.url || attachmentRaw.file_url || '',
        }
      : typeof attachmentRaw === 'string' && attachmentRaw
      ? {
          name: attachmentRaw.split('/').pop() || 'Attachment',
          size: '',
          type: '',
          url: attachmentRaw,
        }
      : null;

  const latestAdminReply =
    raw.admin_reply ||
    [...replies].reverse().find((r) => r.role === 'ADMIN')?.message ||
    '';

  return {
    ...raw,
    id: raw.id || queryId,
    queryId,
    ticket_id: queryId,
    queryType,
    query_type: queryType,
    departmentId,
    department_id: departmentId,
    departmentName,
    department_name: departmentName,
    category: raw.category || '',
    priority: raw.priority || 'NORMAL',
    subject: raw.subject || raw.title || '',
    description: raw.description || raw.message || '',
    status: raw.status || 'PENDING',
    createdAt: raw.createdAt || raw.created_at || '',
    created_at: raw.created_at || raw.createdAt || '',
    updatedAt: raw.updatedAt || raw.updated_at || '',
    updated_at: raw.updated_at || raw.updatedAt || '',
    deadline: raw.deadline || raw.sla_deadline || '',
    studentDetails,
    full_name: studentDetails?.fullName || raw.full_name || '',
    student_name: studentDetails?.fullName || raw.student_name || '',
    email: studentDetails?.email || raw.email || '',
    mobile: studentDetails?.mobile || raw.mobile || '',
    course: studentDetails?.course || raw.course || '',
    batch: studentDetails?.batch || raw.batch || '',
    admin_reply: latestAdminReply,
    reopen_reason: raw.reopen_reason || '',
    attachment,
    replies,
    feedback,
  };
}

/**
 * Generic HTTP request helper for Django REST Framework endpoints.
 * Automatically refreshes expired JWT access tokens when a refresh token exists.
 */
export async function apiRequest(endpoint, options = {}, _retried = false) {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  const isFormData = options.body instanceof FormData;
  const skipAuth = Boolean(options.skipAuth);

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(!skipAuth && token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fetchOptions = { ...options, headers };
  delete fetchOptions.skipAuth;

  const response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, fetchOptions);

  // Automatic silent JWT refresh on 401 for authenticated endpoints
  if (
    response.status === 401 &&
    !_retried &&
    !skipAuth &&
    !normalizedEndpoint.startsWith('/auth/login') &&
    !normalizedEndpoint.startsWith('/auth/refresh') &&
    localStorage.getItem(REFRESH_TOKEN_KEY)
  ) {
    const newAccess = await refreshAccessToken();
    if (newAccess) {
      return apiRequest(endpoint, options, true);
    }
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage =
      data.detail ||
      data.message ||
      data.error ||
      (typeof data === 'object' && Object.values(data)[0]
        ? Array.isArray(Object.values(data)[0])
          ? Object.values(data)[0][0]
          : String(Object.values(data)[0])
        : null) ||
      `Request failed with status ${response.status}`;
    throw new Error(errorMessage);
  }

  return data;
}

export { API_BASE_URL };
