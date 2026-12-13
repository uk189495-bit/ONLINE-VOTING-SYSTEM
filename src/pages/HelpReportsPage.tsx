import { FormEvent, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useVoting } from '../context/VotingContext';
import { REPORT_CATEGORIES, ReportCategory } from '../types/voting';

const HELP_GUIDES = [
  {
    title: 'Voter ID Not Registered?',
    solution:
      'If Voter Login says your Voter ID is not found, open Voter Registration first to create your account using your campus Voter ID, email, and mobile number.',
    actionLabel: 'Go to Registration',
    actionTo: '/register',
  },
  {
    title: 'Password Mismatch or Login Issue',
    solution:
      'Use the eye icon inside any password box to verify what you typed. Passwords must be at least 6 characters and match in both registration fields.',
    actionLabel: 'Go to Voter Login',
    actionTo: '/login',
  },
  {
    title: 'Candidate Missing or Ballot Locked',
    solution:
      'Voters can cast one ballot only when the election status is Active. If a candidate is missing or the election shows Closed, submit a report below for the Admin.',
    actionLabel: 'View Election Results',
    actionTo: '/results',
  },
];

export function HelpReportsPage() {
  const [searchParams] = useSearchParams();
  const { activeVoter, reports, submitReport, actionBusy } = useVoting();

  const initialCategoryParam = searchParams.get('category') as ReportCategory | null;
  const initialCategory =
    initialCategoryParam && REPORT_CATEGORIES.includes(initialCategoryParam)
      ? initialCategoryParam
      : 'Voter ID Not Registered';

  const [reporterName, setReporterName] = useState(activeVoter?.fullName || '');
  const [voterId, setVoterId] = useState(
    searchParams.get('voterId') || activeVoter?.voterId || '',
  );
  const [category, setCategory] = useState<ReportCategory>(initialCategory);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [suggestedSolution, setSuggestedSolution] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const filteredReports = useMemo(() => {
    if (statusFilter === 'All') return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const res = await submitReport({
      reporterName,
      voterId,
      category,
      subject,
      description,
      suggestedSolution,
    });

    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error || 'Unable to submit report.' });
      return;
    }

    setSubject('');
    setDescription('');
    setSuggestedSolution('');
    setFeedback({
      type: 'success',
      text:
        res.message ||
        'Your report has been sent to the Admin Help Desk. Solutions will appear below once resolved.',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="public" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Page Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
              Help Desk &amp; Issue Reports
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
              Find quick solutions for Voter ID or candidate issues, or submit a report and
              suggestion directly to the election admin.
            </p>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Admin Resolution Panel</span>
          </Link>
        </section>

        {/* Quick Help & Common Solutions */}
        <section aria-labelledby="quick-help-heading" className="flex flex-col gap-gutter-md">
          <h2 id="quick-help-heading" className="font-headline text-headline-md text-dark-on-surface">
            Quick Help &amp; Solutions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {HELP_GUIDES.map((guide) => (
              <article
                key={guide.title}
                className="h-full bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-2">
                  <h3 className="font-headline text-headline-sm text-dark-on-surface">
                    {guide.title}
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {guide.solution}
                  </p>
                </div>
                <Link
                  to={guide.actionTo}
                  className="self-start font-body text-label-lg text-dark-primary hover:underline whitespace-nowrap"
                >
                  {guide.actionLabel} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Submit Report + Track Solutions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          {/* Submit Issue Report / Suggestion Form */}
          <section className="lg:col-span-5 bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-sm text-dark-on-surface">
                Submit a Report or Suggestion
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                Report unregistered Voter IDs, candidate errors, or app issues so the admin can
                post a solution.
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
                <p className="font-body text-body-md">{feedback.text}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-dark-on-surface">Your Name</span>
                  <input
                    type="text"
                    required
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-body text-label-lg text-dark-on-surface">
                    Voter ID (Optional)
                  </span>
                  <input
                    type="text"
                    value={voterId}
                    onChange={(e) => setVoterId(e.target.value)}
                    placeholder="e.g. STU-2026-0412"
                    className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-mono text-mono-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Issue Category</span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ReportCategory)}
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:outline-none"
                >
                  {REPORT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Issue Summary</span>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. Voter ID not recognized during login"
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">
                  Error Details / Description
                </span>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the error you encountered while filling out the form or casting a vote..."
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">
                  Suggested Solution (Optional)
                </span>
                <textarea
                  rows={2}
                  value={suggestedSolution}
                  onChange={(e) => setSuggestedSolution(e.target.value)}
                  placeholder="Share any fix or suggestion for the admin..."
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={actionBusy}
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  send
                </span>
                <span>{actionBusy ? 'Submitting...' : 'Submit Report'}</span>
              </button>
            </form>
          </section>

          {/* Submitted Reports & Admin Solutions Feed */}
          <section className="lg:col-span-7 bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-headline text-headline-sm text-dark-on-surface">
                  Submitted Reports &amp; Admin Solutions
                </h2>
                <p className="font-body text-label-md text-dark-on-surface-variant tabular-nums">
                  {filteredReports.length} {filteredReports.length === 1 ? 'report' : 'reports'}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-dark-surface-container rounded-lg self-start">
                {(['All', 'Open', 'Resolved'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1 rounded text-label-md transition-colors whitespace-nowrap cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {filteredReports.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-dark-outline-variant rounded-lg">
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  No reports match the selected filter.
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-dark-outline-variant">
                {filteredReports.map((rep) => (
                  <article key={rep.id} className="py-4 first:pt-1 last:pb-1 flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-label-md text-dark-on-surface-variant">
                        <span className="text-dark-primary font-semibold">{rep.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rep.reporterName}</span>
                        {rep.voterId && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-dark-on-surface">{rep.voterId}</span>
                          </>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${
                          rep.status === 'Resolved'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-warning-container text-on-warning-container'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          {rep.status === 'Resolved' ? 'check_circle' : 'schedule'}
                        </span>
                        <span>{rep.status}</span>
                      </span>
                    </div>

                    <h3 className="font-headline text-title-md text-dark-on-surface">
                      {rep.subject}
                    </h3>
                    <p className="font-body text-body-md text-dark-on-surface-variant">
                      {rep.description}
                    </p>

                    {rep.suggestedSolution && (
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        <span className="font-semibold text-dark-on-surface">Suggestion: </span>
                        {rep.suggestedSolution}
                      </p>
                    )}

                    {rep.adminSolution ? (
                      <div className="mt-1 rounded-lg bg-dark-primary-soft border border-dark-outline-variant px-gutter-md py-3">
                        <p className="font-body text-label-md text-dark-on-primary-soft">
                          Admin Solution
                        </p>
                        <p className="font-body text-body-md text-dark-on-surface mt-1">
                          {rep.adminSolution}
                        </p>
                      </div>
                    ) : (
                      <p className="font-body text-label-md text-dark-outline">
                        Awaiting admin review and solution.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer variant="home" />
    </div>
  );
}
