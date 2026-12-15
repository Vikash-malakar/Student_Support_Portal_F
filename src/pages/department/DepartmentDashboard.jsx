import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { departmentService } from '../../services/departmentService.js';
import { StatusBadge } from '../../components/StatusBadge.jsx';
import { PriorityBadge } from '../../components/PriorityBadge.jsx';
import StatCard from '../../components/StatCard.jsx';
import Modal from '../../components/Modal.jsx';
import { formatDate, calculateSlaRemaining } from '../../utils/formatters.js';
import { QUERY_STATUS, PRIORITIES } from '../../utils/constants.js';
import {
  Building,
  Search,
  Clock,
  CheckCircle2,
  MessageSquare,
  Send,
  ShieldCheck,
  FileText,
  AlertCircle,
  RefreshCw,
  LogOut,
  ChevronRight,
  ChevronDown,
  Sparkles,
} from 'lucide-react';

// ==========================================
// Utility Classes for Tailwind
// ==========================================
const cn = (...classes) => classes.filter(Boolean).join(' ');

const controlClass =
  'min-h-11 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 shadow-sm outline-none transition-[border-color,box-shadow,background-color] duration-200 hover:border-slate-300 focus-visible:border-blue-500 focus-visible:ring-4 focus-visible:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60';

const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold outline-none transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50';

// ==========================================
// Main Component
// ==========================================
export default function DepartmentDashboard({ setView }) {
  const { user, logout } = useAuth();
  const { success, error } = useToast();

  // ------------------------------------------
  // State Management
  // ------------------------------------------
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected query and reply
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyNewStatus, setReplyNewStatus] = useState(QUERY_STATUS.REPLIED);
  
  // Loading states for actions
  const [submittingReply, setSubmittingReply] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // ------------------------------------------
  // Data Fetching
  // ------------------------------------------
  const fetchDeptQueries = useCallback(async () => {
    if (!user?.departmentId && user?.role !== 'ADMIN') {
      setQueries([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const data = await departmentService.getQueries(user?.departmentId || '', {
        status: statusFilter,
        priority: priorityFilter,
        search: searchQuery,
      });

      setQueries(data);
    } catch (err) {
      error(err.message || 'Failed to load department queries.');
    } finally {
      setLoading(false);
    }
  }, [user?.departmentId, user?.role, statusFilter, priorityFilter, searchQuery, error]);

  useEffect(() => {
    fetchDeptQueries();
  }, [fetchDeptQueries]);

  // ------------------------------------------
  // Derived State (Metrics)
  // ------------------------------------------
  const stats = useMemo(() => {
    const total = queries.length;
    const pending = queries.filter((q) => q.status === QUERY_STATUS.PENDING).length;
    const inReview = queries.filter((q) => q.status === QUERY_STATUS.IN_REVIEW).length;
    const replied = queries.filter((q) => q.status === QUERY_STATUS.REPLIED).length;
    const resolved = queries.filter((q) => q.status === QUERY_STATUS.RESOLVED).length;
    const overdue = queries.filter((q) => q.status === QUERY_STATUS.OVERDUE).length;

    return { total, pending, inReview, replied, resolved, overdue };
  }, [queries]);

  // ------------------------------------------
  // Action Handlers
  // ------------------------------------------
  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selectedQuery || submittingReply) return;

    const message = replyMessage.trim();

    if (message.length < 5) {
      error('Reply message must be at least 5 characters.');
      return;
    }

    try {
      setSubmittingReply(true);

      const updated = await departmentService.replyToQuery(
        selectedQuery.queryId,
        {
          replyMessage: message,
          newStatus: replyNewStatus,
          staffName: user?.name || 'Department Staff',
        }
      );

      success(`Response sent for ticket ${selectedQuery.queryId}`);
      setReplyMessage('');
      setSelectedQuery(updated);
      await fetchDeptQueries();
    } catch (err) {
      error(err.message || 'Failed to submit response.');
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleQuickStatusChange = async (targetQuery, newStatus) => {
    if (!targetQuery || updatingStatus) return;

    try {
      setUpdatingStatus(true);

      const updated = await departmentService.updateStatus(
        targetQuery.queryId,
        newStatus,
        user?.name || 'Department In-Charge'
      );

      success(`Ticket ${targetQuery.queryId} updated to ${newStatus}`);

      if (selectedQuery?.queryId === targetQuery.queryId) {
        setSelectedQuery(updated);
      }
      await fetchDeptQueries();
    } catch (err) {
      error(err.message || 'Failed to update status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setView('department-login');
  };

  // ------------------------------------------
  // Animation Variants
  // ------------------------------------------
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.07, delayChildren: 0.03 },
    },
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const statusOptions = [
    { value: 'ALL', label: 'All' },
    { value: QUERY_STATUS.PENDING, label: 'Pending' },
    { value: QUERY_STATUS.IN_REVIEW, label: 'In Progress' },
    { value: QUERY_STATUS.REPLIED, label: 'Replied' },
    { value: QUERY_STATUS.RESOLVED, label: 'Resolved' },
  ];

  // ==========================================
  // Render
  // ==========================================
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50/50 font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Decorative background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-blue-400/[0.07] blur-[100px]" />
        <div className="absolute -right-32 top-1/4 h-[400px] w-[400px] rounded-full bg-indigo-400/[0.07] blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="space-y-6 lg:space-y-8"
        >

          {/* 1. Header Banner */}
          <motion.section
            variants={fadeUp}
            className="relative overflow-hidden rounded-[2rem] border border-white bg-white/60 p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl sm:p-8"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-blue-100/60 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <motion.div
                  whileHover={{ scale: 1.04, rotate: 2 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/20 sm:h-[72px] sm:w-[72px]"
                >
                  <Building size={32} strokeWidth={1.7} />
                </motion.div>

                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider text-blue-700">
                      <Sparkles size={12} />
                      {user?.departmentId} DIVISION
                    </span>
                    <span className="text-xs font-semibold text-slate-500 sm:text-sm">
                      Welcome, {user?.name}
                    </span>
                  </div>
                  <h1 className="break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                    {user?.departmentName || 'Department Workspace'}
                  </h1>
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                    <ShieldCheck size={19} />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-emerald-800 sm:text-sm">
                      Anonymized View
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-emerald-700 sm:text-xs">
                      Student identities hidden
                    </p>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleLogout}
                  className={cn(
                    buttonBase,
                    'h-12 border border-slate-200 bg-white px-5 text-sm text-slate-600 shadow-sm',
                    'hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700',
                    'focus-visible:ring-rose-500/20'
                  )}
                  title="Secure Logout"
                >
                  <LogOut size={17} />
                  Sign Out
                </motion.button>
              </div>
            </div>
          </motion.section>

          {/* 2. Key Statistics */}
          <motion.section
            variants={fadeUp}
            aria-label="Department ticket statistics"
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-6"
          >
            {[
              { title: 'Total Assigned', value: stats.total, icon: Building, accent: 'blue', description: 'All tickets' },
              { title: 'Pending', value: stats.pending, icon: Clock, accent: 'amber', description: 'Needs review' },
              { title: 'In Progress', value: stats.inReview, icon: Search, accent: 'purple', description: 'Working on it' },
              { title: 'Replied', value: stats.replied, icon: MessageSquare, accent: 'blue', description: 'Waiting for user' },
              { title: 'Resolved', value: stats.resolved, icon: CheckCircle2, accent: 'green', description: 'Closed tickets' },
              { title: 'Overdue', value: stats.overdue, icon: AlertCircle, accent: 'red', description: 'SLA breached' },
            ].map((stat) => (
              <motion.div
                key={stat.title}
                whileHover={{ y: -4 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="min-w-0"
              >
                <StatCard {...stat} />
              </motion.div>
            ))}
          </motion.section>

          {/* 3. Search and Filters */}
          <motion.section
            variants={fadeUp}
            className="rounded-[2rem] border border-white bg-white/70 p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl sm:p-5"
          >
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                
                {/* Search */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    fetchDeptQueries();
                  }}
                  className="w-full xl:max-w-md"
                  role="search"
                >
                  <label htmlFor="department-ticket-search" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    Search tickets
                  </label>
                  <div className="group relative">
                    <Search
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors duration-200 group-focus-within:text-blue-600"
                    />
                    <input
                      id="department-ticket-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Ticket ID or subject..."
                      className={cn(
                        'h-12 w-full rounded-2xl border border-slate-200 bg-white',
                        'pl-11 pr-4 text-sm font-medium text-slate-900',
                        'outline-none transition-all duration-200',
                        'placeholder:font-normal placeholder:text-slate-400',
                        'hover:border-slate-300 hover:shadow-sm',
                        'focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10'
                      )}
                    />
                  </div>
                </form>

                {/* Priority Selector & Refresh */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="relative min-w-0 flex-1 sm:min-w-[190px]">
                    <label htmlFor="department-priority-filter" className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Priority
                    </label>
                    <select
                      id="department-priority-filter"
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                      className={cn(controlClass, 'h-12 w-full appearance-none rounded-2xl py-3 pl-4 pr-10 cursor-pointer')}
                    >
                      <option value="ALL">All Priorities</option>
                      <option value={PRIORITIES.NORMAL}>Normal</option>
                      <option value={PRIORITIES.HIGH}>High</option>
                      <option value={PRIORITIES.URGENT}>Urgent</option>
                    </select>
                    <ChevronDown size={16} className="pointer-events-none absolute bottom-4 right-3.5 text-slate-400" />
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={fetchDeptQueries}
                    disabled={loading}
                    title="Refresh Queries"
                    className={cn(
                      buttonBase,
                      'h-12 w-full rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm',
                      'hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600',
                      'sm:w-12'
                    )}
                  >
                    <RefreshCw size={18} className={loading ? 'animate-spin text-blue-600' : ''} />
                    <span className="sm:hidden">Refresh</span>
                  </motion.button>
                </div>
              </div>

              {/* Status Filters */}
              <div className="border-t border-slate-100 pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Filter by status</p>
                <div className="relative flex items-center rounded-2xl bg-slate-100/80 p-1.5 shadow-inner w-fit overflow-x-auto">
                  {statusOptions.map((option) => {
                    const isActive = statusFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setStatusFilter(option.value)}
                        className={cn(
                          'relative z-10 px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors sm:px-5',
                          isActive ? 'text-blue-700' : 'text-slate-500 hover:text-slate-800'
                        )}
                      >
                        {isActive && (
                          <motion.div
                            layoutId="deptStatusTab"
                            className="absolute inset-0 -z-10 rounded-xl bg-white shadow-sm ring-1 ring-slate-900/5"
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          />
                        )}
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.section>

          {/* 4. Tickets Table */}
          <motion.section
            variants={fadeUp}
            className="overflow-hidden rounded-[2rem] border border-white bg-white/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl"
          >
            <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:px-6">
              <h2 className="text-lg font-extrabold text-slate-900">Department Tickets</h2>
              <p className="text-xs font-medium text-slate-500">Review ticket details and manage resolutions.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50/50">
                  <tr>
                    {['Ticket Info', 'Description', 'Priority', 'Status', 'SLA Deadline', 'Action'].map((heading, index) => (
                      <th
                        key={heading}
                        className={cn(
                          'whitespace-nowrap px-6 py-5 text-[11px] font-extrabold uppercase tracking-wider text-slate-400',
                          index === 5 && 'text-right'
                        )}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-50 bg-transparent">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-20 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 shadow-inner">
                          <RefreshCw size={28} className="animate-spin text-blue-600" />
                        </div>
                        <p className="text-sm font-bold text-slate-600">Loading department tickets...</p>
                      </td>
                    </tr>
                  ) : queries.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-20 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-50 shadow-inner">
                          <CheckCircle2 size={28} className="text-slate-400" />
                        </div>
                        <h3 className="text-base font-bold text-slate-900">No tickets found</h3>
                        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                          No tickets match your current search and filters. Try changing your search or selecting another status.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    queries.map((q) => {
                      const sla = calculateSlaRemaining(q.deadline);
                      return (
                        <motion.tr
                          key={q.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.2 }}
                          onClick={() => setSelectedQuery(q)}
                          className="group cursor-pointer transition-colors hover:bg-slate-50/80"
                        >
                          <td className="whitespace-nowrap px-6 py-5">
                            <span className="font-mono text-sm font-extrabold text-slate-700 transition-colors group-hover:text-blue-600">
                              #{q.queryId}
                            </span>
                            <span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {formatDate(q.createdAt)}
                            </span>
                          </td>

                          <td className="max-w-sm px-6 py-5">
                            <span className="mb-1.5 inline-block max-w-full truncate rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                              {q.category}
                            </span>
                            <p className="max-w-sm truncate text-sm font-extrabold text-slate-900 transition-colors group-hover:text-blue-700">
                              {q.subject}
                            </p>
                            <p className="mt-1 max-w-sm truncate text-xs font-medium text-slate-500">
                              {q.description}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-6 py-5">
                            <PriorityBadge priority={q.priority} />
                          </td>

                          <td className="whitespace-nowrap px-6 py-5">
                            <StatusBadge status={q.status} />
                          </td>

                          <td className="whitespace-nowrap px-6 py-5">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs font-bold',
                                sla.isOverdue ? 'bg-rose-50 text-rose-600' : 'bg-slate-100 text-slate-600'
                              )}
                            >
                              <Clock size={12} />
                              {sla.text}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-6 py-5 text-right">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedQuery(q);
                              }}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-inset ring-slate-200 transition-all group-hover:bg-blue-600 group-hover:text-white group-hover:ring-blue-600"
                            >
                              <ChevronRight size={18} />
                            </motion.button>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            
            {!loading && queries.length > 0 && (
              <div className="flex flex-col gap-1 border-t border-slate-100 bg-slate-50/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-xs font-medium text-slate-500">
                  Showing <span className="font-bold text-slate-800">{queries.length}</span> {queries.length === 1 ? 'ticket' : 'tickets'}
                </p>
              </div>
            )}
          </motion.section>
        </motion.div>

        {/* 5. Ticket Details & Reply Modal (FULLY FIXED UI) */}
        <AnimatePresence>
          {selectedQuery && (
            <Modal
              isOpen={!!selectedQuery}
              onClose={() => {
                if (!submittingReply && !updatingStatus) {
                  setSelectedQuery(null);
                }
              }}
              title={`Ticket #${selectedQuery.queryId}`}
              subtitle={`${selectedQuery.category} · Priority: ${selectedQuery.priority}`}
              wide
            >
              {/* Added a solid light-theme wrapper with flex-col layout to override dark modal backgrounds and prevent overlaps */}
              <div className="flex flex-col gap-5 text-slate-800">
                
                {/* Privacy banner */}
                <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm sm:items-center sm:p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <ShieldCheck size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-emerald-900">
                      Identity Protected
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-emerald-700 sm:text-sm">
                      Student details are anonymized. Focus strictly on resolving the described issue.
                    </p>
                  </div>
                </div>

                {/* Ticket details card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col">
                  <div className="border-b border-slate-100 p-4 sm:p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      {/* Using break-all to prevent long continuous strings from breaking the layout */}
                      <h3 className="break-all text-lg font-extrabold leading-snug text-slate-900 sm:text-xl min-w-0 flex-1 sm:pr-4">
                        {selectedQuery.subject}
                      </h3>
                      
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <StatusBadge status={selectedQuery.status} />
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider',
                            calculateSlaRemaining(selectedQuery.deadline).isOverdue
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-slate-200 bg-slate-50 text-slate-600'
                          )}
                        >
                          <Clock size={12} />
                          {calculateSlaRemaining(selectedQuery.deadline).text}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50/80 p-4 sm:p-6 flex-1">
                    <div className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                      {selectedQuery.description}
                    </div>

                    {/* Attachment */}
                    {selectedQuery.attachment && (
                      <div className="mt-5 border-t border-slate-200 pt-5">
                        <h4 className="mb-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                          Attached Evidence
                        </h4>
                        <a
                          href={selectedQuery.attachment.url || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50/40 sm:w-fit sm:pr-6"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {selectedQuery.attachment.name}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-blue-600">
                              {selectedQuery.attachment.size ? `${selectedQuery.attachment.size} · ` : ''}Open / Download
                            </p>
                          </div>
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                {/* Communication timeline */}
                <div className="flex flex-col">
                  <div className="mb-4 flex items-center justify-between gap-3 px-1">
                    <h4 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                      <MessageSquare size={16} className="text-blue-600" />
                      Communication Timeline
                    </h4>
                    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                      {selectedQuery.replies?.length || 0} REPLIES
                    </span>
                  </div>

                  {selectedQuery.replies?.length > 0 ? (
                    <div className="max-h-[300px] space-y-4 overflow-y-auto overscroll-contain pr-2">
                      {selectedQuery.replies.map((r) => {
                        const isDeptAuthor = r.role === 'DEPARTMENT';
                        return (
                          <div key={r.id} className={cn('flex w-full', isDeptAuthor ? 'justify-end' : 'justify-start')}>
                            <div
                              className={cn(
                                'w-fit max-w-[90%] rounded-2xl p-4 shadow-sm sm:max-w-[85%] sm:p-5',
                                isDeptAuthor
                                  ? 'rounded-tr-sm bg-blue-600 text-white shadow-blue-600/20'
                                  : 'rounded-tl-sm border border-slate-200 bg-white text-slate-900'
                              )}
                            >
                              <div className="mb-2 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="text-xs font-bold truncate">{r.author || 'User'}</span>
                                </div>
                                <span className={cn('text-[10px] font-semibold shrink-0', isDeptAuthor ? 'text-blue-200' : 'text-slate-400')}>
                                  {formatDate(r.createdAt)}
                                </span>
                              </div>
                              <p className={cn('whitespace-pre-wrap break-words text-sm leading-relaxed', isDeptAuthor ? 'text-blue-50' : 'text-slate-700')}>
                                {r.message}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-4 py-10 text-center shadow-sm">
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400 shadow-sm border border-slate-100">
                        <MessageSquare size={18} />
                      </div>
                      <p className="text-sm font-bold text-slate-600">
                        No responses posted yet
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Be the first to reply to this ticket.
                      </p>
                    </div>
                  )}
                </div>

                {/* Reply composer (FIXED UI: WRAPPING & STACKING) */}
                <form
                  onSubmit={handleSendReply}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col mt-2 sm:rounded-3xl"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3 sm:px-5">
                    <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                      Reply to Student
                    </h4>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wider text-blue-700">
                      <Send size={10} /> Auto-Dispatch
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col">
                    <textarea
                      rows={3}
                      required
                      minLength={5}
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      disabled={submittingReply}
                      placeholder="Type your official resolution or instructions here..."
                      className={cn(
                        'w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3.5',
                        'text-sm leading-relaxed text-slate-800 outline-none',
                        'placeholder:text-slate-400',
                        'transition-all duration-200',
                        'hover:border-slate-300 hover:bg-white',
                        'focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10',
                        'disabled:cursor-not-allowed disabled:opacity-60'
                      )}
                    />
                  </div>

                  {/* FIXED ACTION BAR */}
                  <div className="flex flex-col gap-4 border-t border-slate-100 bg-slate-50 p-4 sm:p-5">
                    
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      {/* Action Dropdown */}
                      <div className="flex items-center gap-3">
                        <label htmlFor="department-reply-status" className="text-[11px] font-bold uppercase tracking-wider text-slate-500 shrink-0">
                          Action:
                        </label>
                        <div className="relative w-full sm:w-56 shrink-0">
                          <select
                            id="department-reply-status"
                            value={replyNewStatus}
                            onChange={(e) => setReplyNewStatus(e.target.value)}
                            disabled={submittingReply || updatingStatus}
                            className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-9 text-xs font-bold text-slate-700 shadow-sm outline-none transition-all hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                          >
                            <option value={QUERY_STATUS.IN_REVIEW}>Work in Progress</option>
                            <option value={QUERY_STATUS.REPLIED}>Awaiting Student</option>
                            <option value={QUERY_STATUS.RESOLVED}>Resolve & Close</option>
                          </select>
                          <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                      </div>

                      {/* Buttons */}
                      <div className="flex flex-wrap items-center gap-3">
                        <motion.button
                          type="button"
                          whileHover={!updatingStatus && !submittingReply ? { y: -1 } : undefined}
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleQuickStatusChange(selectedQuery, QUERY_STATUS.RESOLVED)}
                          disabled={updatingStatus || submittingReply}
                          className="flex-1 sm:flex-none inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 transition-colors hover:bg-emerald-100 hover:text-emerald-900 disabled:opacity-50"
                        >
                          {updatingStatus ? <RefreshCw size={15} className="animate-spin" /> : <CheckCircle2 size={16} />}
                          Quick Resolve
                        </motion.button>

                        <motion.button
                          type="submit"
                          whileHover={!submittingReply ? { y: -1 } : undefined}
                          whileTap={{ scale: 0.97 }}
                          disabled={submittingReply || updatingStatus || replyMessage.trim().length < 5}
                          className="flex-1 sm:flex-none inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-all hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {submittingReply ? <RefreshCw size={15} className="animate-spin" /> : <Send size={15} />}
                          <span>{submittingReply ? 'Sending...' : 'Send Reply'}</span>
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </form>

              </div>
            </Modal>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}