import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Clock, 
  MessageSquare, 
  RotateCcw, 
  Star, 
  FileText, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  Building,
  ArrowLeft,
  Plus
} from 'lucide-react';
import { StatusBadge, QueryTypeBadge } from '../../components/StatusBadge.jsx';
import { PriorityBadge } from '../../components/PriorityBadge.jsx';
import { queryService } from '../../services/queryService.js';
import { formatDate, calculateSlaRemaining } from '../../utils/formatters.js';
import { QUERY_STATUS } from '../../utils/constants.js';
import { useToast } from '../../context/ToastContext.jsx';
import Modal from '../../components/Modal.jsx';

const cn = (...classes) => classes.filter(Boolean).join(' ');

export default function TrackQueryPage({ initialQueryId, setView }) {
  const { success, error } = useToast();
  const [searchInput, setSearchInput] = useState(initialQueryId || '');
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Feedback State
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Reopen Modal State
  const [reopenModalOpen, setReopenModalOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [submittingReopen, setSubmittingReopen] = useState(false);

  // Fetch Query by ID
  const fetchQuery = async (idToFetch) => {
    if (!idToFetch || !idToFetch.trim()) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const res = await queryService.getQueryByTrackingId(idToFetch);
      setQuery(res);
    } catch (err) {
      setQuery(null);
      setErrorMessage(err.message || 'Ticket not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQueryId && initialQueryId.trim()) {
      setSearchInput(initialQueryId);
      fetchQuery(initialQueryId);
    }
  }, [initialQueryId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchQuery(searchInput);
  };

  // Submit Feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!query) return;
    try {
      setSubmittingFeedback(true);
      const updated = await queryService.submitFeedback(query.queryId, {
        rating: feedbackRating,
        comment: feedbackComment,
      });
      setQuery(updated);
      success('Thank you! Your feedback has been recorded.');
    } catch (err) {
      error(err.message || 'Failed to submit feedback.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  // Reopen Query
  const handleReopenQuery = async (e) => {
    e.preventDefault();
    if (!reopenReason.trim() || reopenReason.trim().length < 10) {
      error('Please explain why this issue is not resolved (min 10 chars).');
      return;
    }
    try {
      setSubmittingReopen(true);
      const updated = await queryService.reopenQuery(query.queryId, reopenReason);
      setQuery(updated);
      setReopenModalOpen(false);
      setReopenReason('');
      success('Ticket has been reopened. Department staff notified.');
    } catch (err) {
      error(err.message || 'Failed to reopen ticket.');
    } finally {
      setSubmittingReopen(false);
    }
  };

  const sla = query ? calculateSlaRemaining(query.deadline) : null;
  const isResolved = query?.status === QUERY_STATUS.RESOLVED;
  const canReopen = isResolved;

  // Animation configurations
  const fadeUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 py-10 sm:py-16">
      {/* Background Ornaments */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -right-20 top-0 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="absolute -left-20 bottom-0 h-96 w-96 rounded-full bg-slate-200/50 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:24px_24px] opacity-25" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        
        {/* Navigation & Header */}
        <motion.div 
          initial="hidden" animate="visible" variants={fadeUp}
          className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <button
              onClick={() => setView('student-landing')}
              className="group mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-600"
            >
              <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
              Back to Portal Home
            </button>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Complaint Tracking
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Live status, SLA countdown, and official responses from the department.
            </p>
          </div>

          <button
            onClick={() => setView('student-wizard')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-transparent bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-700 hover:shadow-md"
          >
            <Plus size={16} />
            Register New Query
          </button>
        </motion.div>

        {/* Search Bar Section */}
        <motion.div 
          initial="hidden" animate="visible" variants={fadeUp}
          className="mb-10 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
        >
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter Ticket ID (e.g. CYB-2026-XXXX)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !searchInput.trim()}
              className="inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <RotateCcw size={16} className="animate-spin" />
              ) : (
                <Search size={16} />
              )}
              {loading ? 'Searching...' : 'Track'}
            </button>
          </form>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* Loading State */}
          {loading && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white py-20 shadow-sm"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 shadow-sm">
                <RotateCcw size={24} className="animate-spin text-blue-600" />
              </div>
              <p className="text-sm font-bold text-slate-600">Retrieving ticket details...</p>
            </motion.div>
          )}

          {/* Error / Not Found State */}
          {!loading && errorMessage && (
            <motion.div 
              key="error"
              initial={{ opacity: 0, scale: 0.98 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/50 py-16 text-center shadow-sm"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-inset ring-rose-100">
                <AlertCircle size={28} className="text-rose-500" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-900">Ticket Not Found</h3>
              <p className="max-w-md text-sm leading-relaxed text-slate-600">{errorMessage}</p>
            </motion.div>
          )}

          {/* Query Details Screen */}
          {!loading && query && !errorMessage && (
            <motion.div 
              key="content"
              initial="hidden" 
              animate="visible" 
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }} 
              className="space-y-6"
            >
              
              {/* Primary Details Card */}
              <motion.div variants={fadeUp} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                
                {/* Top Meta Bar */}
                <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/50 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xl font-extrabold tracking-tight text-slate-900">
                      {query.queryId}
                    </span>
                    <StatusBadge status={query.status} />
                    <QueryTypeBadge type={query.queryType} size="small" />
                  </div>

                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={query.priority} />
                    {sla && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold tracking-wide",
                          sla.isOverdue
                            ? "border-rose-200 bg-rose-50 text-rose-700"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        )}
                      >
                        <Clock size={14} />
                        {sla.text}
                      </span>
                    )}
                  </div>
                </div>

                {/* Subject & Category */}
                <div className="p-6 sm:p-8">
                  <div className="mb-4 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700">
                    <Building size={14} />
                    {query.category} · {query.departmentName}
                  </div>
                  
                  <h2 className="mb-4 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
                    {query.subject}
                  </h2>
                  
                  <div className="mb-8 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1.5"><Calendar size={14} /> Registered: {formatDate(query.createdAt)}</span>
                    <span className="hidden sm:block text-slate-300">•</span>
                    <span className="flex items-center gap-1.5"><Clock size={14} /> Last Update: {formatDate(query.updatedAt)}</span>
                  </div>

                  {/* Detailed Description */}
                  <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                    {query.description}
                  </div>

                  {/* Attachment Preview */}
                  {query.attachment && (
                    <div className="mt-6 border-t border-slate-100 pt-6">
                      <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Submitted Evidence
                      </p>
                      <a
                        href={query.attachment.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm transition-all hover:border-blue-300 hover:bg-blue-50/40"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                          <FileText size={20} />
                        </div>
                        <div className="pr-2">
                          <p className="text-sm font-bold text-slate-900">{query.attachment.name}</p>
                          <p className="text-xs font-medium text-blue-600">
                            {query.attachment.size ? `${query.attachment.size} · ` : ''}Open / Download
                          </p>
                        </div>
                      </a>
                    </div>
                  )}

                  {/* Quick Actions (Reopen if Resolved) */}
                  {canReopen && (
                    <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3 sm:items-center">
                        <div className="mt-0.5 rounded-full bg-emerald-100 p-1 text-emerald-600 sm:mt-0">
                          <CheckCircle2 size={16} />
                        </div>
                        <p className="text-sm font-medium text-emerald-800">
                          The department has marked this ticket as <strong>Resolved</strong>.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReopenModalOpen(true)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-200 transition-all hover:bg-slate-50 hover:text-slate-900 hover:ring-slate-300"
                      >
                        <RotateCcw size={14} className="text-slate-400" />
                        Reopen Ticket
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Official Updates Timeline */}
              <motion.div variants={fadeUp} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-8 flex items-center justify-between border-b border-slate-100 pb-5">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">Activity Log</h3>
                    <p className="mt-1 text-sm text-slate-500">Official responses and status updates</p>
                  </div>
                  <span className="inline-flex items-center justify-center rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-sm font-bold text-slate-600">
                    {query.replies?.length || 0}
                  </span>
                </div>

                {query.replies && query.replies.length > 0 ? (
                  <div className="space-y-6">
                    {query.replies.map((reply) => {
                      const isAdminAuthor = reply.role === 'ADMIN';
                      const isDeptAuthor = reply.role === 'DEPARTMENT';

                      return (
                        <div
                          key={reply.id}
                          className={cn(
                            "relative rounded-2xl border p-5 sm:p-6",
                            isAdminAuthor ? "border-rose-200 bg-rose-50/30" : 
                            isDeptAuthor ? "border-slate-200 bg-white shadow-sm" : 
                            "border-blue-100 bg-blue-50/30"
                          )}
                        >
                          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold",
                                isAdminAuthor ? "bg-rose-100 text-rose-700" :
                                isDeptAuthor ? "bg-slate-100 text-slate-700" :
                                "bg-blue-100 text-blue-700"
                              )}>
                                {(reply.author || 'A').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{reply.author}</p>
                                <p className={cn(
                                  "text-[10px] font-bold uppercase tracking-wider",
                                  isAdminAuthor ? "text-rose-600" :
                                  isDeptAuthor ? "text-slate-500" :
                                  "text-blue-600"
                                )}>
                                  {isAdminAuthor ? 'Directorate' : 'Department Staff'}
                                </p>
                              </div>
                            </div>
                            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                              <Clock size={14} />
                              {formatDate(reply.createdAt)}
                            </span>
                          </div>
                          <div className="rounded-xl bg-white/60 p-4 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
                            {reply.message}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center">
                    <div className="mb-3 rounded-full bg-white p-3 shadow-sm">
                      <MessageSquare size={24} className="text-slate-400" />
                    </div>
                    <p className="text-sm font-bold text-slate-600">Awaiting initial review.</p>
                    <p className="mt-1 text-xs font-medium text-slate-500">Responses are typically provided within 24 hours.</p>
                  </div>
                )}
              </motion.div>

              {/* Student Feedback Section (When Resolved) */}
              {isResolved && (
                <motion.div variants={fadeUp} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                  <div className="mb-6 border-b border-slate-100 pb-5">
                    <h3 className="text-xl font-bold text-slate-900">Satisfaction Rating</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Help us evaluate department efficiency and service quality.
                    </p>
                  </div>

                  {query.feedback ? (
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6">
                      <div className="mb-4 flex items-center gap-4">
                        <div className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 shadow-sm">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={16}
                              className={star <= query.feedback.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-200'}
                            />
                          ))}
                        </div>
                        <span className="text-sm font-bold text-emerald-800">
                          {query.feedback.rating} out of 5 Stars
                        </span>
                      </div>
                      {query.feedback.comment && (
                        <p className="mb-4 text-sm italic text-slate-600">
                          &quot;{query.feedback.comment}&quot;
                        </p>
                      )}
                      <p className="text-xs font-medium text-slate-500">
                        Submitted on {formatDate(query.feedback.submittedAt)}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitFeedback} className="rounded-2xl border border-slate-100 bg-slate-50 p-6">
                      <div className="mb-6">
                        <label className="mb-3 block text-sm font-bold text-slate-900">
                          How satisfied are you with the resolution?
                        </label>
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="flex items-center gap-1 rounded-xl bg-white p-1.5 shadow-sm">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setFeedbackRating(star)}
                                className="rounded-lg p-1.5 transition-all hover:bg-slate-50 hover:scale-110 active:scale-95"
                              >
                                <Star
                                  size={24}
                                  className={star <= feedbackRating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-200 transition-colors'}
                                />
                              </button>
                            ))}
                          </div>
                          <span className="text-sm font-bold text-slate-600">
                            {feedbackRating === 5 && 'Excellent / Rapid'}
                            {feedbackRating === 4 && 'Good / Resolved'}
                            {feedbackRating === 3 && 'Average'}
                            {feedbackRating === 2 && 'Below Expectation'}
                            {feedbackRating === 1 && 'Unsatisfactory'}
                          </span>
                        </div>
                      </div>

                      <div className="mb-6">
                        <label className="mb-2 block text-sm font-bold text-slate-900">
                          Additional Comments <span className="font-normal text-slate-500">(Optional)</span>
                        </label>
                        <textarea
                          rows={3}
                          value={feedbackComment}
                          onChange={(e) => setFeedbackComment(e.target.value)}
                          placeholder="Was the resolution helpful and timely?"
                          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingFeedback}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                      >
                        {submittingFeedback ? <RotateCcw size={16} className="animate-spin" /> : <Star size={16} />}
                        {submittingFeedback ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reopen Query Modal */}
        {reopenModalOpen && (
          <Modal
            isOpen={reopenModalOpen}
            title={`Reopen Ticket #${query?.queryId}`}
            onClose={() => setReopenModalOpen(false)}
          >
            <form onSubmit={handleReopenQuery} className="space-y-6">
              <div className="rounded-xl bg-amber-50 p-4 border border-amber-100">
                <p className="text-sm text-amber-800 font-medium">
                  Reopening a ticket sends it back to the department for further review. Only do this if the provided solution did not fix your specific issue.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-bold text-slate-900">
                  Reason for Reopening <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  placeholder="Explain why the current solution is inadequate..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                />
                <p className="mt-2 text-xs font-medium text-slate-500">Minimum 10 characters required.</p>
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setReopenModalOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReopen}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-amber-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingReopen ? <RotateCcw size={16} className="animate-spin" /> : <RotateCcw size={16} />}
                  {submittingReopen ? 'Processing...' : 'Confirm Reopen'}
                </button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </div>
  );
}