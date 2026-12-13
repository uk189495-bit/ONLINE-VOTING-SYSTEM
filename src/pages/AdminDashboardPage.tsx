import { FormEvent, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useVoting } from '../context/VotingContext';

export function AdminDashboardPage() {
  const {
    election,
    candidates,
    voters,
    reports,
    totalRegisteredVoters,
    addCandidate,
    removeCandidate,
    setElectionStatus,
    resolveReport,
    reopenReport,
    deleteReport,
    actionBusy,
    firebaseUser,
    isAdminUser,
    cloudSynced,
    signInWithGoogle,
    initializeCloudElection,
  } = useVoting();

  const [alert, setAlert] = useState<{ type: 'info' | 'error'; text: string } | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPos, setNewPos] = useState('Student Council President');
  const [newManifesto, setNewManifesto] = useState('');
  const [voterSearch, setVoterSearch] = useState('');
  const [reportFilter, setReportFilter] = useState<'All' | 'Open' | 'Resolved'>('All');
  const [resolvingReportId, setResolvingReportId] = useState<string | null>(null);
  const [solutionText, setSolutionText] = useState('');

  const isActive = election.status === 'Active';
  const turnoutPct =
    totalRegisteredVoters > 0
      ? ((election.totalVotes / totalRegisteredVoters) * 100).toFixed(1)
      : '0.0';

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'Open').length,
    [reports],
  );

  const filteredReports = useMemo(() => {
    if (reportFilter === 'All') return reports;
    return reports.filter((r) => r.status === reportFilter);
  }, [reports, reportFilter]);

  const filteredVoters = useMemo(() => {
    const q = voterSearch.trim().toLowerCase();
    if (!q) return voters;
    return voters.filter(
      (v) =>
        v.voterId.toLowerCase().includes(q) ||
        v.fullName.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q),
    );
  }, [voters, voterSearch]);

  const handleStatusChange = async (status: 'Active' | 'Closed') => {
    const res = await setElectionStatus(status);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Could not update election status.' });
      return;
    }
    setAlert({
      type: 'info',
      text:
        status === 'Active'
          ? 'Election has been started. Voters can now cast their ballots.'
          : 'Election has been closed. Voting is paused and final results are ready.',
    });
  };

  const handleAddCandidate = async (e: FormEvent) => {
    e.preventDefault();
    const res = await addCandidate(newName, newPos, newManifesto);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Unable to add candidate.' });
      return;
    }
    const addedName = newName.trim();
    setNewName('');
    setNewPos('Student Council President');
    setNewManifesto('');
    setModalOpen(false);
    setAlert({ type: 'info', text: `Candidate "${addedName}" added to the ballot.` });
  };

  const handleRemoveCandidate = async (candidateId: string, name: string) => {
    const res = await removeCandidate(candidateId);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Unable to remove candidate.' });
      return;
    }
    setAlert({ type: 'info', text: `Candidate "${name}" removed from the ballot.` });
  };

  const handleInitCloud = async () => {
    const res = await initializeCloudElection();
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Failed to initialize Cloud Firestore.' });
      return;
    }
    setAlert({
      type: 'info',
      text: res.message || 'Cloud Firestore initialized with Campus Election 2026.',
    });
  };

  const handleStartResolve = (reportId: string, existingSolution: string) => {
    setResolvingReportId(reportId);
    setSolutionText(existingSolution || '');
  };

  const handleSaveSolution = async (e: FormEvent, reportId: string) => {
    e.preventDefault();
    const res = await resolveReport(reportId, solutionText);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Unable to resolve report.' });
      return;
    }
    setResolvingReportId(null);
    setSolutionText('');
    setAlert({
      type: 'info',
      text: 'Report marked as Resolved and your solution note is now visible in Help & Reports.',
    });
  };

  const handleReopenReport = async (reportId: string) => {
    const res = await reopenReport(reportId);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Unable to reopen report.' });
      return;
    }
    setAlert({ type: 'info', text: 'Report reopened for further review.' });
  };

  const handleDeleteReport = async (reportId: string) => {
    const res = await deleteReport(reportId);
    if (!res.ok) {
      setAlert({ type: 'error', text: res.error || 'Unable to delete report.' });
      return;
    }
    if (resolvingReportId === reportId) {
      setResolvingReportId(null);
      setSolutionText('');
    }
    setAlert({ type: 'info', text: 'Report removed from the Help Desk queue.' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="admin" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Cloud Admin Connection Bar */}
        {(!firebaseUser || (!cloudSynced && isAdminUser)) && (
          <div className="rounded-lg px-gutter-lg py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-dark-primary-soft text-dark-on-primary-soft border border-dark-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                cloud_upload
              </span>
              <p className="font-body text-body-md">
                {!firebaseUser
                  ? 'Sign in with your verified Admin Google account to persist changes to Cloud Firestore.'
                  : 'Cloud Firestore is ready. Initialize the Campus Election 2026 records in the cloud.'}
              </p>
            </div>
            {!firebaseUser ? (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="px-gutter-md py-1.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-md whitespace-nowrap shrink-0 cursor-pointer hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors"
              >
                Admin Google Sign-In
              </button>
            ) : (
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleInitCloud}
                className="px-gutter-md py-1.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-md whitespace-nowrap shrink-0 cursor-pointer hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors disabled:opacity-60"
              >
                {actionBusy ? 'Initializing...' : 'Initialize Cloud Election'}
              </button>
            )}
          </div>
        )}

        {/* Welcome & Election Controls */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <h1 className="font-headline text-headline-lg text-dark-on-surface">Welcome Admin</h1>
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-body text-label-md whitespace-nowrap ${
                  isActive
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-dark-error-container text-dark-on-error-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {isActive ? 'check_circle' : 'lock'}
                </span>
                <span>{isActive ? 'Election Active' : 'Election Closed'}</span>
              </span>
            </div>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Manage candidates, monitor registered voters, resolve user reports, and control
              election status.
            </p>
          </div>

          {/* Primary Admin Action Buttons */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                person_add
              </span>
              <span>Add Candidate</span>
            </button>

            <button
              type="button"
              disabled={actionBusy || isActive}
              onClick={() => void handleStatusChange('Active')}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-success text-on-success font-body text-label-lg shadow-sm hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                play_arrow
              </span>
              <span>Start Election</span>
            </button>

            <button
              type="button"
              disabled={actionBusy || !isActive}
              onClick={() => void handleStatusChange('Closed')}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-dark-error text-dark-on-error font-body text-label-lg shadow-sm hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                stop_circle
              </span>
              <span>Close Election</span>
            </button>

            <Link
              to="/results"
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2.5 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg shadow-sm hover:bg-dark-primary-soft transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bar_chart
              </span>
              <span>View Results</span>
            </Link>
          </div>
        </section>

        {/* Status Notification Banner */}
        {alert && (
          <div
            role="status"
            className={`rounded-lg px-gutter-md py-3 flex items-center justify-between gap-gutter-sm border border-dark-outline-variant ${
              alert.type === 'error'
                ? 'bg-dark-error-container text-dark-on-error-container'
                : 'bg-dark-primary-soft text-dark-on-primary-soft'
            }`}
          >
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                {alert.type === 'error' ? 'error' : 'info'}
              </span>
              <p className="font-body text-body-md">{alert.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setAlert(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded hover:bg-dark-surface/30 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}

        {/* 3 KPI Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-label-lg text-dark-on-surface-variant">
                Total Registered Voters
              </h2>
              <span
                className="w-9 h-9 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[20px]">group</span>
              </span>
            </header>
            <div>
              <p className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                {totalRegisteredVoters}
              </p>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                Verified student &amp; club members
              </p>
            </div>
          </article>

          <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-label-lg text-dark-on-surface-variant">
                Total Candidates
              </h2>
              <span
                className="w-9 h-9 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[20px]">person_search</span>
              </span>
            </header>
            <div>
              <p className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                {candidates.length}
              </p>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                Approved for 2026 ballot
              </p>
            </div>
          </article>

          <article className="h-full bg-dark-surface border border-dark-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-label-lg text-dark-on-surface-variant">Total Votes</h2>
              <span
                className="w-9 h-9 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-[20px]">how_to_vote</span>
              </span>
            </header>
            <div>
              <p className="font-headline text-headline-lg text-dark-on-surface tabular-nums">
                {election.totalVotes}
              </p>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1 tabular-nums">
                {turnoutPct}% voter turnout so far
              </p>
            </div>
          </article>
        </section>

        {/* Candidate Management Table */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-dark-on-surface">
              Candidate Management
            </h2>
            <span className="font-body text-label-md text-dark-on-surface-variant tabular-nums">
              {candidates.length} active {candidates.length === 1 ? 'candidate' : 'candidates'}
            </span>
          </div>

          <div className="w-full overflow-x-auto bg-dark-surface border border-dark-outline-variant rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-dark-surface-container-low border-b border-dark-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Candidate Name
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Position
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider text-right"
                  >
                    Votes
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider text-right"
                  >
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant">
                {candidates.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-gutter-lg py-8 text-center text-dark-on-surface-variant">
                      No candidates added yet. Click &ldquo;Add Candidate&rdquo; to create the first
                      ballot entry.
                    </td>
                  </tr>
                ) : (
                  candidates.map((cand) => (
                    <tr
                      key={cand.id}
                      className="hover:bg-dark-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-lg py-4 font-body text-body-md text-dark-on-surface font-medium">
                        {cand.name}
                      </td>
                      <td className="px-gutter-lg py-4 font-body text-body-md text-dark-on-surface-variant">
                        {cand.position}
                      </td>
                      <td className="px-gutter-lg py-4 font-mono text-mono-md text-dark-on-surface text-right tabular-nums">
                        {cand.votes}
                      </td>
                      <td className="px-gutter-lg py-4 text-right">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleRemoveCandidate(cand.id, cand.name)}
                          className="font-body text-label-md text-dark-error hover:underline cursor-pointer disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Registered Voters Table */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                Registered Voters
              </h2>
              <span className="font-body text-label-md text-dark-on-surface-variant tabular-nums">
                Showing {filteredVoters.length} of {voters.length} roster entries
              </span>
            </div>

            <div className="relative flex items-center w-full sm:w-64">
              <span
                className="material-symbols-outlined text-[18px] text-dark-outline absolute left-3 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={voterSearch}
                onChange={(e) => setVoterSearch(e.target.value)}
                placeholder="Filter by ID or name..."
                aria-label="Filter registered voters"
                className="w-full rounded border border-dark-outline-variant bg-dark-surface pl-9 pr-3 py-1.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="w-full overflow-x-auto bg-dark-surface border border-dark-outline-variant rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-dark-surface-container-low border-b border-dark-outline-variant">
                <tr>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Voter ID
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Full Name
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Email
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Mobile
                  </th>
                  <th
                    scope="col"
                    className="px-gutter-lg py-3.5 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant">
                {filteredVoters.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-gutter-lg py-8 text-center text-dark-on-surface-variant">
                      No matching voters found.
                    </td>
                  </tr>
                ) : (
                  filteredVoters.map((voter) => (
                    <tr
                      key={voter.voterId + voter.uid}
                      className="hover:bg-dark-surface-container-low transition-colors duration-state-change"
                    >
                      <td className="px-gutter-lg py-4 font-mono text-mono-md text-dark-primary whitespace-nowrap">
                        {voter.voterId}
                      </td>
                      <td className="px-gutter-lg py-4 font-body text-body-md text-dark-on-surface font-medium whitespace-nowrap">
                        {voter.fullName}
                      </td>
                      <td className="px-gutter-lg py-4 font-body text-body-md text-dark-on-surface-variant">
                        {voter.email}
                      </td>
                      <td className="px-gutter-lg py-4 font-mono text-mono-md text-dark-on-surface-variant tabular-nums">
                        {voter.mobile}
                      </td>
                      <td className="px-gutter-lg py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${
                            voter.hasVoted
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {voter.hasVoted ? 'Voted' : 'Not Voted'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Support Reports & Suggestions Queue */}
        <section aria-labelledby="admin-reports-heading" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h2 id="admin-reports-heading" className="font-headline text-headline-md text-dark-on-surface">
                  Support Reports &amp; Suggestions
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-body text-label-md tabular-nums">
                  {openReportsCount} open
                </span>
              </div>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-0.5">
                Review issues reported by voters or candidates and publish step-by-step solutions.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div
                role="tablist"
                aria-label="Filter support reports"
                className="inline-flex rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-1"
              >
                {(['All', 'Open', 'Resolved'] as const).map((tab) => {
                  const active = reportFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setReportFilter(tab)}
                      className={`px-3 py-1 rounded font-body text-label-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                      }`}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>

              <Link
                to="/help"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-surface border border-dark-outline-variant font-body text-label-md text-dark-primary hover:bg-dark-primary-soft transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  support_agent
                </span>
                <span>Public Help Desk</span>
              </Link>
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-xl text-center">
              <p className="font-body text-body-md text-dark-on-surface-variant">
                No {reportFilter === 'All' ? '' : reportFilter.toLowerCase() + ' '}reports in the
                queue right now.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {filteredReports.map((report) => {
                const isEditing = resolvingReportId === report.id;
                const isResolved = report.status === 'Resolved';

                return (
                  <article
                    key={report.id}
                    className="bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
                  >
                    <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-gutter-xs">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-dark-primary-soft text-dark-on-primary-soft font-body text-label-md">
                            {report.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-body text-label-md ${
                              isResolved
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                              {isResolved ? 'check_circle' : 'pending'}
                            </span>
                            <span>{report.status}</span>
                          </span>
                        </div>
                        <h3 className="font-headline text-headline-sm text-dark-on-surface mt-1">
                          {report.subject}
                        </h3>
                        <p className="font-body text-label-md text-dark-on-surface-variant">
                          Reported by <span className="font-medium text-dark-on-surface">{report.reporterName}</span>
                          {report.voterId ? (
                            <>
                              {' '}
                              · Voter ID:{' '}
                              <span className="font-mono text-dark-primary">{report.voterId}</span>
                            </>
                          ) : null}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => handleStartResolve(report.id, report.adminSolution)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-md hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                            {isResolved ? 'edit_note' : 'task_alt'}
                          </span>
                          <span>{isResolved ? 'Edit Solution' : 'Resolve & Add Solution'}</span>
                        </button>

                        {isResolved && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => void handleReopenReport(report.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-dark-surface border border-dark-outline-variant font-body text-label-md text-dark-on-surface-variant hover:text-dark-on-surface transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                          >
                            Reopen
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void handleDeleteReport(report.id)}
                          aria-label={`Delete report ${report.subject}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-dark-surface border border-dark-outline-variant font-body text-label-md text-dark-error hover:bg-dark-error-container hover:text-dark-on-error-container transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                        >
                          Delete
                        </button>
                      </div>
                    </header>

                    <div className="flex flex-col gap-gutter-sm">
                      <p className="font-body text-body-md text-dark-on-surface">{report.description}</p>

                      {report.suggestedSolution && (
                        <div className="rounded-lg px-gutter-md py-2.5 bg-dark-surface-container-low border border-dark-outline-variant">
                          <span className="font-body text-label-md text-dark-on-surface-variant block">
                            Reporter&apos;s Suggestion:
                          </span>
                          <p className="font-body text-body-md text-dark-on-surface mt-0.5">
                            {report.suggestedSolution}
                          </p>
                        </div>
                      )}

                      {report.adminSolution && !isEditing && (
                        <div className="rounded-lg px-gutter-md py-2.5 bg-success-container text-on-success-container border border-dark-outline-variant">
                          <span className="font-body text-label-md font-semibold block">
                            Admin Solution:
                          </span>
                          <p className="font-body text-body-md mt-0.5">{report.adminSolution}</p>
                        </div>
                      )}
                    </div>

                    {isEditing && (
                      <form
                        onSubmit={(e) => void handleSaveSolution(e, report.id)}
                        className="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-sm"
                      >
                        <label className="flex flex-col gap-1.5">
                          <span className="font-body text-label-lg text-dark-on-surface">
                            Admin Solution / Help Note
                          </span>
                          <textarea
                            rows={3}
                            required
                            value={solutionText}
                            onChange={(e) => setSolutionText(e.target.value)}
                            placeholder="Explain the fix or step-by-step instruction so the voter or candidate can resolve the issue..."
                            className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2.5 font-body text-body-md text-dark-on-surface placeholder:text-dark-outline focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none"
                          />
                        </label>
                        <div className="flex items-center justify-end gap-gutter-sm">
                          <button
                            type="button"
                            onClick={() => {
                              setResolvingReportId(null);
                              setSolutionText('');
                            }}
                            className="px-gutter-md py-1.5 rounded bg-dark-surface border border-dark-outline-variant font-body text-label-md text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={actionBusy}
                            className="px-gutter-md py-1.5 rounded bg-success text-on-success font-body text-label-md hover:opacity-90 cursor-pointer disabled:opacity-60"
                          >
                            {actionBusy ? 'Saving...' : 'Save Solution & Resolve'}
                          </button>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Add Candidate Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-candidate-title"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-gutter-md"
        >
          <div className="w-full max-w-md bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h3 id="add-candidate-title" className="font-headline text-headline-sm text-dark-on-surface">
                Add New Candidate
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded flex items-center justify-center text-dark-on-surface-variant hover:bg-dark-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <form onSubmit={handleAddCandidate} className="flex flex-col gap-gutter-md">
              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Candidate Name</span>
                <input
                  id="new-cand-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Siddharth Rao"
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2.5 font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">Position</span>
                <input
                  id="new-cand-pos"
                  type="text"
                  required
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value)}
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2.5 font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-body text-label-lg text-dark-on-surface">
                  Campaign Manifesto (Optional)
                </span>
                <textarea
                  rows={3}
                  value={newManifesto}
                  onChange={(e) => setNewManifesto(e.target.value)}
                  placeholder="Brief platform highlights..."
                  className="w-full rounded border border-dark-outline-variant bg-dark-surface px-3.5 py-2 font-body text-body-md text-dark-on-surface focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-soft focus:outline-none"
                />
              </label>

              <div className="flex items-center justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-2 rounded bg-dark-surface border border-dark-outline-variant font-body text-label-lg text-dark-on-surface-variant hover:text-dark-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="px-gutter-md py-2 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container cursor-pointer disabled:opacity-60"
                >
                  Save Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer variant="admin" />
    </div>
  );
}
