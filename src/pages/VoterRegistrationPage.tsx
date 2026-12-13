import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useVoting } from '../context/VotingContext';

type FieldKey = 'fullName' | 'voterId' | 'email' | 'mobile' | 'password' | 'confirmPassword';

export function VoterRegistrationPage() {
  const { registerVoter, actionBusy } = useVoting();

  const [fullName, setFullName] = useState('');
  const [voterId, setVoterId] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(
    null,
  );

  const clearFieldError = (field: FieldKey) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validateForm = (): Partial<Record<FieldKey, string>> => {
    const errors: Partial<Record<FieldKey, string>> = {};
    const cleanVoterId = voterId.trim().replace(/[^A-Za-z0-9\-]/g, '');
    const cleanMobile = mobile.trim().replace(/[^0-9+\-\s]/g, '');

    if (!fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (cleanVoterId.length < 3) {
      errors.voterId = 'Enter a valid Voter ID (at least 3 letters/numbers).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (cleanMobile.length < 7) {
      errors.mobile = 'Enter a valid mobile number (at least 7 digits).';
    }
    if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const errors = validateForm();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstError = Object.values(errors)[0];
      setFeedback({
        type: 'error',
        text: firstError || 'Please fix the highlighted registration fields.',
      });
      return;
    }

    const result = await registerVoter({
      fullName,
      voterId,
      email,
      mobile,
      password,
    });

    if (!result.ok) {
      if (result.error?.toLowerCase().includes('voter id')) {
        setFieldErrors({ voterId: result.error });
      }
      setFeedback({
        type: 'error',
        text: result.error || 'Registration failed. Please verify your inputs.',
      });
      return;
    }

    setFieldErrors({});
    setFeedback({
      type: 'success',
      text:
        result.message ||
        `Registration successful for ${fullName.trim()} (${voterId.trim().toUpperCase()}). You can now proceed to Voter Login.`,
    });
  };

  const liveMismatch =
    confirmPassword.length > 0 && password !== confirmPassword
      ? 'Passwords do not match.'
      : undefined;

  const inputBaseClass =
    'w-full rounded border bg-dark-surface py-2.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:ring-2 focus:outline-none transition-colors duration-state-change';

  const getBorderClass = (hasError: boolean) =>
    hasError
      ? 'border-dark-error focus:border-dark-error focus:ring-dark-error-container'
      : 'border-dark-outline-variant focus:border-dark-primary focus:ring-dark-primary-soft';

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="public" />

      <main className="flex-1 flex items-center justify-center px-gutter-md sm:px-gutter-lg py-gutter-xl">
        <div className="w-full max-w-xl bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-dark-on-surface">Voter Registration</h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Create your voter account to participate in active college and organization elections.
            </p>
          </div>

          {feedback && (
            <div
              role="alert"
              className={`rounded-md px-gutter-md py-3 flex items-start gap-gutter-sm ${
                feedback.type === 'success'
                  ? 'bg-success-container text-on-success-container'
                  : 'bg-dark-error-container text-dark-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                {feedback.type === 'success' ? 'check_circle' : 'error'}
              </span>
              <div className="flex flex-col gap-1">
                <p className="font-body text-body-md">{feedback.text}</p>
                {feedback.type === 'success' ? (
                  <Link to="/voter" className="font-body text-label-md underline self-start">
                    Open Voter Dashboard →
                  </Link>
                ) : (
                  <Link
                    to={`/help?category=${encodeURIComponent('Voter ID Not Registered')}&voterId=${encodeURIComponent(voterId.trim())}`}
                    className="font-body text-label-md underline self-start"
                  >
                    Need help or want to report this issue? Open Help Desk →
                  </Link>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Full Name</span>
                <input
                  id="full-name"
                  name="full_name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearFieldError('fullName');
                  }}
                  placeholder="e.g. Aarav Sharma"
                  aria-invalid={Boolean(fieldErrors.fullName)}
                  className={`${inputBaseClass} px-3.5 ${getBorderClass(Boolean(fieldErrors.fullName))}`}
                />
                {fieldErrors.fullName && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.fullName}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Voter ID</span>
                <input
                  id="voter-id"
                  name="voter_id"
                  type="text"
                  required
                  value={voterId}
                  onChange={(e) => {
                    setVoterId(e.target.value);
                    clearFieldError('voterId');
                  }}
                  placeholder="e.g. STU-2026-0412"
                  aria-invalid={Boolean(fieldErrors.voterId)}
                  className={`w-full rounded border bg-dark-surface px-3.5 py-2.5 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-outline focus:ring-2 focus:outline-none transition-colors duration-state-change ${getBorderClass(
                    Boolean(fieldErrors.voterId),
                  )}`}
                />
                {fieldErrors.voterId && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.voterId}
                  </span>
                )}
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Email Address</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-dark-outline absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    mail
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    inputMode="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearFieldError('email');
                    }}
                    placeholder="aarav.sharma@campus.edu"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`${inputBaseClass} pl-10 pr-3.5 ${getBorderClass(Boolean(fieldErrors.email))}`}
                  />
                </div>
                {fieldErrors.email && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.email}
                  </span>
                )}
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Mobile Number</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-dark-outline absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    call
                  </span>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      clearFieldError('mobile');
                    }}
                    placeholder="9876543210"
                    aria-invalid={Boolean(fieldErrors.mobile)}
                    className={`${inputBaseClass} pl-10 pr-3.5 ${getBorderClass(Boolean(fieldErrors.mobile))}`}
                  />
                </div>
                {fieldErrors.mobile && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.mobile}
                  </span>
                )}
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="password" className="font-body text-label-lg text-dark-on-surface">
                  Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    placeholder="Minimum 6 characters"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`${inputBaseClass} pl-3.5 pr-11 ${getBorderClass(Boolean(fieldErrors.password))}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-1.5 inline-flex items-center justify-center w-9 h-9 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {fieldErrors.password && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="confirm-password"
                  className="font-body text-label-lg text-dark-on-surface"
                >
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <input
                    id="confirm-password"
                    name="confirm_password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearFieldError('confirmPassword');
                    }}
                    placeholder="Re-enter password"
                    aria-invalid={Boolean(fieldErrors.confirmPassword || liveMismatch)}
                    className={`${inputBaseClass} pl-3.5 pr-11 ${getBorderClass(
                      Boolean(fieldErrors.confirmPassword || liveMismatch),
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirmPassword}
                    className="absolute right-1.5 inline-flex items-center justify-center w-9 h-9 rounded text-dark-on-surface-variant hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      {showConfirmPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {(fieldErrors.confirmPassword || liveMismatch) && (
                  <span className="font-body text-label-md text-dark-error">
                    {fieldErrors.confirmPassword || liveMismatch}
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={actionBusy}
              className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                how_to_reg
              </span>
              <span>{actionBusy ? 'Registering...' : 'Register'}</span>
            </button>
          </form>

          <div className="pt-gutter-md border-t border-dark-outline-variant flex flex-col gap-2 text-center">
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Already registered?
              <Link to="/login" className="font-semibold text-dark-primary hover:underline ml-1">
                Login
              </Link>
            </p>
            <p className="font-body text-label-md text-dark-on-surface-variant">
              Facing a registration or Voter ID error?
              <Link
                to={`/help?category=${encodeURIComponent('Voter ID Not Registered')}&voterId=${encodeURIComponent(voterId.trim())}`}
                className="font-semibold text-dark-primary hover:underline ml-1"
              >
                Help Desk &amp; Submit Report
              </Link>
            </p>
          </div>
        </div>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
