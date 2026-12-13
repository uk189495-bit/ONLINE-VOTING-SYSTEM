import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useVoting } from '../context/VotingContext';

export function HomePage() {
  const { election, candidates, totalRegisteredVoters } = useVoting();
  const { hash } = useLocation();
  const isActive = election.status === 'Active';

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, [hash]);

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="public" />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-dark-outline-variant">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-sm self-start px-3 py-1 rounded-full bg-dark-primary-soft text-dark-on-primary-soft">
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  verified_user
                </span>
                <span className="font-body text-label-md">College &amp; Student Election Portal</span>
              </div>

              <h1 className="font-headline text-display-lg-mobile sm:text-display-lg text-dark-on-surface text-balance">
                Your Vote, Your Choice
              </h1>

              <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose text-pretty">
                A simple, transparent online voting platform built for college elections, student
                council polls, and organizational voting. Register with your Voter ID, review
                candidates, and cast your ballot in under a minute.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    person_add
                  </span>
                  <span>Register as Voter</span>
                </Link>

                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg shadow-sm hover:bg-dark-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    login
                  </span>
                  <span>Voter Login</span>
                </Link>
              </div>
            </div>

            {/* Hero Summary Card */}
            <div className="lg:col-span-5">
              <div className="bg-dark-surface-container-low border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-title-md text-dark-on-surface">
                    Current Campus Election
                  </span>
                  <span
                    role="status"
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-body text-label-md whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-dark-error-container text-dark-on-error-container'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-[14px]"
                      aria-hidden="true"
                    >
                      {isActive ? 'check_circle' : 'lock'}
                    </span>
                    <span>{election.status}</span>
                  </span>
                </div>

                <div className="bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
                  <p className="font-body text-label-lg text-dark-on-surface">{election.title}</p>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {isActive
                      ? 'Voting is open for all verified student Voter IDs. Each registered voter can cast one secure vote.'
                      : 'Voting is currently closed for this election. Official vote tallies are available on the results page.'}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-gutter-sm">
                  <div className="bg-dark-surface border border-dark-outline-variant rounded-md p-3 text-center">
                    <p className="font-headline text-headline-sm text-dark-primary tabular-nums">
                      {totalRegisteredVoters}
                    </p>
                    <p className="font-body text-label-md text-dark-on-surface-variant">Voters</p>
                  </div>
                  <div className="bg-dark-surface border border-dark-outline-variant rounded-md p-3 text-center">
                    <p className="font-headline text-headline-sm text-dark-primary tabular-nums">
                      {candidates.length}
                    </p>
                    <p className="font-body text-label-md text-dark-on-surface-variant">
                      Candidates
                    </p>
                  </div>
                  <div className="bg-dark-surface border border-dark-outline-variant rounded-md p-3 text-center">
                    <p className="font-headline text-headline-sm text-dark-primary tabular-nums">
                      {election.totalVotes}
                    </p>
                    <p className="font-body text-label-md text-dark-on-surface-variant">
                      Votes Cast
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 text-body-md">
                  <Link
                    to="/admin"
                    className="font-body text-label-lg text-dark-primary hover:underline whitespace-nowrap"
                  >
                    Admin Dashboard →
                  </Link>
                  <Link
                    to="/results"
                    className="font-body text-label-lg text-dark-on-surface-variant hover:text-dark-primary whitespace-nowrap"
                  >
                    View Results
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section">
          <div className="max-w-2xl mb-gutter-xl">
            <h2 className="font-headline text-headline-lg text-dark-on-surface mb-2 text-balance">
              How Online Voting Works
            </h2>
            <p className="font-body text-body-lg text-dark-on-surface-variant">
              Three straightforward steps from registration to verified ballot submission.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <span
                className="w-11 h-11 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[24px]">badge</span>
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-headline-sm text-dark-on-surface">
                  1. Register Your Voter ID
                </h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Create an account using your full name, college Voter ID, email address, and
                  mobile number.
                </p>
              </div>
            </article>

            <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <span
                className="w-11 h-11 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[24px]">lock_open</span>
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-headline-sm text-dark-on-surface">
                  2. Log In to Your Dashboard
                </h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Sign in with your Voter ID and password to check election status and view approved
                  candidates.
                </p>
              </div>
            </article>

            <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
              <span
                className="w-11 h-11 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[24px]">task_alt</span>
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-headline text-headline-sm text-dark-on-surface">
                  3. Select &amp; Cast Vote
                </h3>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  Choose your preferred candidate and submit your vote. Your status updates
                  immediately to prevent duplicate voting.
                </p>
              </div>
            </article>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="bg-dark-surface border-t border-dark-outline-variant">
          <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg py-section grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
            <div className="md:col-span-8 flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-dark-on-surface text-balance">
                About This Project
              </h2>
              <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose">
                The Online Voting System is a campus election platform designed to deliver a clean,
                transparent digital ballot workflow for college clubs, student councils, and
                academic organizations—featuring real-time tallying, single-vote enforcement, and
                role-based administration.
              </p>
            </div>
            <div className="md:col-span-4 flex md:justify-end">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-primary-soft text-dark-primary font-body text-label-lg hover:bg-dark-primary hover:text-dark-on-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span>Get Started Now</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer variant="home" />
    </div>
  );
}
