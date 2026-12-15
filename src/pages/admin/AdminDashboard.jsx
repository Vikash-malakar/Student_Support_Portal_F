import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  ClipboardList,
  ShieldCheck,
  Building2,
  Users,
  MessageSquare,
  Mail,
  Settings,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  Send,
  Plus,
  Power,
  GraduationCap,
  Filter,
  TrendingUp,
  Menu,
  ChevronRight,
  LockKeyhole,
  LogOut,
  Home,
  Trash2,
  KeyRound,
  FileText,
  Download,
  Crown,
  Link2,
  Save,
} from 'lucide-react';

import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { adminService } from '../../services/adminService.js';
import {
  PORTAL_PERMISSIONS,
  DEFAULT_ROLE_PERMISSIONS,
} from '../../utils/constants.js';
import { formatDate } from '../../utils/formatters.js';

const cn = (...classes) => classes.filter(Boolean).join(' ');

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  IN_REVIEW: 'bg-sky-50 text-sky-700 border-sky-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  REPLIED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REOPENED: 'bg-purple-50 text-purple-700 border-purple-200',
  OVERDUE: 'bg-rose-50 text-rose-700 border-rose-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  CLOSED: 'bg-slate-100 text-slate-600 border-slate-200',
};

const STATUS_LABELS = {
  PENDING: 'Pending',
  IN_REVIEW: 'In Review',
  IN_PROGRESS: 'In Progress',
  REPLIED: 'Replied',
  RESOLVED: 'Resolved',
  REOPENED: 'Reopened',
  OVERDUE: 'Overdue',
  REJECTED: 'Rejected',
  CLOSED: 'Closed',
};

function normalizeStatus(status) {
  return String(status || 'PENDING').toUpperCase().replaceAll(' ', '_');
}

function StatusBadge({ status }) {
  const normalized = normalizeStatus(status);

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide',
        STATUS_STYLES[normalized] || 'border-slate-200 bg-slate-50 text-slate-600'
      )}
    >
      {STATUS_LABELS[normalized] || normalized.replaceAll('_', ' ')}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description, accent }) {
  const accentStyles = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100',
    purple: 'bg-violet-50 text-violet-600 border-violet-100',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {value ?? 0}
          </h3>
          {description && (
            <p className="mt-2 text-xs text-slate-500">{description}</p>
          )}
        </div>

        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-transform group-hover:scale-110',
            accentStyles[accent] || accentStyles.blue
          )}
        >
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}

function EmptyState({ message = 'No records found.' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
      <div className="mb-4 rounded-full bg-white p-4 shadow-sm">
        <ClipboardList size={32} className="text-slate-400" />
      </div>
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={cn(
          'max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white shadow-2xl',
          wide ? 'max-w-4xl' : 'max-w-xl'
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <h2 className="text-lg font-bold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </motion.div>
    </div>
  );
}

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-700';

const buttonPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm';

const buttonSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-sm';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, perm: null },
  { id: 'all-queries', label: 'All Queries', icon: ClipboardList, perm: 'can_view_queries' },
  { id: 'director-queries', label: 'Director Queries', icon: ShieldCheck, perm: 'can_view_director_queries' },
  { id: 'departments', label: 'Departments', icon: Building2, perm: 'can_manage_departments' },
  { id: 'staff', label: 'Staff & Permissions', icon: Users, perm: 'can_manage_staff' },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, perm: 'can_view_feedback' },
  { id: 'email-logs', label: 'Email Logs', icon: Mail, perm: 'can_view_email_logs' },
  { id: 'system', label: 'System', icon: Settings, perm: null },
];

export default function AdminDashboard({ setView }) {
  const { user, logout, isSuperuser, hasPermission } = useAuth();
  const toastContext = useToast();

  const showToast = toastContext?.showToast || toastContext?.addToast;

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [analytics, setAnalytics] = useState({});
  const [allQueries, setAllQueries] = useState([]);
  const [directorQueries, setDirectorQueries] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [emailLogs, setEmailLogs] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [selectedQuery, setSelectedQuery] = useState(null);
  const [adminReplyText, setAdminReplyText] = useState('');
  const [adminReplyStatus, setAdminReplyStatus] = useState('RESOLVED');
  const [submittingReply, setSubmittingReply] = useState(false);

  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [editStaffForm, setEditStaffForm] = useState({
    role: 'DEPARTMENT',
    department: '',
    permissions: {},
  });
  const [savingPermissions, setSavingPermissions] = useState(false);

  const [departmentForm, setDepartmentForm] = useState({
    name: '',
    code: '',
    shortName: '',
    head: '',
    email: '',
    slaHours: 24,
    description: '',
    googleSheetId: '',
  });
  const [sheetEdits, setSheetEdits] = useState({});
  const [savingSheetId, setSavingSheetId] = useState(null);

  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    role: 'DEPARTMENT',
    permissions: { ...DEFAULT_ROLE_PERMISSIONS.DEPARTMENT },
  });

  const notify = useCallback(
    (message, type = 'success') => {
      if (typeof toastContext?.[type] === 'function') {
        toastContext[type](message);
      } else if (typeof showToast === 'function') {
        showToast({ message, type });
      } else {
        console.log(`[${type}] ${message}`);
      }
    },
    [toastContext, showToast]
  );

  const visibleNavItems = useMemo(
    () =>
      NAV_ITEMS.filter(
        (item) => !item.perm || isSuperuser || hasPermission(item.perm)
      ),
    [isSuperuser, hasPermission]
  );

  const unwrap = (result) => {
    if (Array.isArray(result)) return result;
    if (Array.isArray(result?.results)) return result.results;
    if (Array.isArray(result?.data)) return result.data;
    if (Array.isArray(result?.data?.results)) return result.data.results;
    return [];
  };

  const safeCall = useCallback(async (fn, allowed, fallback = []) => {
    if (!allowed) return fallback;
    try {
      const result = await fn();
      return result?.data ?? result ?? fallback;
    } catch (err) {
      console.error('Admin fetch error:', err);
      return fallback;
    }
  }, []);

  const loadDashboardData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const [
          analyticsData,
          queriesData,
          directorData,
          departmentsData,
          staffData,
          logsData,
          feedbackData,
        ] = await Promise.all([
          safeCall(() => adminService.getAnalytics(), true, {}),
          safeCall(
            () => adminService.getAllQueries(),
            isSuperuser || hasPermission('can_view_queries'),
            []
          ),
          safeCall(
            () => adminService.getDirectorQueries(),
            isSuperuser || hasPermission('can_view_director_queries'),
            []
          ),
          safeCall(
            () => adminService.getDepartments(),
            isSuperuser ||
              hasPermission('can_manage_departments') ||
              hasPermission('can_manage_staff') ||
              hasPermission('can_view_queries'),
            []
          ),
          safeCall(
            () => adminService.getStaffList(),
            isSuperuser || hasPermission('can_manage_staff'),
            []
          ),
          safeCall(
            () => adminService.getEmailLogs(),
            isSuperuser || hasPermission('can_view_email_logs'),
            []
          ),
          safeCall(
            () => adminService.getFeedback(),
            isSuperuser || hasPermission('can_view_feedback'),
            []
          ),
        ]);

        setAnalytics(analyticsData || {});
        setAllQueries(unwrap(queriesData));
        setDirectorQueries(unwrap(directorData));
        setDepartments(unwrap(departmentsData));
        setStaffList(unwrap(staffData));
        setEmailLogs(unwrap(logsData));
        setFeedbackList(unwrap(feedbackData));
      } catch (err) {
        console.error('Dashboard loading error:', err);
        notify('Unable to load dashboard data.', 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [safeCall, isSuperuser, hasPermission, notify]
  );

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleLogout = async () => {
    await logout();
    setView?.('admin-login');
  };

  const filteredQueries = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return allQueries.filter((query) => {
      const queryStatus = normalizeStatus(query.status);
      const department =
        query.department_name ||
        query.department?.name ||
        query.department ||
        '';

      const matchesSearch =
        !search ||
        [
          query.ticket_id,
          query.queryId,
          query.id,
          query.subject,
          query.title,
          query.full_name,
          query.student_name,
          query.email,
          query.description,
          department,
        ].some((value) => String(value || '').toLowerCase().includes(search));

      const matchesDepartment =
        deptFilter === 'ALL' ||
        String(department).toLowerCase() === deptFilter.toLowerCase();

      const matchesStatus =
        statusFilter === 'ALL' || queryStatus === statusFilter;

      return matchesSearch && matchesDepartment && matchesStatus;
    });
  }, [allQueries, searchQuery, deptFilter, statusFilter]);

  const handleAdminReply = async (event) => {
    event.preventDefault();

    if (!selectedQuery) return;
    if (!adminReplyText.trim()) {
      notify('Please enter a reply before submitting.', 'error');
      return;
    }

    setSubmittingReply(true);
    try {
      await adminService.replyDirectorQuery(
        selectedQuery.queryId || selectedQuery.ticket_id || selectedQuery.id,
        {
          reply: adminReplyText.trim(),
          admin_reply: adminReplyText.trim(),
          status: adminReplyStatus,
        }
      );

      notify('Reply submitted and student notified.', 'success');
      setSelectedQuery(null);
      setAdminReplyText('');
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to submit reply.', 'error');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleAddDepartment = async (event) => {
    event.preventDefault();

    if (!departmentForm.name.trim()) {
      notify('Department name is required.', 'error');
      return;
    }

    try {
      await adminService.createDepartment({
        name: departmentForm.name.trim(),
        code: departmentForm.code.trim(),
        shortName: departmentForm.shortName.trim(),
        head: departmentForm.head.trim(),
        email: departmentForm.email.trim(),
        slaHours: Number(departmentForm.slaHours) || 24,
        description: departmentForm.description.trim(),
        googleSheetId: departmentForm.googleSheetId.trim(),
      });

      notify('Department added successfully.');
      setShowDepartmentModal(false);
      setDepartmentForm({
        name: '',
        code: '',
        shortName: '',
        head: '',
        email: '',
        slaHours: 24,
        description: '',
        googleSheetId: '',
      });
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to add department.', 'error');
    }
  };

  const handleSaveSheetLink = async (department) => {
    const value = (sheetEdits[department.id] ?? department.googleSheetId ?? '').trim();
    try {
      setSavingSheetId(department.id);
      await adminService.updateDepartment(department.id, { googleSheetId: value });
      notify(
        value
          ? 'Google Sheet linked. New complaints for this department will sync to it.'
          : 'Google Sheet unlinked from this department.'
      );
      setSheetEdits((prev) => {
        const next = { ...prev };
        delete next[department.id];
        return next;
      });
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to save the Google Sheet link.', 'error');
    } finally {
      setSavingSheetId(null);
    }
  };

  const handleStaffRoleSelect = (newRole) => {
    const normalized = newRole === 'ADMIN' ? 'ADMIN' : 'DEPARTMENT';
    setStaffForm((current) => ({
      ...current,
      role: normalized,
      department: normalized === 'ADMIN' ? '' : current.department,
      permissions: { ...DEFAULT_ROLE_PERMISSIONS[normalized] },
    }));
  };

  const handleAddStaff = async (event) => {
    event.preventDefault();

    if (!staffForm.name.trim() || !staffForm.email.trim()) {
      notify('Name and email are required.', 'error');
      return;
    }

    if (staffForm.role === 'DEPARTMENT' && !staffForm.department) {
      notify('Please assign a department for department staff.', 'error');
      return;
    }

    try {
      const created = await adminService.createStaff({
        name: staffForm.name.trim(),
        email: staffForm.email.trim().toLowerCase(),
        password: staffForm.password,
        department: staffForm.department || null,
        role: staffForm.role,
        permissions: staffForm.permissions,
      });

      if (created?.generatedPassword) {
        notify(
          `Staff added! Auto-generated password: ${created.generatedPassword} (also emailed).`,
          'success'
        );
      } else {
        notify('Staff member added successfully.');
      }

      setShowStaffModal(false);
      setStaffForm({
        name: '',
        email: '',
        password: '',
        department: '',
        role: 'DEPARTMENT',
        permissions: { ...DEFAULT_ROLE_PERMISSIONS.DEPARTMENT },
      });
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to add staff member.', 'error');
    }
  };

  const openEditPermissions = (staff) => {
    setEditingStaff(staff);
    setEditStaffForm({
      role: staff.role || 'DEPARTMENT',
      department: staff.departmentId ? String(staff.departmentId) : '',
      permissions: {
        ...DEFAULT_ROLE_PERMISSIONS[staff.role === 'ADMIN' ? 'ADMIN' : 'DEPARTMENT'],
        ...(staff.permissions || {}),
      },
    });
  };

  const handleSavePermissions = async (event) => {
    event.preventDefault();
    if (!editingStaff) return;

    if (editStaffForm.role === 'DEPARTMENT' && !editStaffForm.department) {
      notify('Department staff must be assigned to a department.', 'error');
      return;
    }

    setSavingPermissions(true);
    try {
      await adminService.updateStaffPermissions(editingStaff.id, {
        role: editStaffForm.role,
        departmentId: editStaffForm.role === 'DEPARTMENT' ? editStaffForm.department : null,
        permissions: editStaffForm.permissions,
      });
      notify(`Permissions updated for ${editingStaff.email}.`);
      setEditingStaff(null);
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to update permissions.', 'error');
    } finally {
      setSavingPermissions(false);
    }
  };

  const handleDeleteStaff = async (staff) => {
    if (staff.isSuperuser) {
      notify('Primary Superuser account cannot be removed.', 'error');
      return;
    }
    const confirmed = window.confirm(
      `Remove staff account "${staff.name}" (${staff.email}) permanently?`
    );
    if (!confirmed) return;

    try {
      await adminService.deleteStaff(staff.id);
      notify(`Removed ${staff.email} successfully.`);
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to remove staff account.', 'error');
    }
  };

  const toggleDepartment = async (department) => {
    try {
      await adminService.toggleDepartment(department.id, {
        is_active: !(department.is_active ?? department.active ?? true),
      });
      notify('Department status updated.');
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to update department status.', 'error');
    }
  };

  const toggleStaff = async (staff) => {
    try {
      await adminService.toggleStaff(staff.id, {
        is_active: !(staff.is_active ?? staff.active ?? true),
      });
      notify('Staff status updated.');
      await loadDashboardData(true);
    } catch (err) {
      notify(err?.message || 'Failed to update staff status.', 'error');
    }
  };

  const openQuery = (query, director = false) => {
    setSelectedQuery({
      ...query,
      _isDirector: director || query.queryType === 'DIRECTOR',
    });
    setAdminReplyText(
      query.admin_reply || query.reply || query.response || ''
    );
    const current = normalizeStatus(query.status);
    setAdminReplyStatus(
      ['RESOLVED', 'REJECTED', 'CLOSED'].includes(current)
        ? current
        : 'RESOLVED'
    );
  };

  const totalQueries =
    analytics.total_queries ?? analytics.totalQueries ?? allQueries.length;

  const pendingQueries =
    analytics.pending_queries ??
    analytics.pending ??
    allQueries.filter((q) => normalizeStatus(q.status) === 'PENDING').length;

  const resolvedQueries =
    analytics.resolved_queries ??
    analytics.resolved ??
    allQueries.filter((q) => normalizeStatus(q.status) === 'RESOLVED').length;

  const activeDepartments = departments.filter(
    (department) => department.is_active ?? department.active ?? true
  ).length;

  const activeStaff = staffList.filter(
    (staff) => staff.is_active ?? staff.active ?? true
  ).length;

  const renderHeader = () => (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
            aria-label="Toggle navigation"
          >
            <Menu size={22} />
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <GraduationCap size={24} />
            </div>
            <div className="hidden min-w-0 sm:block">
              <h1 className="truncate text-base font-bold leading-none text-slate-900">
                Cybrom Admin
              </h1>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Support Workspace
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {setView && (
            <button
              type="button"
              onClick={() => setView('student-landing')}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 sm:inline-flex"
            >
              <Home size={15} />
              Portal Home
            </button>
          )}

          <div className="hidden text-right sm:block">
            <p className="flex items-center justify-end gap-1.5 text-sm font-bold leading-none text-slate-900">
              {isSuperuser && <Crown size={14} className="text-amber-500" />}
              {user?.name || user?.full_name || 'Administrator'}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {isSuperuser ? 'Superuser (Full Control)' : 'Admin Account'}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-100 bg-blue-50 text-sm font-bold text-blue-600">
            {(user?.name || user?.full_name || 'A').charAt(0).toUpperCase()}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            title="Sign Out"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut size={15} />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );

  const renderSidebar = () => (
    <>
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed bottom-0 left-0 top-[72px] z-40 flex w-[280px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out lg:sticky lg:top-[72px] lg:z-10 lg:h-[calc(100vh-72px)] lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="px-5 pb-3 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Main Menu
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6">
          {visibleNavItems.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition-all',
                  active
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <Icon
                  size={20}
                  className={cn(
                    'transition-colors',
                    active ? 'text-blue-100' : 'text-slate-400 group-hover:text-slate-600'
                  )}
                />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight size={18} className="opacity-70" />}
                {id === 'director-queries' && directorQueries.length > 0 && (
                  <span className="flex h-5 items-center justify-center rounded-full bg-rose-500 px-2 text-[10px] font-bold text-white shadow-sm">
                    {directorQueries.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <LockKeyhole size={16} className="text-blue-600" />
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                {isSuperuser ? 'Superuser Session' : 'Scoped Admin Session'}
              </span>
            </div>
            <p className="mt-2 break-all text-xs leading-relaxed text-slate-500">
              {user?.email}
            </p>
          </div>
        </div>
      </aside>
    </>
  );

  const renderPageHeading = (title, subtitle, action) => (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );

  const renderOverview = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {renderPageHeading(
        'Dashboard Overview',
        'Monitor platform activity, queries, and system status.',
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => loadDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Sync Data
        </button>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Queries"
          value={totalQueries}
          icon={ClipboardList}
          accent="blue"
          description="All time submissions"
        />
        <StatCard
          title="Pending Review"
          value={pendingQueries}
          icon={Clock}
          accent="amber"
          description="Awaiting action"
        />
        <StatCard
          title="Resolved"
          value={resolvedQueries}
          icon={CheckCircle2}
          accent="green"
          description="Successfully handled"
        />
        <StatCard
          title="Departments"
          value={activeDepartments}
          icon={Building2}
          accent="purple"
          description={`${activeStaff} active staff accounts`}
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Recent Queries</h3>
              <p className="mt-1 text-sm text-slate-500">
                Latest student submissions needing attention
              </p>
            </div>

            {(isSuperuser || hasPermission('can_view_queries')) && (
              <button
                type="button"
                onClick={() => setActiveTab('all-queries')}
                className="group flex items-center gap-1 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700"
              >
                View All
                <ChevronRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>
            )}
          </div>

          {allQueries.length === 0 ? (
            <EmptyState message="No queries have been submitted yet." />
          ) : (
            <div className="space-y-4">
              {allQueries.slice(0, 5).map((query) => (
                <button
                  type="button"
                  key={query.id}
                  onClick={() => openQuery(query)}
                  className="group flex w-full flex-col gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-slate-200 hover:bg-white hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-slate-400">
                        #{query.ticket_id || query.id}
                      </span>
                      {query.queryType === 'DIRECTOR' && (
                        <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                          DIRECTOR
                        </span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-base font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                      {query.subject || query.title || 'Untitled Query'}
                    </p>
                    <div className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-500">
                      <span>
                        {query.full_name || query.student_name || query.email || 'Student'}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span>
                        {query.department_name ||
                          query.department?.name ||
                          query.department ||
                          'General'}
                      </span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={query.status} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 border-b border-slate-100 pb-4">
            <h3 className="text-lg font-bold text-slate-900">System Snapshot</h3>
            <p className="mt-1 text-sm text-slate-500">Overview of platform metrics</p>
          </div>

          <div className="space-y-1">
            {[
              {
                label: 'Total Departments',
                value: departments.length,
                icon: Building2,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
              },
              {
                label: 'Registered Staff',
                value: staffList.length,
                icon: Users,
                color: 'text-indigo-600',
                bg: 'bg-indigo-50',
              },
              {
                label: 'Director Escalations',
                value: analytics.directorQueries ?? directorQueries.length,
                icon: ShieldCheck,
                color: 'text-rose-600',
                bg: 'bg-rose-50',
              },
              {
                label: 'Email Logs Generated',
                value: emailLogs.length,
                icon: Mail,
                color: 'text-emerald-600',
                bg: 'bg-emerald-50',
              },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div
                key={label}
                className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-lg',
                      bg,
                      color
                    )}
                  >
                    <Icon size={18} />
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{label}</span>
                </div>
                <span className="text-base font-bold text-slate-900">{value}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );

  const renderQueryFilters = () => (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center">
      <div className="relative flex-1">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search by ticket ID, student name, or subject..."
          className={cn(inputClass, 'py-3 pl-11')}
        />
      </div>

      <div className="flex shrink-0 flex-wrap gap-3">
        <select
          value={deptFilter}
          onChange={(event) => setDeptFilter(event.target.value)}
          className={cn(inputClass, 'w-auto cursor-pointer py-3')}
          aria-label="Filter by department"
        >
          <option value="ALL">All Departments</option>
          {departments.map((department) => (
            <option key={department.id} value={department.name}>
              {department.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={cn(inputClass, 'w-auto cursor-pointer py-3')}
          aria-label="Filter by status"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="REPLIED">Replied</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REOPENED">Reopened</option>
          <option value="OVERDUE">Overdue</option>
          <option value="REJECTED">Rejected</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>
    </div>
  );

  const renderQueryCards = (queries, director = false) => {
    if (!queries.length) {
      return <EmptyState message="No queries match your current filters." />;
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:hidden">
          {queries.map((query) => (
            <article
              key={query.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    #{query.ticket_id || query.id}
                  </span>
                  <h3 className="mt-1 truncate text-base font-bold text-slate-900">
                    {query.subject || query.title || 'Untitled Query'}
                  </h3>
                </div>
                <StatusBadge status={query.status} />
              </div>

              <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                {query.description || query.message || 'No description provided.'}
              </p>

              <div className="mb-4 flex flex-wrap gap-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                  <Users size={12} />
                  {query.full_name || query.student_name || query.name || 'Unknown'}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                  <Building2 size={12} />
                  {query.department_name ||
                    query.department?.name ||
                    query.department ||
                    'General'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => openQuery(query, director)}
                className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <Eye size={16} className="text-slate-400" />
                Review Details
              </button>
            </article>
          ))}
        </div>

        <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:block">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  {[
                    'Ticket ID',
                    'Student Info',
                    'Subject & Description',
                    'Department',
                    'Status',
                    'Actions',
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {queries.map((query) => (
                  <tr
                    key={query.id}
                    className="group transition-colors hover:bg-slate-50/80"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-bold text-slate-500">
                      #{query.ticket_id || query.id}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">
                        {query.full_name ||
                          query.student_name ||
                          query.name ||
                          'Unknown student'}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {query.email || 'No email provided'}
                      </p>
                    </td>
                    <td className="max-w-md px-6 py-4">
                      <p className="truncate font-bold text-slate-900 transition-colors group-hover:text-blue-600">
                        {query.subject || query.title || 'Untitled Query'}
                      </p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {query.description || query.message || 'No description...'}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-600">
                      {query.department_name ||
                        query.department?.name ||
                        query.department ||
                        'General'}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <StatusBadge status={query.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openQuery(query, director)}
                        className="inline-flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-600 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-blue-50 hover:ring-blue-200"
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    );
  };

  const renderAllQueries = (director = false) => {
    const queries = director ? directorQueries : filteredQueries;

    return (
      <div className="space-y-6">
        {renderPageHeading(
          director ? 'Director Escalations' : 'All Queries',
          director
            ? 'Review sensitive and escalated queries submitted directly to the director level.'
            : 'Search, filter, and manage all student queries and complaints across departments.',
          <button
            type="button"
            className={buttonSecondary}
            onClick={() => loadDashboardData(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh List
          </button>
        )}

        {director && (
          <div className="flex items-start gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-sm">
            <div className="rounded-full bg-rose-100 p-2 text-rose-600">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h3 className="font-bold text-rose-900">Confidential Queue</h3>
              <p className="mt-1 text-sm text-rose-700">
                These records are classified as sensitive and bypass department staff.
              </p>
            </div>
          </div>
        )}

        {!director && renderQueryFilters()}

        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h3 className="text-lg font-bold text-slate-900">
            Results{' '}
            <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">
              {queries.length}
            </span>
          </h3>
          <span className="flex items-center gap-2 text-sm font-medium text-slate-500">
            <Filter size={16} />
            {director ? 'Director Level' : 'Filtered view'}
          </span>
        </div>

        {renderQueryCards(queries, director)}
      </div>
    );
  };

  const renderDepartments = () => (
    <div className="space-y-6">
      {renderPageHeading(
        'Department Management',
        'Configure and organize the departments that handle student queries.',
        (isSuperuser || hasPermission('can_manage_departments')) && (
          <button
            type="button"
            onClick={() => setShowDepartmentModal(true)}
            className={buttonPrimary}
          >
            <Plus size={18} />
            New Department
          </button>
        )
      )}

      {departments.length === 0 ? (
        <EmptyState message="No departments have been configured yet." />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {departments.map((department) => {
            const isActive = department.is_active ?? department.active ?? true;

            return (
              <motion.article
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                key={department.id}
                className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                    <Building2 size={28} />
                  </div>
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold tracking-wide',
                      isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    )}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="mb-6 mt-5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600">
                      {department.code}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {department.slaHours}h SLA
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">
                    {department.name}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-500">
                    {department.description || 'No description configured for this department.'}
                  </p>
                  {(department.head || department.email) && (
                    <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                      {department.head && (
                        <p>
                          <strong>Head:</strong> {department.head}
                        </p>
                      )}
                      {department.email && (
                        <p className="truncate">
                          <strong>Email:</strong> {department.email}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                    <label
                      htmlFor={`sheet-${department.id}`}
                      className="flex items-center gap-1.5 text-xs font-bold text-slate-500"
                    >
                      <Link2 size={14} />
                      Google Sheet sync
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id={`sheet-${department.id}`}
                        type="text"
                        value={sheetEdits[department.id] ?? department.googleSheetId ?? ''}
                        onChange={(e) =>
                          setSheetEdits((prev) => ({ ...prev, [department.id]: e.target.value }))
                        }
                        placeholder="Paste Google Sheet link..."
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveSheetLink(department)}
                        disabled={savingSheetId === department.id}
                        title="Save Google Sheet link"
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-indigo-600 p-1.5 text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
                      >
                        <Save size={14} />
                      </button>
                    </div>
                    {department.googleSheetUrl && (
                      <a
                        href={department.googleSheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-block text-xs font-semibold text-indigo-600 hover:underline"
                      >
                        Open linked sheet →
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-5">
                  <div className="text-xs font-medium text-slate-400">
                    ID: <span className="font-mono text-slate-600">{department.id}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleDepartment(department)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors',
                      isActive
                        ? 'bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-rose-600'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    )}
                  >
                    <Power size={16} />
                    {isActive ? 'Disable' : 'Enable'}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderStaff = () => (
    <div className="space-y-6">
      {renderPageHeading(
        'Staff & Academic Permissions',
        'Add or remove staff/academic emails and assign granular permissions per account.',
        (isSuperuser || hasPermission('can_manage_staff')) && (
          <button
            type="button"
            onClick={() => setShowStaffModal(true)}
            className={buttonPrimary}
          >
            <Plus size={18} />
            Add Staff Member
          </button>
        )
      )}

      {staffList.length === 0 ? (
        <EmptyState message="No staff accounts found in the system." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/50">
                <tr>
                  {['User', 'Role & Department', 'Permissions', 'Status', 'Manage'].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffList.map((staff) => {
                  const active = staff.is_active ?? staff.active ?? true;
                  const grantedCount = PORTAL_PERMISSIONS.filter(
                    (p) => staff.isSuperuser || staff.permissions?.[p.key]
                  ).length;

                  return (
                    <tr key={staff.id} className="transition-colors hover:bg-slate-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold',
                              staff.isSuperuser
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-blue-100 text-blue-700'
                            )}
                          >
                            {staff.isSuperuser ? (
                              <Crown size={18} />
                            ) : (
                              (staff.name || staff.full_name || 'U')
                                .charAt(0)
                                .toUpperCase()
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-bold text-slate-900">
                                {staff.name || staff.full_name || staff.email}
                              </p>
                              {staff.isSuperuser && (
                                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-700 ring-1 ring-amber-200">
                                  Superuser
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-medium text-slate-500">
                              {staff.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex w-fit items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-bold text-indigo-700">
                            {staff.role || 'DEPARTMENT'}
                          </span>
                          <span className="text-xs font-medium text-slate-600">
                            {staff.department_name ||
                              staff.department?.name ||
                              (staff.role === 'ADMIN' ? 'All Departments' : 'Unassigned')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                          <KeyRound size={12} className="text-blue-600" />
                          {staff.isSuperuser
                            ? 'All Permissions (Locked)'
                            : `${grantedCount} / ${PORTAL_PERMISSIONS.length} Granted`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide',
                            active
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          )}
                        >
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              active ? 'bg-emerald-500' : 'bg-slate-400'
                            )}
                          />
                          {active ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {staff.isSuperuser ? (
                          <span className="text-xs font-semibold text-slate-400">
                            Protected Superuser
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {isSuperuser && (
                              <button
                                type="button"
                                onClick={() => openEditPermissions(staff)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 transition-colors hover:bg-blue-100"
                              >
                                <KeyRound size={13} />
                                Permissions
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => toggleStaff(staff)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50"
                            >
                              <Power
                                size={13}
                                className={active ? 'text-amber-500' : 'text-emerald-500'}
                              />
                              {active ? 'Suspend' : 'Activate'}
                            </button>
                            {(isSuperuser || hasPermission('can_delete_records')) && (
                              <button
                                type="button"
                                onClick={() => handleDeleteStaff(staff)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
                                title="Remove staff permanently"
                              >
                                <Trash2 size={13} />
                                Remove
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderFeedback = () => (
    <div className="space-y-6">
      {renderPageHeading(
        'Student Feedback',
        'Monitor platform ratings and feedback submitted by students.'
      )}

      {feedbackList.length === 0 ? (
        <EmptyState message="No feedback has been collected yet." />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {feedbackList.map((feedback, index) => (
            <article
              key={feedback.id || index}
              className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600">
                    {(feedback.name || feedback.student_name || 'A')
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">
                      {feedback.name ||
                        feedback.full_name ||
                        feedback.student_name ||
                        'Anonymous'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {feedback.email || feedback.ticket_id || 'Student'}
                    </p>
                  </div>
                </div>
                {feedback.rating != null && (
                  <div className="flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-600">
                    {feedback.rating} <span className="text-xs text-amber-400">/5</span>
                  </div>
                )}
              </div>

              <div className="mb-4 flex-1 rounded-2xl bg-slate-50 p-4">
                <p className="text-sm italic leading-relaxed text-slate-700">
                  &quot;
                  {feedback.message ||
                    feedback.feedback ||
                    feedback.comment ||
                    'No comment provided.'}
                  &quot;
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-400">
                <span className="font-mono">#{feedback.ticket_id || feedback.queryId}</span>
                {feedback.created_at && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {new Date(feedback.created_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );

  const renderEmailLogs = () => (
    <div className="space-y-6">
      {renderPageHeading(
        'Email Activity Logs',
        'Track system-generated emails and notification statuses.',
        <button
          type="button"
          className={buttonSecondary}
          onClick={() => loadDashboardData(true)}
          disabled={refreshing}
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          Sync Logs
        </button>
      )}

      {emailLogs.length === 0 ? (
        <EmptyState message="No email delivery records found." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/50">
                <tr>
                  {['Recipient', 'Subject / Event', 'Status', 'Timestamp'].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-slate-500"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emailLogs.map((log, index) => {
                  const isSuccess = log.status === 'SENT' || log.success === true;
                  const isPending = log.status === 'PENDING';

                  return (
                    <tr key={log.id || index} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-900">
                        {log.to_email || log.recipient || log.email || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        <p className="font-medium text-slate-800">
                          {log.subject || log.event || 'System Notification'}
                        </p>
                        {log.purpose && (
                          <span className="text-[11px] font-semibold uppercase text-slate-400">
                            {log.purpose}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold',
                            isSuccess
                              ? 'bg-emerald-50 text-emerald-700'
                              : isPending
                              ? 'bg-amber-50 text-amber-700'
                              : 'bg-rose-50 text-rose-700'
                          )}
                        >
                          {isSuccess ? (
                            <CheckCircle2 size={14} />
                          ) : isPending ? (
                            <Clock size={14} />
                          ) : (
                            <AlertCircle size={14} />
                          )}
                          {isSuccess ? 'DELIVERED' : isPending ? 'PENDING' : 'FAILED'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-xs font-medium text-slate-500">
                        {log.created_at
                          ? new Date(log.created_at).toLocaleString()
                          : 'Unknown Date'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderSystem = () => (
    <div className="space-y-6">
      {renderPageHeading(
        'System Status',
        'Review application health, access privileges, and data synchronization.'
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                All Systems Operational
              </h3>
              <p className="text-sm font-medium text-emerald-600">
                JWT Security &amp; RBAC Active
              </p>
            </div>
          </div>
          <p className="flex-1 text-sm leading-relaxed text-slate-600">
            The administrator workspace is securely connected to Django REST APIs with
            role-based access control, granular staff permissions, single-use OTP
            verification, and signed attachment links.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <TrendingUp size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Database Sync</h3>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Total Queries', value: totalQueries },
              { label: 'Director Escalations', value: analytics.directorQueries ?? directorQueries.length },
              { label: 'Registered Departments', value: departments.length },
              { label: 'Admin/Staff Accounts', value: staffList.length },
              { label: 'Email Dispatches', value: emailLogs.length },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between rounded-xl bg-slate-50 p-4"
              >
                <span className="text-sm font-semibold text-slate-600">{stat.label}</span>
                <span className="rounded-lg bg-white px-3 py-1 text-sm font-bold text-slate-900 shadow-sm">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );

  const renderActivePage = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'all-queries':
        return renderAllQueries(false);
      case 'director-queries':
        return renderAllQueries(true);
      case 'departments':
        return renderDepartments();
      case 'staff':
        return renderStaff();
      case 'feedback':
        return renderFeedback();
      case 'email-logs':
        return renderEmailLogs();
      case 'system':
        return renderSystem();
      default:
        return renderOverview();
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-md">
            <RefreshCw size={28} className="animate-spin text-blue-600" />
          </div>
          <p className="text-sm font-bold uppercase tracking-wide text-slate-500">
            Initializing Workspace...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-200">
      {renderHeader()}

      <div className="mx-auto flex w-full max-w-[1440px]">
        {renderSidebar()}

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">{renderActivePage()}</div>

          <footer className="mx-auto mt-16 max-w-6xl border-t border-slate-200 pt-8 text-center sm:text-left">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <div className="flex items-center gap-2 text-slate-500">
                <ShieldCheck size={16} />
                <span className="text-sm font-medium">
                  Cybrom Support Administration Workspace
                </span>
              </div>
              <p className="text-xs font-medium text-slate-400">
                &copy; {new Date().getFullYear()} Cybrom Technology. All rights reserved.
              </p>
            </div>
          </footer>
        </main>
      </div>

      {/* Query Review Modal */}
      {selectedQuery && (
        <Modal
          title={
            selectedQuery._isDirector ? 'Director Escalation Review' : 'Query Review'
          }
          onClose={() => setSelectedQuery(null)}
          wide
        >
          <div className="space-y-6">
            {selectedQuery._isDirector && (
              <div className="flex items-start gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <ShieldCheck size={24} className="shrink-0 text-rose-600" />
                <div>
                  <h4 className="font-bold text-rose-900">Confidential Record</h4>
                  <p className="mt-1 text-sm leading-relaxed text-rose-700">
                    This query was escalated directly to the director. Exercise discretion
                    when reviewing and responding to this submission.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Ticket ID
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                  #{selectedQuery.ticket_id || selectedQuery.id}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Current Status
                </p>
                <div className="mt-1">
                  <StatusBadge status={selectedQuery.status} />
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Priority
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {selectedQuery.priority || 'NORMAL'}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Department
                </p>
                <p className="mt-1 truncate text-sm font-bold text-slate-900">
                  {selectedQuery.department_name ||
                    selectedQuery.department?.name ||
                    selectedQuery.department ||
                    'General Routing'}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-100 bg-slate-50/50 px-5 py-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Submitter Profile
                </h4>
              </div>
              <div className="grid grid-cols-1 divide-y divide-slate-100 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">Name</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {selectedQuery.full_name || selectedQuery.student_name || 'Not provided'}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">Email</p>
                  <p className="mt-1 break-all text-sm font-bold text-slate-900">
                    {selectedQuery.email || 'Not provided'}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">Mobile</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {selectedQuery.mobile || selectedQuery.studentDetails?.mobile || '—'}
                  </p>
                </div>
                <div className="p-4">
                  <p className="text-xs font-medium text-slate-500">Course / Batch</p>
                  <p className="mt-1 text-xs font-bold text-slate-900">
                    {selectedQuery.course || selectedQuery.studentDetails?.course || '—'}
                    {(selectedQuery.batch || selectedQuery.studentDetails?.batch) && (
                      <span className="block font-medium text-slate-500">
                        {selectedQuery.batch || selectedQuery.studentDetails?.batch}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/50 px-5 py-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {selectedQuery.category || 'Query Content'}
                </h4>
                <span className="text-xs font-medium text-slate-400">
                  {selectedQuery.created_at
                    ? formatDate(selectedQuery.created_at)
                    : 'Unknown Date'}
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-slate-900">
                  {selectedQuery.subject || selectedQuery.title || 'Untitled Query'}
                </h3>
                <div className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-5 text-sm leading-relaxed text-slate-700">
                  {selectedQuery.description ||
                    selectedQuery.message ||
                    'No description provided.'}
                </div>

                {selectedQuery.attachment && (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Attached Document
                    </p>
                    <a
                      href={selectedQuery.attachment.url || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50"
                    >
                      <FileText size={18} className="text-blue-600" />
                      <span>{selectedQuery.attachment.name}</span>
                      {selectedQuery.attachment.size && (
                        <span className="text-xs text-slate-500">
                          ({selectedQuery.attachment.size})
                        </span>
                      )}
                      <Download size={15} className="text-blue-600" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {selectedQuery.replies?.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Response History ({selectedQuery.replies.length})
                </h4>
                <div className="max-h-60 space-y-3 overflow-y-auto pr-1">
                  {selectedQuery.replies.map((r) => (
                    <div
                      key={r.id}
                      className={cn(
                        'rounded-xl border p-4 text-sm',
                        r.role === 'ADMIN'
                          ? 'border-blue-200 bg-blue-50/50'
                          : r.role === 'STUDENT'
                          ? 'border-amber-200 bg-amber-50/50'
                          : 'border-slate-200 bg-slate-50'
                      )}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-900">
                          {r.author} <span className="text-slate-400">({r.role})</span>
                        </span>
                        <span className="text-slate-400">{formatDate(r.createdAt)}</span>
                      </div>
                      <p className="whitespace-pre-wrap text-slate-700">{r.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(isSuperuser || hasPermission('can_reply_queries')) && (
              <form
                onSubmit={handleAdminReply}
                className="rounded-2xl border border-blue-100 bg-blue-50/30 p-6"
              >
                <h4 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
                  <MessageSquare size={18} className="text-blue-600" />
                  Administrative Response
                </h4>

                <div className="space-y-5">
                  <div>
                    <label
                      htmlFor="admin-reply"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Official Reply Message
                    </label>
                    <textarea
                      id="admin-reply"
                      rows={4}
                      value={adminReplyText}
                      onChange={(event) => setAdminReplyText(event.target.value)}
                      placeholder="Draft a comprehensive response to the student here..."
                      className={cn(inputClass, 'resize-y')}
                    />
                  </div>

                  <div className="sm:w-1/2">
                    <label
                      htmlFor="reply-status"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Update Ticket Status
                    </label>
                    <select
                      id="reply-status"
                      value={adminReplyStatus}
                      onChange={(event) => setAdminReplyStatus(event.target.value)}
                      className={inputClass}
                    >
                      <option value="IN_REVIEW">In Review</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="REPLIED">Replied (Awaiting Student)</option>
                      <option value="RESOLVED">Mark as Resolved</option>
                      <option value="REJECTED">Reject Request</option>
                      <option value="CLOSED">Close Ticket</option>
                    </select>
                  </div>

                  <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 pt-4 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setSelectedQuery(null)}
                      className={buttonSecondary}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={submittingReply}
                      className={buttonPrimary}
                    >
                      {submittingReply ? (
                        <RefreshCw size={18} className="animate-spin" />
                      ) : (
                        <Send size={18} />
                      )}
                      {submittingReply ? 'Processing...' : 'Send Resolution'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </Modal>
      )}

      {/* Create New Department Modal */}
      {showDepartmentModal && (
        <Modal
          title="Create New Department"
          onClose={() => setShowDepartmentModal(false)}
        >
          <form onSubmit={handleAddDepartment} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="department-name" className={labelClass}>
                  Department Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="department-name"
                  type="text"
                  required
                  value={departmentForm.name}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, name: e.target.value }))
                  }
                  placeholder="e.g., Financial Aid Office"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="department-code" className={labelClass}>
                  Code (Optional)
                </label>
                <input
                  id="department-code"
                  type="text"
                  value={departmentForm.code}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, code: e.target.value }))
                  }
                  placeholder="Auto if blank (e.g. FINAID)"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="department-sla" className={labelClass}>
                  Target SLA (Hours)
                </label>
                <input
                  id="department-sla"
                  type="number"
                  min={1}
                  max={720}
                  value={departmentForm.slaHours}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, slaHours: e.target.value }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="department-head" className={labelClass}>
                  Department Head
                </label>
                <input
                  id="department-head"
                  type="text"
                  value={departmentForm.head}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, head: e.target.value }))
                  }
                  placeholder="e.g., Dr. Sharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="department-email" className={labelClass}>
                  Contact Email
                </label>
                <input
                  id="department-email"
                  type="email"
                  value={departmentForm.email}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, email: e.target.value }))
                  }
                  placeholder="dept@cybrom.edu"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="department-description" className={labelClass}>
                  Functional Description
                </label>
                <textarea
                  id="department-description"
                  rows={3}
                  value={departmentForm.description}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, description: e.target.value }))
                  }
                  placeholder="Briefly describe the responsibilities of this department..."
                  className={cn(inputClass, 'resize-none')}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="department-sheet" className={labelClass}>
                  Google Sheet link (optional)
                </label>
                <input
                  id="department-sheet"
                  type="text"
                  value={departmentForm.googleSheetId}
                  onChange={(e) =>
                    setDepartmentForm((c) => ({ ...c, googleSheetId: e.target.value }))
                  }
                  placeholder="Paste the full Google Sheet URL, e.g. https://docs.google.com/spreadsheets/d/XXXXX/edit"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-slate-500">
                  Every new complaint for this department is also added as a row here.
                  Share the sheet with the service account&rsquo;s email as an Editor first.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowDepartmentModal(false)}
                className={buttonSecondary}
              >
                Discard
              </button>
              <button type="submit" className={buttonPrimary}>
                <Plus size={18} />
                Create Department
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Register Staff Modal with Granular Permissions */}
      {showStaffModal && (
        <Modal
          title="Register Staff / Academic Account"
          onClose={() => setShowStaffModal(false)}
          wide
        >
          <form onSubmit={handleAddStaff} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="staff-name" className={labelClass}>
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  value={staffForm.name}
                  onChange={(e) =>
                    setStaffForm((c) => ({ ...c, name: e.target.value }))
                  }
                  placeholder="Enter staff member's full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="staff-email" className={labelClass}>
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="staff-email"
                  type="email"
                  required
                  value={staffForm.email}
                  onChange={(e) =>
                    setStaffForm((c) => ({ ...c, email: e.target.value }))
                  }
                  placeholder="faculty@cybrom.edu"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="staff-role" className={labelClass}>
                  Access Role
                </label>
                <select
                  id="staff-role"
                  value={staffForm.role}
                  onChange={(e) => handleStaffRoleSelect(e.target.value)}
                  className={inputClass}
                >
                  <option value="DEPARTMENT">Department / Academic Staff</option>
                  {isSuperuser && <option value="ADMIN">Portal Administrator</option>}
                </select>
              </div>

              <div>
                <label htmlFor="staff-department" className={labelClass}>
                  Department Assignment{' '}
                  {staffForm.role === 'DEPARTMENT' && (
                    <span className="text-rose-500">*</span>
                  )}
                </label>
                <select
                  id="staff-department"
                  value={staffForm.department}
                  disabled={staffForm.role === 'ADMIN'}
                  onChange={(e) =>
                    setStaffForm((c) => ({ ...c, department: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">
                    {staffForm.role === 'ADMIN'
                      ? 'All Departments (Admin)'
                      : 'Select department...'}
                  </option>
                  {departments.map((department) => (
                    <option key={department.id} value={department.id}>
                      {department.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="staff-password" className={labelClass}>
                  Initial Password (Min 10 chars, or leave blank to auto-generate)
                </label>
                <input
                  id="staff-password"
                  type="password"
                  value={staffForm.password}
                  onChange={(e) =>
                    setStaffForm((c) => ({ ...c, password: e.target.value }))
                  }
                  placeholder="Leave blank to auto-generate and email credentials"
                  className={inputClass}
                />
              </div>
            </div>

            {isSuperuser && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                  Assign Granular Permissions
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {PORTAL_PERMISSIONS.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-200"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(staffForm.permissions?.[perm.key])}
                        onChange={(e) =>
                          setStaffForm((c) => ({
                            ...c,
                            permissions: {
                              ...c.permissions,
                              [perm.key]: e.target.checked,
                            },
                          }))
                        }
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      <div>
                        <p className="text-xs font-bold text-slate-900">{perm.label}</p>
                        <p className="text-[11px] text-slate-500">{perm.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowStaffModal(false)}
                className={buttonSecondary}
              >
                Cancel
              </button>
              <button type="submit" className={buttonPrimary}>
                <Plus size={18} />
                Register User
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Edit Staff Permissions Modal (Superuser Only) */}
      {editingStaff && (
        <Modal
          title={`Manage Permissions — ${editingStaff.name || editingStaff.email}`}
          onClose={() => setEditingStaff(null)}
          wide
        >
          <form onSubmit={handleSavePermissions} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Access Role</label>
                <select
                  value={editStaffForm.role}
                  onChange={(e) => {
                    const role = e.target.value;
                    setEditStaffForm((c) => ({
                      ...c,
                      role,
                      department: role === 'ADMIN' ? '' : c.department,
                    }));
                  }}
                  className={inputClass}
                >
                  <option value="DEPARTMENT">Department / Academic Staff</option>
                  <option value="ADMIN">Portal Administrator</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Assigned Department</label>
                <select
                  value={editStaffForm.department}
                  disabled={editStaffForm.role === 'ADMIN'}
                  onChange={(e) =>
                    setEditStaffForm((c) => ({ ...c, department: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">
                    {editStaffForm.role === 'ADMIN'
                      ? 'All Departments (Admin)'
                      : 'Select department...'}
                  </option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
                Enabled Capabilities
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PORTAL_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.key}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-blue-200"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(editStaffForm.permissions?.[perm.key])}
                      onChange={(e) =>
                        setEditStaffForm((c) => ({
                          ...c,
                          permissions: {
                            ...c.permissions,
                            [perm.key]: e.target.checked,
                          },
                        }))
                      }
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{perm.label}</p>
                      <p className="text-[11px] text-slate-500">{perm.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setEditingStaff(null)}
                className={buttonSecondary}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingPermissions}
                className={buttonPrimary}
              >
                <KeyRound size={16} />
                {savingPermissions ? 'Saving...' : 'Save Permissions'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
