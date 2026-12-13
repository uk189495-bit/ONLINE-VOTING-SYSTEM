import { Link } from 'react-router-dom';

interface FooterProps {
  variant?: 'home' | 'auth' | 'voter' | 'admin' | 'results';
}

export function Footer({ variant = 'home' }: FooterProps) {
  if (variant === 'home') {
    return (
      <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm text-dark-on-surface-variant">
            <span className="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">
              how_to_vote
            </span>
            <span className="font-body text-body-md">
              Online Voting System · Campus &amp; Student Election Portal
            </span>
          </div>
          <div className="flex items-center gap-gutter-lg">
            <Link to="/login" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
              Voter Login
            </Link>
            <Link to="/admin" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
              Admin Dashboard
            </Link>
            <Link to="/results" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
              Results
            </Link>
            <Link to="/help" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
              Help &amp; Reports
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  if (variant === 'auth') {
    return (
      <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-md text-dark-on-surface-variant">
            Online Voting System · Campus Election Portal
          </span>
          <div className="flex items-center gap-gutter-lg">
            <Link to="/help" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
              Help &amp; Reports
            </Link>
            <Link to="/" className="font-body text-label-md text-dark-primary hover:underline whitespace-nowrap">
              Back to Home
            </Link>
          </div>
        </div>
      </footer>
    );
  }

  const labelMap: Record<'voter' | 'admin' | 'results', string> = {
    voter: 'Online Voting System · Voter Portal',
    admin: 'Online Voting System · Admin Dashboard',
    results: 'Online Voting System · Election Results',
  };

  return (
    <footer className="bg-dark-surface-container-low border-t border-dark-outline-variant">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-md text-dark-on-surface-variant">{labelMap[variant]}</span>
        <div className="flex items-center gap-gutter-lg">
          <Link to="/help" className="font-body text-label-md text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap">
            Help &amp; Reports
          </Link>
          {variant === 'results' ? (
            <Link to="/" className="font-body text-label-md text-dark-primary hover:underline whitespace-nowrap">
              Back to Home
            </Link>
          ) : (
            <Link to="/results" className="font-body text-label-md text-dark-primary hover:underline whitespace-nowrap">
              View Election Results →
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
