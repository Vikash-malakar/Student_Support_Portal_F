import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { authService } from './services/authService.js';
import { USER_ROLES } from './utils/constants.js';

import Navbar from './components/Navbar.jsx';
import TopMicroTicker from './components/TopMicroTicker.jsx';

import LandingPage from './pages/student/LandingPage.jsx';
import QueryWizard from './pages/student/QueryWizard.jsx';
import TrackQueryPage from './pages/student/TrackQueryPage.jsx';
import DepartmentsInfoPage from './pages/student/DepartmentsInfoPage.jsx';

import DepartmentLogin from './pages/department/DepartmentLogin.jsx';
import DepartmentDashboard from './pages/department/DepartmentDashboard.jsx';

import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

/* =========================================
   PAGE TRANSITIONS
========================================= */

const pageVariants = {
  initial: {
    opacity: 0,
    y: 12,
  },

  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  },

  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.18,
      ease: 'easeIn',
    },
  },
};

/* =========================================
   MAIN APP CONTENT
========================================= */

function AppContent() {
  const { user, isAdmin, isDepartmentStaff } = useAuth();

  const [currentView, setCurrentView] = useState('student-landing');
  const [selectedTrackId, setSelectedTrackId] = useState('');

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    });
  }, [currentView]);

  const handleTrackQuery = (queryId) => {
    setSelectedTrackId(queryId || '');
    setCurrentView('student-track');
  };

  /* Handle navigation and access control (supports fresh user right after login) */
  const navigateTo = (view, userOverride = null) => {
    const effectiveUser = userOverride || user || authService.getCurrentUser();
    const effectiveIsAdmin = effectiveUser
      ? effectiveUser.role === USER_ROLES.ADMIN
      : isAdmin;
    const effectiveIsDept = effectiveUser
      ? effectiveUser.role === USER_ROLES.DEPARTMENT
      : isDepartmentStaff;

    if (
      view === 'department-dashboard' &&
      !effectiveIsDept &&
      !effectiveIsAdmin
    ) {
      setCurrentView('department-login');
      return;
    }

    if (view === 'admin-dashboard' && !effectiveIsAdmin) {
      setCurrentView('admin-login');
      return;
    }

    setCurrentView(view);
  };

  /* Hide the main navbar on login screens and on admin-dashboard (which has its own workspace bar) */
  const hideMainNavbar =
    currentView === 'admin-login' ||
    currentView === 'department-login' ||
    currentView === 'admin-dashboard';

  return (
    <div className="app-shell cybrom-canvas min-h-screen overflow-x-clip">
      {!hideMainNavbar && (
        <>
          <TopMicroTicker />
          <Navbar currentView={currentView} setView={navigateTo} />
        </>
      )}

      <main className="app-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="page-frame"
          >
            {currentView === 'student-landing' && (
              <LandingPage
                setView={navigateTo}
                onTrackQuery={handleTrackQuery}
              />
            )}

            {currentView === 'student-wizard' && (
              <QueryWizard
                setView={navigateTo}
                onTrackQuery={handleTrackQuery}
              />
            )}

            {currentView === 'student-track' && (
              <TrackQueryPage
                initialQueryId={selectedTrackId}
                setView={navigateTo}
              />
            )}

            {currentView === 'departments-info' && (
              <DepartmentsInfoPage
                setView={navigateTo}
              />
            )}

            {currentView === 'department-login' && (
              <DepartmentLogin
                setView={navigateTo}
              />
            )}

            {currentView === 'department-dashboard' && (
              <DepartmentDashboard
                setView={navigateTo}
              />
            )}

            {currentView === 'admin-login' && (
              <AdminLogin
                setView={navigateTo}
              />
            )}

            {currentView === 'admin-dashboard' && (
              <AdminDashboard
                setView={navigateTo}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

/* =========================================
   APP PROVIDERS
========================================= */

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
