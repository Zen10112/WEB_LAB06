import { useMemo, useState } from 'react';
import { FanReactionStories } from './components/FanReactionStories';
import {
  INITIAL_FAN_STORIES,
  INITIAL_MATCHES,
  INITIAL_STANDINGS,
  MAN_DAN_CLUB_ID,
} from './data/manDanData';
import {
  applyMatchOutcomeToStandings,
  calculateConsecutiveLosingStreak,
  calculateRelegationDelta,
} from './lib/streak';
import type { MatchOutcome, MatchRecord, StandingRow } from './types/tracker';

const OUTCOME_LABELS: Record<MatchOutcome, { score: string; label: string }> = {
  L: { score: '0 - 2', label: 'Record Loss' },
  D: { score: '1 - 1', label: 'Record Draw' },
  W: { score: '2 - 1', label: 'Record Win' },
};

export function App() {
  const [matches, setMatches] = useState<MatchRecord[]>(INITIAL_MATCHES);
  const [standings, setStandings] = useState<StandingRow[]>(INITIAL_STANDINGS);
  const [lastUpdateNote, setLastUpdateNote] = useState<string>('');

  const losingStreak = useMemo(
    () => calculateConsecutiveLosingStreak(matches),
    [matches]
  );

  const relegationDelta = useMemo(
    () => calculateRelegationDelta(standings, MAN_DAN_CLUB_ID),
    [standings]
  );

  const handleRecordOutcome = (outcome: MatchOutcome): void => {
    const matchNumber = matches.length + 1;
    const nextMatch: MatchRecord = {
      id: `m-${String(matchNumber).padStart(2, '0')}`,
      opponent: `Matchday ${matchNumber + 12} Rival`,
      score: OUTCOME_LABELS[outcome].score,
      outcome,
      playedAt: new Date().toISOString(),
    };

    const nextMatches = [nextMatch, ...matches];
    const nextStreak = calculateConsecutiveLosingStreak(nextMatches);
    setMatches(nextMatches);
    setStandings((prev) =>
      applyMatchOutcomeToStandings(prev, MAN_DAN_CLUB_ID, outcome)
    );
    setLastUpdateNote(
      `Recorded ${outcome} (${nextMatch.score}). Active consecutive losing streak: ${nextStreak}.`
    );
  };

  const handleReset = (): void => {
    setMatches(INITIAL_MATCHES);
    setStandings(INITIAL_STANDINGS);
    setLastUpdateNote('Reset dashboard to baseline matchday snapshot.');
  };

  return (
    <>
      <a className="skip-link" href="#crisis-dashboard">
        Skip to Man Dan FC dashboard
      </a>

      <header className="site-header">
        <div className="container">
          <p className="eyebrow">LIVE RELEGATION WATCH</p>
          <h1>Man Dan FC Crisis &amp; Table Tracker</h1>
          <p className="subtitle">
            Real-time consecutive losing-streak monitor, 2nd-from-bottom
            standings delta, and post-match fan reactions.
          </p>
        </div>
      </header>

      <main id="crisis-dashboard" className="container dashboard-stack">
        <section className="kpi-grid" aria-label="Key crisis metrics">
          <article className="kpi-card kpi-danger">
            <h2>Consecutive Losing Streak</h2>
            <p className="kpi-value" data-testid="losing-streak-count">
              {losingStreak}
            </p>
            <p className="kpi-note">
              {losingStreak > 0
                ? `${losingStreak} straight league ${losingStreak === 1 ? 'defeat' : 'defeats'}`
                : 'Losing streak broken'}
            </p>
          </article>

          <article className="kpi-card">
            <h2>Table Position Status</h2>
            <p className="kpi-value" data-testid="relegation-position">
              {relegationDelta.isSecondFromBottom
                ? '2nd from Bottom'
                : `#${relegationDelta.rank} of ${relegationDelta.totalClubs}`}
            </p>
            <p className="kpi-note">
              {relegationDelta.points} pts &middot;{' '}
              {relegationDelta.pointsAboveBottom >= 0
                ? `+${relegationDelta.pointsAboveBottom}`
                : relegationDelta.pointsAboveBottom}{' '}
              pts vs bottom ({relegationDelta.bottomClubName})
            </p>
          </article>

          <article className="kpi-card">
            <h2>Delta to Safety Line</h2>
            <p className="kpi-value" data-testid="safety-delta">
              {relegationDelta.pointsToSafety > 0
                ? `+${relegationDelta.pointsToSafety} pts`
                : `${relegationDelta.pointsToSafety} pts`}
            </p>
            <p className="kpi-note">
              Gap to {relegationDelta.safetyClubName} (safe zone)
            </p>
          </article>
        </section>

        <section className="panel" aria-labelledby="matchday-sim-heading">
          <div className="panel-header">
            <h2 id="matchday-sim-heading">Live Matchday Result Update</h2>
            <div className="action-row" role="group" aria-label="Simulate match result">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleRecordOutcome('L')}
              >
                Record Loss
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleRecordOutcome('D')}
              >
                Record Draw
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleRecordOutcome('W')}
              >
                Record Win
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleReset}
              >
                Reset
              </button>
            </div>
          </div>

          <p className="sr-status" role="status" aria-live="polite">
            {lastUpdateNote || `Current losing streak: ${losingStreak} matches.`}
          </p>

          <ul className="form-strip" aria-label="Recent match results">
            {matches.slice(0, 8).map((match) => (
              <li
                key={match.id}
                className={`form-pill form-${match.outcome.toLowerCase()}`}
              >
                <span className="form-code">{match.outcome}</span>
                <span className="form-opponent">
                  vs {match.opponent} ({match.score})
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel" aria-labelledby="standings-heading">
          <h2 id="standings-heading">Relegation Zone Standings</h2>
          <div className="table-wrap">
            <table className="standings-table">
              <caption className="table-caption">
                Bottom-six league standings showing points delta around the
                relegation line.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Pos</th>
                  <th scope="col">Club</th>
                  <th scope="col">Played</th>
                  <th scope="col">GD</th>
                  <th scope="col">Points</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row, index) => {
                  const isManDan = row.clubId === MAN_DAN_CLUB_ID;
                  const isSecondFromBottom = index === standings.length - 2;
                  return (
                    <tr
                      key={row.clubId}
                      className={isManDan ? 'row-highlight' : undefined}
                    >
                      <td>{index + 15}</td>
                      <td>
                        <strong>{row.clubName}</strong>
                        {isSecondFromBottom ? (
                          <span className="status-tag">2nd from bottom</span>
                        ) : null}
                      </td>
                      <td>{row.played}</td>
                      <td>
                        {row.goalDifference > 0
                          ? `+${row.goalDifference}`
                          : row.goalDifference}
                      </td>
                      <td>
                        <strong>{row.points}</strong>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <FanReactionStories stories={INITIAL_FAN_STORIES} />
      </main>
    </>
  );
}
