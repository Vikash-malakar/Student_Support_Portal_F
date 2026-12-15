/**
 * Student Query Management Service
 * Connects to Django REST Framework endpoints for OTP verification,
 * query submission, live ticket tracking, feedback, and reopening.
 */

import { apiRequest, normalizeQueryRecord } from './api.js';

export const queryService = {
  /**
   * Fetch active departments list for student portal & query form
   */
  async getPublicDepartments() {
    const data = await apiRequest('/departments/', { method: 'GET' });
    const list = Array.isArray(data) ? data : data?.results || data?.data || [];
    return list.map((dept) => ({
      ...dept,
      id: dept.id || dept.code,
      code: dept.code || dept.id,
      name: dept.name,
      shortName: dept.shortName || dept.short_name || dept.name,
      email: dept.email || '',
      head: dept.head || '',
      slaHours: Number(dept.slaHours ?? dept.sla_hours ?? 24),
      description: dept.description || '',
      isActive: dept.isActive ?? dept.is_active ?? true,
    }));
  },

  /**
   * Request email verification OTP from Django backend
   */
  async requestEmailOtp(email) {
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid student email address.');
    }

    return await apiRequest('/queries/send-otp/', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
      }),
    });
  },

  /**
   * Verify email OTP via Django backend
   */
  async verifyOtp(email, enteredOtp) {
    const data = await apiRequest('/queries/verify-otp/', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        otp: enteredOtp.trim(),
      }),
    });
    // The backend requires this token on /queries/ to prove the email was
    // verified. The caller MUST hold on to it and pass it to submitQuery().
    return {
      ...data,
      verificationToken: data.verification_token || data.verificationToken || '',
    };
  },

  /**
   * Submit a new student Query / Complaint to Django backend.
   * `verificationToken` is the token returned by verifyOtp() above — without
   * it the backend rejects the submission with 403 "Please verify this email".
   */
  async submitQuery({ studentDetails, queryData, verificationToken }) {
    if (!verificationToken) {
      throw new Error('Your email verification has expired. Please verify your email again.');
    }

    const hasFileObject = queryData.attachment?.file instanceof File;

    let body;
    if (hasFileObject) {
      const formData = new FormData();
      formData.append('full_name', studentDetails.fullName.trim());
      formData.append('email', studentDetails.email.trim().toLowerCase());
      formData.append('mobile', studentDetails.mobile.trim());
      formData.append('course', studentDetails.course);
      formData.append('batch', studentDetails.batch);
      formData.append('query_type', queryData.queryType);
      if (queryData.departmentId) {
        formData.append('department_id', queryData.departmentId);
      }
      if (queryData.departmentName) {
        formData.append('department_name', queryData.departmentName);
      }
      formData.append('category', queryData.category);
      formData.append('priority', queryData.priority);
      formData.append('subject', queryData.subject.trim());
      formData.append('description', queryData.description.trim());
      formData.append('attachment', queryData.attachment.file);
      body = formData;
    } else {
      body = JSON.stringify({
        studentDetails: {
          fullName: studentDetails.fullName.trim(),
          email: studentDetails.email.trim().toLowerCase(),
          mobile: studentDetails.mobile.trim(),
          course: studentDetails.course,
          batch: studentDetails.batch,
        },
        full_name: studentDetails.fullName.trim(),
        email: studentDetails.email.trim().toLowerCase(),
        mobile: studentDetails.mobile.trim(),
        course: studentDetails.course,
        batch: studentDetails.batch,
        queryType: queryData.queryType,
        query_type: queryData.queryType,
        departmentId: queryData.departmentId,
        department_id: queryData.departmentId,
        departmentName: queryData.departmentName,
        department_name: queryData.departmentName,
        category: queryData.category,
        priority: queryData.priority,
        subject: queryData.subject.trim(),
        description: queryData.description.trim(),
        attachment: queryData.attachment || null,
      });
    }

    const res = await apiRequest('/queries/', {
      method: 'POST',
      body,
      headers: { 'X-Email-Verification-Token': verificationToken },
    });

    return normalizeQueryRecord(res);
  },

  /**
   * Track query by Ticket ID
   */
  async getQueryByTrackingId(queryId) {
    const cleanId = queryId.trim().toUpperCase();
    const res = await apiRequest(`/queries/track/${encodeURIComponent(cleanId)}/`, {
      method: 'GET',
    });
    return normalizeQueryRecord(res);
  },

  /**
   * Submit student feedback on resolved query
   */
  async submitFeedback(queryId, { rating, comment }) {
    const cleanId = queryId.trim().toUpperCase();
    const res = await apiRequest(`/queries/${encodeURIComponent(cleanId)}/feedback/`, {
      method: 'POST',
      body: JSON.stringify({
        rating: Number(rating),
        comment: comment || '',
      }),
    });
    return normalizeQueryRecord(res);
  },

  /**
   * Reopen a resolved query
   */
  async reopenQuery(queryId, reason) {
    const cleanId = queryId.trim().toUpperCase();
    const res = await apiRequest(`/queries/${encodeURIComponent(cleanId)}/reopen/`, {
      method: 'POST',
      body: JSON.stringify({
        reason: reason.trim(),
      }),
    });
    return normalizeQueryRecord(res);
  },
};
