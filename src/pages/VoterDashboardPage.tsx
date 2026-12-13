import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { useVoting } from '../context/VotingContext';

export function VoterDashboardPage() {
  const {
    election,
    candidates,
    activeVoter,
    castVote,
    actionBusy,
    cloudSynced,
    firebaseUser,
    signInWithGoogle,
  } = useVoting();

  const [selectedCandidateId, setSelectedCandidateId] = useState<string>(
    activeVoter?.votedCandidateId || '',
  );
  const [alertMessage, setAlertMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );

  const hasVoted = Boolean(activeVoter?.hasVoted);
  const isElectionActive = election.status === 'Active';
  const selectedCandidate = candidates.find(
    (c) => c.id === (hasVoted ? activeVoter?.votedCandidateId : selectedCandidateId),
  );

  const handleSelectCandidate = (candidateId: string) => {
    if (hasVoted || !isElectionActive) return;
    setSelectedCandidateId(candidateId);
  };

  const handleCastVote = async () => {
    if (!selectedCandidateId || hasVoted || !isElectionActive || actionBusy) return;
    setAlertMessage(null);
    const result = await castVote(selectedCandidateId);
    if (result.ok) {
      setAlertMessage({
        type: 'success',
        text:
          result.message ||
          `Thank you! Your vote for ${selectedCandidate?.name || 'your candidate'} has been recorded securely.`,
      });
    } else {
      setAlertMessage({
        type: 'error',
        text: result.error || 'Could not record vote.',
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="voter" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Cloud Sync Prompt when viewing cloud election without Google auth */}
        {cloudSynced && !firebaseUser && (
          <div className="rounded-lg px-gutter-lg py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md bg-dark-primary-soft text-dark-on-primary-soft border border-dark-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[20px] shrink-0" aria-hidden="true">
                cloud_sync
              </span>
              <p className="font-body text-body-md">
                Sign in with Google to bind your verified ballot directly to Cloud Firestore.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-gutter-md py-1.5 rounded bg-dark-primary text-dark-on-primary font-body text-label-md whitespace-nowrap shrink-0 cursor-pointer hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors"
            >
              Sign in with Google
            </button>
          </div>
        )}

        {/* Welcome & Election Status Banner */}
        <section className="bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-dark-on-surface text-balance">
              Welcome, {activeVoter?.fullName || 'Aarav Sharma'}
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              {election.title} · Voter ID:{' '}
              <span className="font-mono text-dark-on-surface">
                {activeVoter?.voterId || 'STU-2026-0412'}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Election Status */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
              <span className="font-body text-label-md text-dark-on-surface-variant">
                Election Status:
              </span>
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${
                  isElectionActive
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-dark-error-container text-dark-on-error-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {isElectionActive ? 'check_circle' : 'lock'}
                </span>
                <span>{election.status}</span>
              </span>
            </div>

            {/* Voting Status */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-dark-surface-container-low border border-dark-outline-variant">
              <span className="font-body text-label-md text-dark-on-surface-variant">
                Voting Status:
              </span>
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-body text-label-md whitespace-nowrap ${
                  hasVoted
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  {hasVoted ? 'check_circle' : 'schedule'}
                </span>
                <span>{hasVoted ? 'Already Voted' : 'Not Voted Yet'}</span>
              </span>
            </div>
          </div>
        </section>

        {/* Vote Confirmation / Feedback Message */}
        {alertMessage && (
          <div
            role="status"
            className={`rounded-lg px-gutter-lg py-4 flex items-center gap-gutter-sm border border-dark-outline-variant ${
              alertMessage.type === 'success'
                ? 'bg-success-container text-on-success-container'
                : 'bg-dark-error-container text-dark-on-error-container'
            }`}
          >
            <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
              {alertMessage.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <p className="font-body text-body-lg font-medium">{alertMessage.text}</p>
          </div>
        )}

        {!isElectionActive && !alertMessage && (
          <div
            role="status"
            className="rounded-lg px-gutter-lg py-4 flex items-center gap-gutter-sm bg-dark-error-container text-dark-on-error-container border border-dark-outline-variant"
          >
            <span className="material-symbols-outlined text-[22px] shrink-0" aria-hidden="true">
              lock
            </span>
            <p className="font-body text-body-lg font-medium">
              Voting is currently closed by the election administrator. You can view the official
              results using the link below.
            </p>
          </div>
        )}

        {/* Candidate Selection Section */}
        <section className="flex flex-col gap-gutter-lg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
            <div>
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                Choose Your Candidate
              </h2>
              <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                Select one candidate below and click Cast Vote to submit your ballot.
              </p>
            </div>
            <span className="font-body text-label-lg text-dark-primary whitespace-nowrap">
              {selectedCandidate ? `Selected: ${selectedCandidate.name}` : 'No candidate selected'}
            </span>
          </div>

          {candidates.length === 0 ? (
            <div className="bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-xl text-center">
              <p className="font-body text-body-lg text-dark-on-surface-variant">
                No candidates are currently listed on the ballot.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              {candidates.map((candidate) => {
                const isSelected = selectedCandidate?.id === candidate.id;
                const locked = hasVoted || !isElectionActive;

                return (
                  <article
                    key={candidate.id}
                    className={`h-full border-2 rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md transition-colors duration-state-change ${
                      isSelected
                        ? 'border-dark-primary bg-dark-primary-soft'
                        : 'border-dark-outline-variant bg-dark-surface'
                    }`}
                  >
                    <div className="flex flex-col gap-gutter-md">
                      <div className="flex items-center gap-gutter-md">
                        <SafeImage
                          src={candidate.photoUrl}
                          alt={`Portrait of ${candidate.name}`}
                          fallbackLabel={candidate.name}
                          className="w-16 h-16 rounded-full object-cover border border-dark-outline-variant shrink-0"
                        />
                        <header className="flex flex-col gap-0.5 min-w-0">
                          <h3 className="font-headline text-headline-sm text-dark-on-surface truncate">
                            {candidate.name}
                          </h3>
                          <p className="font-body text-label-lg text-dark-primary truncate">
                            {candidate.position}
                          </p>
                        </header>
                      </div>
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        {candidate.manifesto}
                      </p>
                    </div>

                    <footer className="pt-gutter-md border-t border-dark-outline-variant">
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => handleSelectCandidate(candidate.id)}
                        className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2.5 rounded font-body text-label-lg transition-colors duration-state-change whitespace-nowrap ${
                          isSelected
                            ? 'bg-dark-primary text-dark-on-primary'
                            : 'bg-dark-primary-soft text-dark-primary hover:bg-dark-primary hover:text-dark-on-primary'
                        } ${locked ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          {isSelected ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                        <span>{isSelected ? 'Selected' : 'Select Candidate'}</span>
                      </button>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}

          {/* Cast Vote Action Bar */}
          <div className="bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-1">
              <p className="font-body text-body-md text-dark-on-surface-variant">
                {hasVoted
                  ? 'Your ballot has been recorded. Duplicate voting is locked for your Voter ID.'
                  : 'Once cast, your vote is final and cannot be changed.'}
              </p>
              <Link
                to={`/help?category=${encodeURIComponent('Ballot / Voting Error')}&voterId=${encodeURIComponent(activeVoter?.voterId || '')}`}
                className="inline-flex items-center gap-1 font-body text-label-md text-dark-primary hover:underline self-start"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  support_agent
                </span>
                <span>Missing candidate or ballot issue? Report to Admin</span>
              </Link>
            </div>
            <button
              type="button"
              disabled={!selectedCandidateId || hasVoted || !isElectionActive || actionBusy}
              onClick={handleCastVote}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3 rounded font-body text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                selectedCandidateId && !hasVoted && isElectionActive && !actionBusy
                  ? 'bg-dark-primary text-dark-on-primary shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container cursor-pointer'
                  : 'bg-dark-surface-container-high text-dark-outline cursor-not-allowed'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                how_to_vote
              </span>
              <span>
                {hasVoted ? 'Vote Submitted' : actionBusy ? 'Submitting...' : 'Cast Vote'}
              </span>
            </button>
          </div>
        </section>
      </main>

      <Footer variant="voter" />
    </div>
  );
}
