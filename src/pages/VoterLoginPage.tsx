import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { useVoting } from '../context/VotingContext';
import { STITCH_IMAGES } from '../types/voting';

export function VoterLoginPage() {
  const navigate = useNavigate();
  const { loginWithVoterId, signInWithGoogle, firebaseUser } = useVoting();

  const [voterId, setVoterId] = useState('STU-2026-0412');
  const [password, setPassword] = useState('campus2026');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const result = await loginWithVoterId(voterId, password);
    if (!result.ok) {
      setErrorMsg(result.error || 'Unable to log in.');
      return;
    }
    navigate('/voter');
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setBusy(true);
    const res = await signInWithGoogle();
    setBusy(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Google sign-in was cancelled or failed.');
      return;
    }
    navigate('/voter');
  };

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="public" />

      <main className="flex-1 flex items-center justify-center px-gutter-md sm:px-gutter-lg py-gutter-xl">
        <div className="w-full max-w-4xl bg-dark-surface border border-dark-outline-variant rounded-xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12">
          {/* Left Illustration Panel */}
          <div className="md:col-span-6 bg-dark-primary-soft p-gutter-lg sm:p-gutter-xl flex flex-col justify-between gap-gutter-lg border-b md:border-b-0 md:border-r border-dark-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-dark-on-primary-soft tracking-wider">
                Secure Campus Ballot
              </span>
              <h2 className="font-headline text-headline-md text-dark-on-surface text-balance">
                Every Verified Vote Counts
              </h2>
            </div>

            <div className="rounded-lg overflow-hidden bg-dark-surface border border-dark-outline-variant shadow-sm">
              <SafeImage
                src={STITCH_IMAGES.loginIllustration}
                alt="Student placing a digital ballot into a secure royal blue voting box"
                fallbackLabel="Ballot Box"
                fallbackIcon="how_to_vote"
                className="w-full h-56 sm:h-64 object-cover"
              />
            </div>

            <p className="font-body text-body-md text-dark-on-surface-variant">
              Sign in with your assigned college Voter ID to view active candidates and submit your
              single confidential vote.
            </p>
          </div>

          {/* Right Login Form */}
          <div className="md:col-span-6 p-gutter-lg sm:p-gutter-xl flex flex-col justify-center gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-dark-on-surface">Voter Login</h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-balance">
                Enter your Voter ID and password to access your ballot.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-md px-gutter-md py-3 flex items-start gap-gutter-sm bg-dark-error-container text-dark-on-error-container"
              >
                <span className="material-symbols-outlined text-[20px] shrink-0 mt-0.5" aria-hidden="true">
                  error
                </span>
                <div className="flex flex-col gap-1">
                  <p className="font-body text-body-md">{errorMsg}</p>
                  <Link
                    to={`/help?category=${encodeURIComponent('Voter ID Not Registered')}&voterId=${encodeURIComponent(voterId.trim())}`}
                    className="font-body text-label-md underline self-start"
                  >
                    Voter ID not working or need help? Submit a report →
                  </Link>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Voter ID</span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-dark-outline absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    badge
                  </span>
                  <input
                    id="login-voter-id"
                    name="voter_id"
                    type="text"
                    required
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value)}
                    placeholder="Enter your Voter ID"
                    className="w-full rounded border border-dark-outline-variant bg-dark-surface pl-10 pr-3.5 py-2.5 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="login-password" className="font-body text-label-lg text-dark-on-surface">
                  Password
                </label>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined text-[18px] text-dark-outline absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded border border-dark-outline-variant bg-dark-surface pl-10 pr-11 py-2.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none transition-colors duration-state-change"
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
              </div>

              <button
                type="submit"
                className="mt-2 w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  login
                </span>
                <span>Login</span>
              </button>

              {!firebaseUser && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleGoogleLogin}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-dark-surface-container text-dark-on-surface border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary transition-colors duration-state-change whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    verified_user
                  </span>
                  <span>{busy ? 'Signing in...' : 'Sign in with Google (Cloud Sync)'}</span>
                </button>
              )}
            </form>

            <div className="pt-gutter-md border-t border-dark-outline-variant flex flex-col gap-2 text-center">
              <p className="font-body text-body-md text-dark-on-surface-variant">
                New voter?
                <Link to="/register" className="font-semibold text-dark-primary hover:underline ml-1">
                  Register new account
                </Link>
              </p>
              <p className="font-body text-label-md text-dark-on-surface-variant">
                Facing an error or unregistered ID?
                <Link
                  to={`/help?category=${encodeURIComponent('Voter ID Not Registered')}&voterId=${encodeURIComponent(voterId.trim())}`}
                  className="font-semibold text-dark-primary hover:underline ml-1"
                >
                  Help &amp; Submit Report
                </Link>
              </p>
              <p className="font-body text-label-md text-dark-on-surface-variant">
                Election officer?
                <Link
                  to="/admin"
                  className="font-semibold text-dark-on-surface hover:text-dark-primary hover:underline ml-1"
                >
                  Go to Admin Dashboard
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
