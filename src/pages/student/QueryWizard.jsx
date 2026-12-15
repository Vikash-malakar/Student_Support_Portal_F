import { useState, useEffect } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Mail,
  Phone,
  User,
  GraduationCap,
  Calendar,
  ShieldAlert,
  Globe,
  Copy,
  Search,
  Clock,
  CheckCircle2,
  FileCheck,
  Send,
  ShieldCheck,
  LockKeyhole,
} from 'lucide-react';

import {
  COURSES,
  BATCHES,
  DEPARTMENTS,
  QUERY_CATEGORIES,
  QUERY_TYPES,
  PRIORITIES,
} from '../../utils/constants.js';

import { queryService } from '../../services/queryService.js';
import { useToast } from '../../context/ToastContext.jsx';
import FileUpload from '../../components/FileUpload.jsx';

export default function QueryWizard({ setView, onTrackQuery }) {
  const { success, error, info } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [departmentsList, setDepartmentsList] = useState(DEPARTMENTS);

  const [studentDetails, setStudentDetails] = useState({
    fullName: '',
    email: '',
    mobile: '',
    course: COURSES[0],
    batch: BATCHES[1],
  });

  const [otpCode, setOtpCode] = useState('');
  const [verificationToken, setVerificationToken] = useState('');

  const [queryData, setQueryData] = useState({
    queryType: QUERY_TYPES.NORMAL,
    departmentId: DEPARTMENTS[0].id,
    departmentName: DEPARTMENTS[0].name,
    category: QUERY_CATEGORIES.NORMAL[0],
    priority: PRIORITIES.NORMAL,
    subject: '',
    description: '',
    attachment: null,
  });

  const [submittedResult, setSubmittedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Fetch active departments from Django backend
  useEffect(() => {
    let mounted = true;
    queryService
      .getPublicDepartments()
      .then((list) => {
        if (mounted && Array.isArray(list) && list.length > 0) {
          const active = list.filter((d) => d.isActive !== false);
          if (active.length > 0) {
            setDepartmentsList(active);
            setQueryData((prev) =>
              prev.queryType === QUERY_TYPES.DIRECTOR
                ? prev
                : {
                    ...prev,
                    departmentId: active[0].id,
                    departmentName: active[0].name,
                  }
            );
          }
        }
      })
      .catch(() => {
        // Keep static constants fallback if backend is unreachable
      });

    return () => {
      mounted = false;
    };
  }, []);

  // STEP 1: Validate student details and request OTP
  const handleProceedToOtp = async (e) => {
    e.preventDefault();

    if (!studentDetails.fullName.trim()) {
      error('Please enter your full name.');
      return;
    }

    if (
      !studentDetails.email.trim() ||
      !studentDetails.email.includes('@')
    ) {
      error('Please enter a valid student email address.');
      return;
    }

    if (
      !studentDetails.mobile.trim() ||
      studentDetails.mobile.replace(/\D/g, '').length < 10
    ) {
      error('Please enter a valid 10-digit mobile number.');
      return;
    }

    try {
      setSubmitting(true);

      await queryService.requestEmailOtp(studentDetails.email);

      info(`Verification code dispatched to ${studentDetails.email}`);
      setCurrentStep(2);
    } catch (err) {
      error(err.message || 'Failed to send OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (!otpCode.trim()) {
      error('Please enter the 6-digit OTP code.');
      return;
    }

    try {
      setSubmitting(true);

      const result = await queryService.verifyOtp(studentDetails.email, otpCode);
      setVerificationToken(result.verificationToken);

      success('Email successfully verified!');
      setCurrentStep(3);
    } catch (err) {
      error(err.message || 'Invalid OTP code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setSubmitting(true);

      await queryService.requestEmailOtp(studentDetails.email);
      // Requesting a new OTP invalidates any earlier verification on the backend.
      setVerificationToken('');

      success(`New verification code sent to ${studentDetails.email}`);
    } catch (err) {
      error(err.message || 'Failed to resend OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  // Switch between normal and director queries
  const handleTypeChange = (type) => {
    const isDirector = type === QUERY_TYPES.DIRECTOR;

    setQueryData((prev) => ({
      ...prev,
      queryType: type,
      category: isDirector
        ? QUERY_CATEGORIES.DIRECTOR[0]
        : QUERY_CATEGORIES.NORMAL[0],
      departmentId: isDirector
        ? null
        : prev.departmentId || departmentsList[0]?.id,
      departmentName: isDirector
        ? 'DIRECTORATE (Private & Confidential)'
        : prev.departmentName || departmentsList[0]?.name,
    }));
  };

  // Change department
  const handleDeptChange = (deptId) => {
    const found = departmentsList.find((d) => String(d.id) === String(deptId));

    setQueryData((prev) => ({
      ...prev,
      departmentId: deptId,
      departmentName: found ? found.name : '',
    }));
  };

  // STEP 3: Submit query
  const handleSubmitFinalQuery = async (e) => {
    e.preventDefault();

    if (!queryData.subject.trim()) {
      error('Please provide a concise subject for your query.');
      return;
    }

    if (queryData.subject.trim().length < 8) {
      error('Subject must be at least 8 characters long.');
      return;
    }

    if (
      !queryData.description.trim() ||
      queryData.description.trim().length < 20
    ) {
      error('Please write a detailed description of at least 20 characters.');
      return;
    }

    try {
      setSubmitting(true);

      const result = await queryService.submitQuery({
        studentDetails,
        queryData,
        verificationToken,
      });

      setSubmittedResult(result);

      success(`Query submitted successfully! Ticket ID: ${result.queryId}`);

      setCurrentStep(4);
    } catch (err) {
      error(err.message || 'Failed to submit query. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyQueryId = () => {
    if (submittedResult?.queryId) {
      navigator.clipboard.writeText(submittedResult.queryId);

      setCopied(true);
      success('Ticket ID copied to clipboard');

      setTimeout(() => setCopied(false), 2000);
    }
  };

  const stepsHeader = [
    { num: '01', title: 'Basic Details' },
    { num: '02', title: 'Verify Email' },
    { num: '03', title: 'Submit Query' },
    { num: '04', title: 'Confirmation' },
  ];

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100';

  const plainInputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100';

  const labelClass =
    'mb-2 block text-xs font-semibold tracking-wide text-slate-700 sm:text-sm';

  const primaryButton =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/15 transition-all hover:-translate-y-0.5 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0';

  const secondaryButton =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700';

  return (
    <div className="min-h-screen overflow-x-clip bg-white py-8 text-slate-900 sm:py-12">
      <div className="pointer-events-none fixed inset-0 -z-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-100/50 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-slate-100/70 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">

        {/* ================= PAGE HEADER ================= */}
        <header className="mb-8 sm:mb-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/80 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-600" />

                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 sm:text-xs">
                  Cybrom Student Support
                </span>
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                Register Your Query
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                Tell us about your concern. We&apos;ll help you connect with
                the right department.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setView('student-landing')}
              className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-blue-200 hover:text-blue-700 sm:px-4 sm:py-2.5 sm:text-sm"
            >
              Exit to Home
            </button>
          </div>
        </header>

        {/* ================= STEP PROGRESS ================= */}
        <div className="mb-7 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:mb-8 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">
                Registration progress
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Step {currentStep} of 4
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              {Math.round((currentStep / 4) * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {stepsHeader.map((step, idx) => {
              const stepIndex = idx + 1;
              const isDone = currentStep > stepIndex;
              const isCurrent = currentStep === stepIndex;

              return (
                <div key={step.num} className="min-w-0">
                  <div
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      isDone || isCurrent
                        ? 'bg-blue-600'
                        : 'bg-slate-100'
                    }`}
                  />

                  <div className="mt-2 hidden items-center gap-1.5 sm:flex">
                    <span
                      className={`text-[10px] font-bold ${
                        isDone || isCurrent
                          ? 'text-blue-600'
                          : 'text-slate-400'
                      }`}
                    >
                      {isDone ? (
                        <Check size={13} />
                      ) : (
                        step.num
                      )}
                    </span>

                    <span
                      className={`truncate text-xs font-semibold ${
                        isCurrent
                          ? 'text-slate-900'
                          : isDone
                          ? 'text-blue-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 sm:hidden">
            <span className="text-xs text-slate-500">
              {stepsHeader[currentStep - 1]?.num}
            </span>

            <span className="text-xs font-semibold text-blue-700">
              {stepsHeader[currentStep - 1]?.title}
            </span>
          </div>
        </div>

        {/* ================= STEP 1: STUDENT DETAILS ================= */}
        {currentStep === 1 && (
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_-35px_rgba(15,23,42,0.20)] sm:rounded-3xl">
            <div className="border-b border-slate-100 px-5 py-5 sm:px-8 sm:py-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <GraduationCap size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-950 sm:text-xl">
                    Student Identification
                  </h2>

                  <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                    Provide your basic academic and contact details to get
                    started.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleProceedToOtp}
              className="space-y-5 p-5 sm:space-y-6 sm:p-8"
            >
              {/* Full Name */}
              <div>
                <label className={labelClass}>
                  Full Name <span className="text-blue-600">*</span>
                </label>

                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    required
                    value={studentDetails.fullName}
                    onChange={(e) =>
                      setStudentDetails({
                        ...studentDetails,
                        fullName: e.target.value,
                      })
                    }
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email and Mobile */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Student Email <span className="text-blue-600">*</span>
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="email"
                      required
                      value={studentDetails.email}
                      onChange={(e) =>
                        setStudentDetails({
                          ...studentDetails,
                          email: e.target.value,
                        })
                      }
                      placeholder="Enter your email address"
                      className={inputClass}
                    />
                  </div>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    A verification code will be sent to this email.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>
                    Mobile Number <span className="text-blue-600">*</span>
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="tel"
                      required
                      value={studentDetails.mobile}
                      onChange={(e) =>
                        setStudentDetails({
                          ...studentDetails,
                          mobile: e.target.value,
                        })
                      }
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>

                  <p className="mt-1.5 text-xs leading-5 text-slate-500">
                    For contact and urgent updates.
                  </p>
                </div>
              </div>

              {/* Course and Batch */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>
                    Course <span className="text-blue-600">*</span>
                  </label>

                  <div className="relative">
                    <GraduationCap
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={studentDetails.course}
                      onChange={(e) =>
                        setStudentDetails({
                          ...studentDetails,
                          course: e.target.value,
                        })
                      }
                      className={`${inputClass} appearance-none`}
                    >
                      {COURSES.map((course) => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Batch <span className="text-blue-600">*</span>
                  </label>

                  <div className="relative">
                    <Calendar
                      size={17}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      value={studentDetails.batch}
                      onChange={(e) =>
                        setStudentDetails({
                          ...studentDetails,
                          batch: e.target.value,
                        })
                      }
                      className={`${inputClass} appearance-none`}
                    >
                      {BATCHES.map((batch) => (
                        <option key={batch} value={batch}>
                          {batch}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-blue-600"
                />

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Your privacy matters
                  </p>

                  <p className="mt-1 text-xs leading-6 text-slate-600 sm:text-sm">
                    Department teachers and reviewers will not see your
                    personal contact details. Your information is handled
                    according to the portal&apos;s privacy process.
                  </p>
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={submitting}
                  className={primaryButton}
                >
                  {submitting ? 'Sending OTP...' : 'Next: Verify Email'}
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ================= STEP 2: EMAIL VERIFICATION ================= */}
        {currentStep === 2 && (
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_-35px_rgba(15,23,42,0.20)] sm:rounded-3xl">
            <div className="px-5 py-7 text-center sm:px-8 sm:py-9">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Mail size={26} />
              </div>

              <h2 className="mt-4 text-xl font-bold text-slate-950 sm:text-2xl">
                Verify Your Email
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Enter the 6-digit verification code sent to your email
                address.
              </p>

              <div className="mx-auto mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <Mail size={15} className="shrink-0 text-blue-600" />

                <span className="break-all text-xs font-semibold text-slate-700 sm:text-sm">
                  {studentDetails.email}
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 px-5 py-6 sm:px-8 sm:py-8">
              <form
                onSubmit={handleVerifyOtp}
                className="mx-auto max-w-sm space-y-5"
              >
                <div>
                  <label className={`${labelClass} text-center`}>
                    Enter 6-Digit Code
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    autoFocus
                    value={otpCode}
                    onChange={(e) =>
                      setOtpCode(e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="• • • • • •"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center font-mono text-2xl tracking-[0.45em] text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-700 sm:text-sm"
                  >
                    <ArrowLeft size={15} />
                    Change Email
                  </button>

                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={submitting}
                    className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800 disabled:opacity-50 sm:text-sm"
                  >
                    Resend Code
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`${primaryButton} w-full`}
                >
                  {submitting ? 'Verifying...' : 'Verify & Continue'}
                  <Check size={17} />
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ================= STEP 3: QUERY DETAILS ================= */}
        {currentStep === 3 && (
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_20px_60px_-35px_rgba(15,23,42,0.20)] sm:rounded-3xl">
            <div className="border-b border-slate-100 p-5 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <FileCheck size={20} />
                    </div>

                    <h2 className="text-lg font-bold text-slate-950 sm:text-xl">
                      Complaint & Query Details
                    </h2>
                  </div>

                  <p className="mt-2 break-all text-xs text-slate-500">
                    Verified as:{' '}
                    <span className="font-medium text-emerald-700">
                      {studentDetails.email}
                    </span>
                  </p>
                </div>

                <div className="inline-flex w-full rounded-xl border border-slate-200 bg-slate-50 p-1 sm:w-auto">
                  <button
                    type="button"
                    onClick={() => handleTypeChange(QUERY_TYPES.NORMAL)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-none ${
                      queryData.queryType === QUERY_TYPES.NORMAL
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    <Globe size={15} />
                    Normal Query
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTypeChange(QUERY_TYPES.DIRECTOR)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all sm:flex-none ${
                      queryData.queryType === QUERY_TYPES.DIRECTOR
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    <ShieldAlert size={15} />
                    Director
                  </button>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmitFinalQuery}
              className="space-y-5 p-5 sm:space-y-6 sm:p-8"
            >
              {queryData.queryType === QUERY_TYPES.DIRECTOR && (
                <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <LockKeyhole size={18} className="text-blue-600" />
                    <span className="text-sm">
                      Confidential Director Channel
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                    This complaint bypasses department teachers and is routed
                    directly to the Central Directorate and Administrator&apos;s
                    private sheet. Use this for sensitive faculty misconduct,
                    unfair internal marks, harassment, or unresolved
                    department inaction.
                  </p>
                </div>
              )}

              {queryData.queryType === QUERY_TYPES.NORMAL && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Target Department{' '}
                      <span className="text-blue-600">*</span>
                    </label>

                    <select
                      value={queryData.departmentId ?? ''}
                      onChange={(e) => handleDeptChange(e.target.value)}
                      className={plainInputClass}
                    >
                      {departmentsList.map((dept) => (
                        <option key={dept.id} value={dept.id}>
                          {dept.name} ({dept.slaHours}h SLA)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Priority Level</label>

                    <select
                      value={queryData.priority}
                      onChange={(e) =>
                        setQueryData({
                          ...queryData,
                          priority: e.target.value,
                        })
                      }
                      className={plainInputClass}
                    >
                      <option value={PRIORITIES.NORMAL}>
                        Normal Priority (48h SLA)
                      </option>

                      <option value={PRIORITIES.HIGH}>
                        High Priority (24h SLA)
                      </option>

                      <option value={PRIORITIES.URGENT}>
                        Urgent Escalation (12h SLA)
                      </option>
                    </select>
                  </div>
                </div>
              )}

              {/* Category */}
              <div>
                <label className={labelClass}>
                  Category <span className="text-blue-600">*</span>
                </label>

                <select
                  value={queryData.category}
                  onChange={(e) =>
                    setQueryData({
                      ...queryData,
                      category: e.target.value,
                    })
                  }
                  className={plainInputClass}
                >
                  {(
                    queryData.queryType === QUERY_TYPES.DIRECTOR
                      ? QUERY_CATEGORIES.DIRECTOR
                      : QUERY_CATEGORIES.NORMAL
                  ).map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className={labelClass}>
                  Subject / Summary{' '}
                  <span className="text-blue-600">*</span>
                </label>

                <input
                  type="text"
                  required
                  value={queryData.subject}
                  onChange={(e) =>
                    setQueryData({
                      ...queryData,
                      subject: e.target.value,
                    })
                  }
                  placeholder="Briefly describe your concern"
                  className={plainInputClass}
                />
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>
                  Detailed Complaint Description{' '}
                  <span className="text-blue-600">*</span>
                </label>

                <textarea
                  rows={5}
                  required
                  value={queryData.description}
                  onChange={(e) =>
                    setQueryData({
                      ...queryData,
                      description: e.target.value,
                    })
                  }
                  placeholder="Explain your concern with relevant dates, details, and previous attempts to resolve it."
                  className={`${plainInputClass} resize-y leading-6`}
                />
              </div>

              {/* Attachment */}
              <div>
                <label className={labelClass}>
                  Supporting Attachment (Optional)
                </label>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
                  <FileUpload
                    selectedFile={queryData.attachment}
                    onFileSelect={(file) =>
                      setQueryData({
                        ...queryData,
                        attachment: file,
                      })
                    }
                    onFileRemove={() =>
                      setQueryData({
                        ...queryData,
                        attachment: null,
                      })
                    }
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-blue-700 sm:text-sm"
                >
                  <ArrowLeft size={15} />
                  Back to OTP
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className={primaryButton}
                >
                  <Send size={16} />
                  {submitting ? 'Registering...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ================= STEP 4: SUCCESS ================= */}
        {currentStep === 4 && submittedResult && (
          <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-[0_20px_60px_-35px_rgba(15,23,42,0.20)] sm:rounded-3xl sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={35} />
            </div>

            <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <Check size={14} />
              Registration Successful
            </span>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Your Complaint is Registered
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
              A confirmation email has been dispatched to{' '}
              <strong className="break-all text-slate-800">
                {studentDetails.email}
              </strong>
              .
            </p>

            {/* Tracking Reference */}
            <div className="mx-auto mt-7 max-w-md rounded-2xl border border-blue-100 bg-blue-50/50 p-5 sm:p-6">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 sm:text-xs">
                Your Unique Tracking Reference
              </span>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                <span className="break-all font-mono text-xl font-bold tracking-wide text-blue-700 sm:text-3xl">
                  {submittedResult.queryId}
                </span>

                <button
                  type="button"
                  onClick={copyQueryId}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-slate-600 transition-colors hover:text-blue-700"
                  title="Copy Ticket ID"
                  aria-label="Copy ticket ID"
                >
                  {copied ? (
                    <Check size={17} className="text-emerald-600" />
                  ) : (
                    <Copy size={17} />
                  )}
                </button>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 border-t border-blue-100 pt-4 text-left sm:grid-cols-2">
                <div className="min-w-0">
                  <span className="block text-xs text-slate-500">
                    Routing Target
                  </span>

                  <span className="mt-1 block break-words text-sm font-semibold text-slate-800">
                    {submittedResult.queryType === QUERY_TYPES.DIRECTOR
                      ? 'Private Director Office'
                      : submittedResult.departmentName}
                  </span>
                </div>

                <div>
                  <span className="block text-xs text-slate-500">
                    Guaranteed SLA
                  </span>

                  <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                    <Clock size={15} />
                    {submittedResult.priority === PRIORITIES.URGENT
                      ? 'Within 12 Hours'
                      : submittedResult.priority === PRIORITIES.HIGH
                      ? 'Within 24 Hours'
                      : 'Within 48 Hours'}
                  </span>
                </div>
              </div>
            </div>

            {/* Success Actions */}
            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => onTrackQuery(submittedResult.queryId)}
                className={primaryButton}
              >
                <Search size={17} />
                Track This Ticket Now
              </button>

              <button
                type="button"
                onClick={() => {
                  setCurrentStep(1);

                  setQueryData({
                    queryType: QUERY_TYPES.NORMAL,
                    departmentId: departmentsList[0]?.id || DEPARTMENTS[0].id,
                    departmentName: departmentsList[0]?.name || DEPARTMENTS[0].name,
                    category: QUERY_CATEGORIES.NORMAL[0],
                    priority: PRIORITIES.NORMAL,
                    subject: '',
                    description: '',
                    attachment: null,
                  });

                  setSubmittedResult(null);
                }}
                className={secondaryButton}
              >
                Register Another Query
              </button>
            </div>
          </section>
        )}

        {/* ================= PRIVACY FOOTNOTE ================= */}
        <div className="mt-6 flex items-center justify-center gap-2 px-2 pb-4 text-center text-xs text-slate-500">
          <LockKeyhole size={14} className="shrink-0 text-blue-600" />

          <span>
            Your information is handled with care and confidentiality.
          </span>
        </div>
      </div>
    </div>
  );
}