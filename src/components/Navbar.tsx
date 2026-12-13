import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useVoting } from '../context/VotingContext';

export type NavbarVariant = 'public' | 'voter' | 'admin' | 'results';

interface NavbarProps {
  variant?: NavbarVariant;
}

export function Navbar({ variant = 'public' }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { activeVoter, firebaseUser, signOutAll } = useVoting();

  const handleLogout = async () => {
    await signOutAll();
    navigate('/');
  };

  if (variant === 'voter') {
    return (
      <header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <Link to="/" className="flex items-center gap-gutter-sm text-dark-on-surface min-w-0">
            <span className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">how_to_vote</span>
            </span>
            <span className="font-headline text-headline-sm text-dark-on-surface whitespace-nowrap truncate">
              Online Voting System
            </span>
          </Link>

          <div className="flex items-center gap-gutter-md shrink-0">
            <div className="hidden sm:flex items-center gap-gutter-sm px-3 py-1.5 rounded-full bg-dark-surface-container border border-dark-outline-variant">
              <span className="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">
                account_circle
              </span>
              <span className="font-mono text-mono-md text-dark-on-surface whitespace-nowrap">
                {activeVoter?.voterId || 'STU-2026-0412'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  if (variant === 'admin') {
    return (
      <header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <Link to="/" className="flex items-center gap-gutter-sm text-dark-on-surface min-w-0">
            <span className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">how_to_vote</span>
            </span>
            <span className="font-headline text-headline-sm text-dark-on-surface whitespace-nowrap truncate">
              Online Voting System
            </span>
          </Link>

          <div className="flex items-center gap-gutter-md shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-primary-soft text-dark-on-primary-soft font-body text-label-md whitespace-nowrap">
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>{firebaseUser?.email ? `Admin · ${firebaseUser.email}` : 'Admin Portal'}</span>
            </span>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
    );
  }

  if (variant === 'results') {
    return (
      <header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <Link to="/" className="flex items-center gap-gutter-sm text-dark-on-surface min-w-0">
            <span className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">how_to_vote</span>
            </span>
            <span className="font-headline text-headline-sm text-dark-on-surface whitespace-nowrap truncate">
              Online Voting System
            </span>
          </Link>

          <div className="flex items-center gap-gutter-md shrink-0">
            <Link
              to="/admin"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Back to Admin Dashboard</span>
              <span className="sm:hidden">Dashboard</span>
            </Link>
          </div>
        </div>
      </header>
    );
  }

  const isHome = location.pathname === '/';
  const isLogin = location.pathname === '/login';
  const isRegister = location.pathname === '/register';
  const isHelp = location.pathname === '/help';

  return (
    <header className="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="flex items-center gap-gutter-sm text-dark-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary rounded whitespace-nowrap shrink-0"
        >
          <span className="w-9 h-9 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">how_to_vote</span>
          </span>
          <span className="font-headline text-headline-sm text-dark-on-surface whitespace-nowrap">
            Online Voting System
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-gutter-lg" aria-label="Primary Navigation">
          <Link
            to="/"
            className={`font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
              isHome ? 'text-dark-primary' : 'text-dark-on-surface-variant hover:text-dark-primary'
            }`}
          >
            Home
          </Link>
          <a
            href="/#about"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            About
          </a>
          <a
            href="/#how-it-works"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <Link
            to="/results"
            className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            Results
          </Link>
          <Link
            to="/help"
            className={`font-body text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
              isHelp ? 'text-dark-primary' : 'text-dark-on-surface-variant hover:text-dark-primary'
            }`}
          >
            Help &amp; Reports
          </Link>
          {isLogin ? (
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-dark-primary-soft text-dark-primary font-body text-label-lg hover:bg-dark-primary hover:text-dark-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Register
            </Link>
          ) : isRegister ? (
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-dark-primary-soft text-dark-primary font-body text-label-lg hover:bg-dark-primary hover:text-dark-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Login
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-gutter-md py-2 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Login
            </Link>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-dark-surface text-dark-on-surface-variant border border-dark-outline-variant hover:bg-dark-surface-container cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <nav
          className="md:hidden border-t border-dark-outline-variant bg-dark-surface px-gutter-md py-gutter-md flex flex-col gap-gutter-sm"
          aria-label="Mobile Navigation"
        >
          <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 font-body text-label-lg text-dark-primary">
            Home
          </Link>
          <a
            href="/#about"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-body text-label-lg text-dark-on-surface-variant"
          >
            About
          </a>
          <a
            href="/#how-it-works"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-body text-label-lg text-dark-on-surface-variant"
          >
            How It Works
          </a>
          <Link
            to="/results"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-body text-label-lg text-dark-on-surface-variant"
          >
            Results
          </Link>
          <Link
            to="/help"
            onClick={() => setMobileOpen(false)}
            className="py-2 font-body text-label-lg text-dark-on-surface-variant"
          >
            Help &amp; Reports
          </Link>
          <Link
            to={isLogin ? '/register' : '/login'}
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex items-center justify-center px-gutter-md py-2.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg"
          >
            {isLogin ? 'Register' : 'Login'}
          </Link>
        </nav>
      )}
    </header>
  );
}
