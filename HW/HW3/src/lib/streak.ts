import type { MatchOutcome, MatchRecord, StandingRow } from '../types/tracker';

export interface RelegationDeltaSummary {
  rank: number;
  totalClubs: number;
  isSecondFromBottom: boolean;
  points: number;
  pointsToSafety: number;
  pointsAboveBottom: number;
  safetyClubName: string;
  bottomClubName: string;
}

/**
 * Counts consecutive losses ('L') starting from the most recent match (index 0).
 */
export function calculateConsecutiveLosingStreak(
  matches: readonly MatchRecord[]
): number {
  let streak = 0;
  for (const match of matches) {
    if (match.outcome === 'L') {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function sortStandings(rows: readonly StandingRow[]): StandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) {
      return b.goalDifference - a.goalDifference;
    }
    return a.clubName.localeCompare(b.clubName);
  });
}

export function applyMatchOutcomeToStandings(
  rows: readonly StandingRow[],
  clubId: string,
  outcome: MatchOutcome
): StandingRow[] {
  const pointsDelta = outcome === 'W' ? 3 : outcome === 'D' ? 1 : 0;
  const gdDelta = outcome === 'W' ? 1 : outcome === 'L' ? -1 : 0;

  const updated = rows.map((row) =>
    row.clubId === clubId
      ? {
          ...row,
          played: row.played + 1,
          points: row.points + pointsDelta,
          goalDifference: row.goalDifference + gdDelta,
        }
      : row
  );

  return sortStandings(updated);
}

/**
 * Computes standings delta relative to the relegation safety line (4th from bottom)
 * and the bottom club in the provided table slice.
 */
export function calculateRelegationDelta(
  rows: readonly StandingRow[],
  clubId: string
): RelegationDeltaSummary {
  const sorted = sortStandings(rows);
  const totalClubs = sorted.length;
  const idx = sorted.findIndex((row) => row.clubId === clubId);

  if (idx === -1 || totalClubs === 0) {
    return {
      rank: 0,
      totalClubs,
      isSecondFromBottom: false,
      points: 0,
      pointsToSafety: 0,
      pointsAboveBottom: 0,
      safetyClubName: 'N/A',
      bottomClubName: 'N/A',
    };
  }

  const target = sorted[idx]!;
  const bottom = sorted[totalClubs - 1]!;
  // Safety line is the club immediately above the bottom-3 relegation zone.
  const safetyIdx = Math.max(0, totalClubs - 4);
  const safetyClub = sorted[safetyIdx]!;

  return {
    rank: idx + 1,
    totalClubs,
    isSecondFromBottom: totalClubs >= 2 && idx === totalClubs - 2,
    points: target.points,
    pointsToSafety: target.points - safetyClub.points,
    pointsAboveBottom: target.points - bottom.points,
    safetyClubName: safetyClub.clubName,
    bottomClubName: bottom.clubName,
  };
}
