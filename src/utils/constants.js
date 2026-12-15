/**
 * Application Constants and Enums (JavaScript)
 * College Student Query & Complaint Management System
 */

export const QUERY_TYPES = {
  NORMAL: 'NORMAL',
  DIRECTOR: 'DIRECTOR',
};

export const QUERY_STATUS = {
  PENDING: 'PENDING',
  IN_REVIEW: 'IN_REVIEW',
  IN_PROGRESS: 'IN_PROGRESS',
  REPLIED: 'REPLIED',
  RESOLVED: 'RESOLVED',
  REOPENED: 'REOPENED',
  OVERDUE: 'OVERDUE',
  REJECTED: 'REJECTED',
  CLOSED: 'CLOSED',
};

export const PRIORITIES = {
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
};

export const USER_ROLES = {
  STUDENT: 'STUDENT',
  DEPARTMENT: 'DEPARTMENT',
  ADMIN: 'ADMIN',
};

export const PORTAL_PERMISSIONS = [
  {
    key: 'can_view_queries',
    label: 'View Queries',
    description: 'View assigned department or portal student queries.',
  },
  {
    key: 'can_reply_queries',
    label: 'Reply to Queries',
    description: 'Send official responses to student complaints.',
  },
  {
    key: 'can_update_status',
    label: 'Update Ticket Status',
    description: 'Change complaint status (In Review, In Progress, Resolved, Closed).',
  },
  {
    key: 'can_view_director_queries',
    label: 'Confidential Director Queue',
    description: 'Access sensitive queries escalated directly to the Director.',
  },
  {
    key: 'can_manage_departments',
    label: 'Manage Departments',
    description: 'Add, edit, enable, or disable institutional departments.',
  },
  {
    key: 'can_manage_staff',
    label: 'Manage Staff Accounts',
    description: 'Add new staff/academic emails and activate or suspend accounts.',
  },
  {
    key: 'can_delete_records',
    label: 'Remove Staff & Records',
    description: 'Permanently remove staff accounts or delete unused departments.',
  },
  {
    key: 'can_view_feedback',
    label: 'View Student Feedback',
    description: 'Monitor student satisfaction ratings and review comments.',
  },
  {
    key: 'can_view_email_logs',
    label: 'View Email Activity Logs',
    description: 'Inspect OTP and notification email delivery audit logs.',
  },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  DEPARTMENT: {
    can_view_queries: true,
    can_reply_queries: true,
    can_update_status: true,
    can_view_director_queries: false,
    can_manage_departments: false,
    can_manage_staff: false,
    can_delete_records: false,
    can_view_feedback: false,
    can_view_email_logs: false,
  },
  ADMIN: {
    can_view_queries: true,
    can_reply_queries: true,
    can_update_status: true,
    can_view_director_queries: false,
    can_manage_departments: true,
    can_manage_staff: false,
    can_delete_records: false,
    can_view_feedback: true,
    can_view_email_logs: true,
  },
};

export const DEPARTMENTS = [
  {
    id: 'ACAD',
    name: 'Academic & Faculty Support',
    shortName: 'Academic Cell',
    email: 'academic@cybrom.edu',
    head: 'Dr. Anand Verma',
    slaHours: 24,
    description: 'Queries related to lectures, faculty guidance, attendance credit, and course syllabus.',
    icon: 'GraduationCap',
    color: 'sky',
  },
  {
    id: 'EXAM',
    name: 'Examination & Evaluation Cell',
    shortName: 'Exam Cell',
    email: 'exam@cybrom.edu',
    head: 'Prof. Rajesh Kulkarni',
    slaHours: 24,
    description: 'Admit cards, semester marksheet discrepancies, revaluation, and backlog queries.',
    icon: 'FileText',
    color: 'indigo',
  },
  {
    id: 'ACCT',
    name: 'Accounts & Fee Section',
    shortName: 'Accounts Office',
    email: 'accounts@cybrom.edu',
    head: 'Rajesh Mathur',
    slaHours: 48,
    description: 'Tuition receipts, refund processing, scholarship adjustments, and no-dues clearance.',
    icon: 'CreditCard',
    color: 'emerald',
  },
  {
    id: 'TNP',
    name: 'Training & Placement Cell (T&P)',
    shortName: 'T&P Cell',
    email: 'placement@cybrom.edu',
    head: 'Prof. Neha Sharma',
    slaHours: 24,
    description: 'Campus placement drives, corporate interviews, internship NOCs, and skill workshops.',
    icon: 'Briefcase',
    color: 'amber',
  },
  {
    id: 'INFRA',
    name: 'IT & Lab Infrastructure Cell',
    shortName: 'IT & Labs',
    email: 'infrastructure@cybrom.edu',
    head: 'Vikas Sen',
    slaHours: 12,
    description: 'Computer lab workstations, Wi-Fi access, cloud servers, development IDEs, and LMS portals.',
    icon: 'Server',
    color: 'cyan',
  },
  {
    id: 'HOSTEL',
    name: 'Hostel & Campus Facilities',
    shortName: 'Campus Living',
    email: 'hostel@cybrom.edu',
    head: 'Major (Retd.) B. S. Rawat',
    slaHours: 24,
    description: 'Hostel allotment, mess food hygiene, library services, security, and transport buses.',
    icon: 'Building2',
    color: 'purple',
  },
];

export const COURSES = [
  'B.Tech - Computer Science & Engineering (CSE)',
  'B.Tech - Artificial Intelligence & Machine Learning (AI/ML)',
  'B.Tech - Data Science & Analytics',
  'B.Tech - Information Technology (IT)',
  'MCA - Master of Computer Applications',
  'BCA - Bachelor of Computer Applications',
  'M.Tech - Advanced Software Engineering',
  'MBA - Information & Technology Management',
];

export const BATCHES = [
  '2022 - 2026',
  '2023 - 2027',
  '2024 - 2028',
  '2025 - 2029',
];

export const QUERY_CATEGORIES = {
  NORMAL: [
    'Academic & Curriculum Issues',
    'Faculty Availability & Doubt Clearing',
    'Examination & Grade Card Dispute',
    'Fee Payment, Receipt & Refund',
    'Placement Drive & Shortlisting Concern',
    'Internship Approval & NOC Document',
    'Lab Equipment & Wi-Fi Connectivity',
    'Hostel Room & Mess Quality',
    'Library Book Access & Digital Library',
    'Administrative Certificate / Bonafide',
    'General Campus Infrastructure',
  ],
  DIRECTOR: [
    'Sensitive Academic Grievance',
    'Departmental Inaction or Escalation',
    'Harassment / Ragging Redressal (Confidential)',
    'Financial Discrepancy / Fee Overcharging',
    'Faculty Unfair Conduct (Confidential)',
    'College Policy / Governance Appeal',
    'Director Direct Intervention Request',
  ],
};

export const STATUS_CONFIG = {
  [QUERY_STATUS.PENDING]: {
    label: 'Pending',
    description: 'Awaiting initial triage by department',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-200',
    textColor: 'text-amber-700',
    dotColor: 'bg-amber-500',
  },
  [QUERY_STATUS.IN_REVIEW]: {
    label: 'In Review',
    description: 'Currently being investigated by staff',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    textColor: 'text-sky-700',
    dotColor: 'bg-sky-500',
  },
  [QUERY_STATUS.IN_PROGRESS]: {
    label: 'In Progress',
    description: 'Actively being worked on by the support team',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    textColor: 'text-blue-700',
    dotColor: 'bg-blue-500',
  },
  [QUERY_STATUS.REPLIED]: {
    label: 'Replied',
    description: 'Response or query update provided',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200',
    textColor: 'text-indigo-700',
    dotColor: 'bg-indigo-500',
  },
  [QUERY_STATUS.RESOLVED]: {
    label: 'Resolved',
    description: 'Resolution provided and query closed',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200',
    textColor: 'text-emerald-700',
    dotColor: 'bg-emerald-500',
  },
  [QUERY_STATUS.REOPENED]: {
    label: 'Reopened',
    description: 'Student requested further assistance',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    textColor: 'text-purple-700',
    dotColor: 'bg-purple-500',
  },
  [QUERY_STATUS.OVERDUE]: {
    label: 'Overdue',
    description: 'Response SLA target exceeded',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    textColor: 'text-rose-700',
    dotColor: 'bg-rose-500',
  },
  [QUERY_STATUS.REJECTED]: {
    label: 'Rejected',
    description: 'Request could not be accepted',
    bgColor: 'bg-rose-50',
    borderColor: 'border-rose-200',
    textColor: 'text-rose-700',
    dotColor: 'bg-rose-500',
  },
  [QUERY_STATUS.CLOSED]: {
    label: 'Closed',
    description: 'Ticket closed and archived',
    bgColor: 'bg-slate-100',
    borderColor: 'border-slate-200',
    textColor: 'text-slate-600',
    dotColor: 'bg-slate-400',
  },
};

export const PRIORITY_CONFIG = {
  [PRIORITIES.NORMAL]: {
    label: 'Normal',
    sla: '48 Hours',
    textColor: 'text-slate-600',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  [PRIORITIES.HIGH]: {
    label: 'High',
    sla: '24 Hours',
    textColor: 'text-amber-700',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  [PRIORITIES.URGENT]: {
    label: 'Urgent',
    sla: '12 Hours',
    textColor: 'text-rose-700',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};
