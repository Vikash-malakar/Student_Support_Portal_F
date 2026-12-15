import { useState, useRef, useLayoutEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  Shield,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Building2,
  Plus,
  Search,
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'student-landing', label: 'Home', view: 'student-landing' },
  { id: 'student-wizard', label: 'Submit Grievance', view: 'student-wizard', icon: Plus },
  { id: 'student-track', label: 'Track Complaint', view: 'student-track', icon: Search },
  { id: 'departments-info', label: 'Departments', view: 'departments-info', icon: Building2 },
];

export default function Navbar({ currentView, setView }) {
  const { user, logout, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navContainerRef = useRef(null);
  const itemRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, ready: false });

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const activeEl = itemRefs.current[currentView] || itemRefs.current['student-landing'];
      if (!navContainerRef.current || !activeEl) return;
      setPillStyle({
        left: activeEl.offsetLeft,
        width: activeEl.offsetWidth,
        ready: true,
      });
    };

    updateIndicator();
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [currentView]);

  const handleNav = (view) => {
    setView(view);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    handleNav('student-landing');
  };

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-2.5 sm:px-6 sm:pt-3.5">
      <div className="liquid-glass mx-auto flex max-w-[1360px] items-center justify-between gap-2.5 rounded-2xl px-3 py-2 sm:rounded-[22px] sm:px-5 sm:py-2.5">
        <button
          type="button"
          onClick={() => handleNav('student-landing')}
          className="ios-press group flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl px-1 text-left focus:outline-none sm:gap-3"
          aria-label="Cybrom Student Support Portal Home"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_8px_20px_-4px_rgba(37,99,235,0.45)] transition-transform duration-300 group-hover:scale-105">
            <span className="text-lg font-extrabold tracking-tighter">C</span>
            <span className="pointer-events-none absolute inset-x-1 top-0.5 h-3 rounded-full bg-gradient-to-b from-white/45 to-transparent" />
          </div>
          <div className="leading-none">
            <div className="text-[18px] font-extrabold tracking-[-0.03em] text-slate-900 sm:text-[19px]">
              Cy<span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent">brom</span>
            </div>
            <div className="mt-0.5 text-[8.5px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-[9px] sm:tracking-[0.18em]">
              STUDENT SUPPORT PORTAL
            </div>
          </div>
        </button>

        <nav
          ref={navContainerRef}
          aria-label="Main navigation"
          className="relative hidden items-center gap-0.5 rounded-full border border-black/5 bg-white/50 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)] backdrop-blur-xl xl:flex"
        >
          <span
            aria-hidden="true"
            className="ios-nav-indicator pointer-events-none absolute bottom-1 top-1 rounded-full border border-black/5 bg-white/95 shadow-[0_4px_14px_rgba(15,23,42,0.08),inset_0_1px_0_rgba(255,255,255,1)]"
            style={{
              transform: `translate3d(${pillStyle.left - 4}px, 0, 0)`,
              width: `${pillStyle.width}px`,
              opacity: pillStyle.ready ? 1 : 0,
            }}
          />
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                ref={(el) => { itemRefs.current[item.id] = el; }}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`ios-press relative z-10 inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors duration-200 ${isActive ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNav(isAdmin ? 'admin-dashboard' : 'department-dashboard')}
                className="liquid-glass-pill ios-press inline-flex min-h-[44px] items-center gap-2.5 rounded-full py-1.5 pl-2 pr-3.5 text-left"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-bold text-white shadow-sm">
                  {user.name?.charAt(0) || 'U'}
                </span>
                <span className="leading-tight">
                  <strong className="block text-xs font-bold text-slate-900">{user.name?.split(' ')[0] || 'Staff'}</strong>
                  <small className="block text-[10px] font-medium text-slate-500">{isAdmin ? 'Administrator' : 'Department staff'}</small>
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="liquid-glass-pill ios-press inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-600 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('department-login')}
                className="liquid-glass-pill ios-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-slate-700 hover:-translate-y-0.5 hover:text-slate-950"
              >
                <Building2 className="h-3.5 w-3.5" /> Staff Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin-login')}
                className="liquid-blue-btn ios-press inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold text-white hover:-translate-y-0.5"
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={2.25} /> Admin Portal
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          className="liquid-glass-pill ios-press inline-flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-800 xl:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="ios-drawer-in liquid-glass-strong mx-auto mt-2 max-w-[1360px] rounded-2xl p-3 xl:hidden">
          <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            {NAV_LINKS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  style={{ animationDelay: `${idx * 25}ms` }}
                  className={`ios-press ios-enter flex min-h-[44px] items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${isActive ? 'border border-black/5 bg-white/95 text-blue-700 shadow-sm' : 'text-slate-700 hover:bg-white/70'}`}
                >
                  <span className="flex items-center gap-2">{Icon && <Icon className="h-4 w-4" />}{item.label}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-black/5 pt-3 sm:flex-row lg:hidden">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav(isAdmin ? 'admin-dashboard' : 'department-dashboard')}
                  className="liquid-blue-btn ios-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <LayoutDashboard className="h-4 w-4" /> Open Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="liquid-glass-pill ios-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('department-login')}
                  className="liquid-glass-pill ios-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800"
                >
                  <Building2 className="h-4 w-4" /> Staff Login
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('admin-login')}
                  className="liquid-blue-btn ios-press inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                >
                  <Shield className="h-4 w-4" /> Admin Portal
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
