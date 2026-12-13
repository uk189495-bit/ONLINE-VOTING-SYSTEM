import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { SafeImage } from '../components/SafeImage';
import { useVoting } from '../context/VotingContext';

const RANK_LABELS = ['Winner', '2nd Place', '3rd Place', '4th Place', '5th Place'];

export function ElectionResultsPage() {
  const { election, candidates } = useVoting();

  const sortedCandidates = useMemo(() => {
    return [...candidates].sort((a, b) => b.votes - a.votes);
  }, [candidates]);

  const totalCandidateVotes = useMemo(() => {
    const sum = sortedCandidates.reduce((acc, c) => acc + c.votes, 0);
    return Math.max(sum, election.totalVotes);
  }, [sortedCandidates, election.totalVotes]);

  const leader = sortedCandidates[0];
  const runnerUp = sortedCandidates[1];
  const margin = leader && runnerUp ? leader.votes - runnerUp.votes : leader ? leader.votes : 0;
  const leaderShare =
    leader && totalCandidateVotes > 0
      ? ((leader.votes / totalCandidateVotes) * 100).toFixed(1)
      : '0.0';

  const getBarColorClass = (index: number) => {
    if (index === 0) return 'bg-dark-primary';
    if (index === 1) return 'bg-dark-secondary';
    return 'bg-dark-outline';
  };

  return (
    <div className="min-h-screen flex flex-col bg-campus-radial">
      <Navbar variant="results" />

      <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        {/* Page Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-dark-on-surface">
              Election Results
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
              {election.title} · Official vote tally and winner summary ({election.status})
            </p>
          </div>

          <div className="bg-dark-surface border border-dark-outline-variant rounded-xl px-gutter-lg py-3 shadow-sm flex items-center gap-gutter-md shrink-0">
            <span
              className="w-10 h-10 rounded-md bg-dark-primary-soft text-dark-primary flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-[22px]">ballot</span>
            </span>
            <div>
              <p className="font-body text-label-md text-dark-on-surface-variant">
                Total Votes Submitted
              </p>
              <p className="font-headline text-headline-md text-dark-on-surface tabular-nums">
                {totalCandidateVotes}
              </p>
            </div>
          </div>
        </section>

        {/* Winner Announcement Section */}
        {leader && (
          <section className="bg-dark-surface border-2 border-dark-primary rounded-xl p-gutter-lg sm:p-gutter-xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-lg">
            <div className="flex items-center gap-gutter-lg">
              <SafeImage
                src={leader.photoUrl}
                alt={`Portrait of election leader ${leader.name}`}
                fallbackLabel={leader.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-dark-primary shrink-0"
              />
              <div className="flex flex-col gap-1">
                <span
                  role="status"
                  className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-success-container text-on-success-container font-body text-label-md whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    emoji_events
                  </span>
                  <span>
                    {election.status === 'Closed' ? 'Official Winner' : 'Winner Announcement'}
                  </span>
                </span>
                <h2 className="font-headline text-headline-md text-dark-on-surface mt-1">
                  {leader.name}
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  {leader.position} · Leading with{' '}
                  <span className="font-mono font-semibold text-dark-on-surface tabular-nums">
                    {leader.votes}
                  </span>{' '}
                  votes (<span className="tabular-nums">{leaderShare}%</span>)
                </p>
              </div>
            </div>

            <div className="bg-dark-primary-soft rounded-lg px-gutter-lg py-3 text-left sm:text-right shrink-0">
              <p className="font-body text-label-md text-dark-on-primary-soft">Winning Margin</p>
              <p className="font-headline text-headline-sm text-dark-primary tabular-nums">
                +{margin} Votes
              </p>
            </div>
          </section>
        )}

        {/* Bar Chart & Vote Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
          {/* Bar Chart Comparing Votes */}
          <section className="lg:col-span-7 bg-dark-surface border border-dark-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-dark-on-surface">
                Vote Comparison Chart
              </h2>
              <span className="font-body text-label-md text-dark-on-surface-variant tabular-nums">
                Out of {totalCandidateVotes} total votes
              </span>
            </div>

            <div className="flex flex-col gap-gutter-lg flex-1 justify-center">
              {sortedCandidates.length === 0 ? (
                <p className="font-body text-body-md text-dark-on-surface-variant">
                  No candidates available to chart.
                </p>
              ) : (
                sortedCandidates.map((cand, index) => {
                  const pct =
                    totalCandidateVotes > 0 ? (cand.votes / totalCandidateVotes) * 100 : 0;
                  const pctLabel = pct.toFixed(1);

                  return (
                    <div key={cand.id} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-label-lg text-dark-on-surface">
                          {cand.name}
                        </span>
                        <span
                          className={`font-mono text-mono-md tabular-nums ${
                            index === 0 ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                          }`}
                        >
                          {cand.votes} votes ({pctLabel}%)
                        </span>
                      </div>
                      <div className="w-full h-5 rounded-full bg-dark-surface-container overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${getBarColorClass(index)}`}
                          style={{ width: `${Math.max(pct, cand.votes > 0 ? 2 : 0)}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Candidate-wise Vote Counts Table */}
          <section className="lg:col-span-5 bg-dark-surface border border-dark-outline-variant rounded-xl shadow-sm overflow-hidden flex flex-col">
            <div className="px-gutter-lg py-4 border-b border-dark-outline-variant">
              <h2 className="font-headline text-headline-sm text-dark-on-surface">
                Candidate Vote Counts
              </h2>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead className="bg-dark-surface-container-low border-b border-dark-outline-variant">
                  <tr>
                    <th
                      scope="col"
                      className="px-gutter-lg py-3 font-body text-label-md text-dark-on-surface-variant tracking-wider"
                    >
                      Candidate
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-lg py-3 font-body text-label-md text-dark-on-surface-variant tracking-wider text-right"
                    >
                      Votes
                    </th>
                    <th
                      scope="col"
                      className="px-gutter-lg py-3 font-body text-label-md text-dark-on-surface-variant tracking-wider text-right"
                    >
                      Share
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-outline-variant">
                  {sortedCandidates.map((cand, index) => {
                    const pctLabel =
                      totalCandidateVotes > 0
                        ? ((cand.votes / totalCandidateVotes) * 100).toFixed(1)
                        : '0.0';
                    const rankLabel = RANK_LABELS[index] || `${index + 1}th Place`;

                    return (
                      <tr key={cand.id} className={index === 0 ? 'bg-dark-primary-soft/50' : ''}>
                        <td className="px-gutter-lg py-4">
                          <p
                            className={`font-body text-body-md text-dark-on-surface ${
                              index === 0 ? 'font-semibold' : 'font-medium'
                            }`}
                          >
                            {cand.name}
                          </p>
                          <p
                            className={`font-body text-label-md ${
                              index === 0 ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                            }`}
                          >
                            {rankLabel}
                          </p>
                        </td>
                        <td className="px-gutter-lg py-4 font-mono text-mono-md text-dark-on-surface text-right tabular-nums">
                          {cand.votes}
                        </td>
                        <td
                          className={`px-gutter-lg py-4 font-mono text-mono-md text-right tabular-nums ${
                            index === 0 ? 'text-dark-primary' : 'text-dark-on-surface-variant'
                          }`}
                        >
                          {pctLabel}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Bottom Navigation Action */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <Link
            to="/admin"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-primary text-dark-on-primary font-body text-label-lg shadow-sm hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to Admin Dashboard</span>
          </Link>

          <Link
            to="/voter"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-dark-surface text-dark-primary border border-dark-outline-variant font-body text-label-lg hover:bg-dark-primary-soft transition-colors duration-state-change whitespace-nowrap shrink-0"
          >
            <span>Go to Voter Dashboard</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </main>

      <Footer variant="results" />
    </div>
  );
}
