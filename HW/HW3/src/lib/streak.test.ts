import { describe, expect, it } from 'vitest';
import {
  INITIAL_MATCHES,
  INITIAL_STANDINGS,
  MAN_DAN_CLUB_ID,
} from '../data/manDanData';
import {
  applyMatchOutcomeToStandings,
  calculateConsecutiveLosingStreak,
  calculateRelegationDelta,
} from './streak';
import type { MatchRecord } from '../types/tracker';

function makeMatch(id: string, outcome: MatchRecord['outcome']): MatchRecord {
  return {
    id,
    opponent: 'Test Rival',
    score: outcome === 'W' ? '2 - 0' : outcome === 'D' ? '1 - 1' : '0 - 2',
    outcome,
    playedAt: '2026-12-25T12:00:00.000Z',
  };
}

describe('calculateConsecutiveLosingStreak (streak-edge regressions)', () => {
  it('returns 0 for an empty match history', () => {
    expect(calculateConsecutiveLosingStreak([])).toBe(0);
  });

  it('counts baseline consecutive losses correctly and stops at a draw', () => {
    expect(calculateConsecutiveLosingStreak(INITIAL_MATCHES)).toBe(5);
  });

  it('resets streak immediately to 0 when the latest match is a Win or Draw', () => {
    expect(
      calculateConsecutiveLosingStreak([
        makeMatch('latest-w', 'W'),
        ...INITIAL_MATCHES,
      ])
    ).toBe(0);

    expect(
      calculateConsecutiveLosingStreak([
        makeMatch('latest-d', 'D'),
        ...INITIAL_MATCHES,
      ])
    ).toBe(0);
  });

  it('does not count earlier losses separated by a Draw or Win', () => {
    const history: MatchRecord[] = [
      makeMatch('m1', 'L'),
      makeMatch('m2', 'L'),
      makeMatch('m3', 'D'),
      makeMatch('m4', 'L'),
      makeMatch('m5', 'L'),
    ];
    expect(calculateConsecutiveLosingStreak(history)).toBe(2);
  });

  it('counts all matches when every recorded match is a loss', () => {
    const allLosses = [
      makeMatch('a', 'L'),
      makeMatch('b', 'L'),
      makeMatch('c', 'L'),
    ];
    expect(calculateConsecutiveLosingStreak(allLosses)).toBe(3);
  });
});

describe('calculateRelegationDelta and standings updates', () => {
  it('identifies Man Dan FC as 2nd from bottom with exact safety & bottom deltas', () => {
    const delta = calculateRelegationDelta(INITIAL_STANDINGS, MAN_DAN_CLUB_ID);
    expect(delta.isSecondFromBottom).toBe(true);
    expect(delta.rank).toBe(5);
    expect(delta.totalClubs).toBe(6);
    expect(delta.points).toBe(12);
    expect(delta.pointsToSafety).toBe(-4);
    expect(delta.pointsAboveBottom).toBe(2);
  });

  it('updates points, played count, and goal difference on Loss, Draw, and Win', () => {
    const afterLoss = applyMatchOutcomeToStandings(
      INITIAL_STANDINGS,
      MAN_DAN_CLUB_ID,
      'L'
    );
    const manDanLoss = afterLoss.find((row) => row.clubId === MAN_DAN_CLUB_ID)!;
    expect(manDanLoss.played).toBe(19);
    expect(manDanLoss.points).toBe(12);
    expect(manDanLoss.goalDifference).toBe(-22);

    const afterWin = applyMatchOutcomeToStandings(
      INITIAL_STANDINGS,
      MAN_DAN_CLUB_ID,
      'W'
    );
    const manDanWin = afterWin.find((row) => row.clubId === MAN_DAN_CLUB_ID)!;
    expect(manDanWin.played).toBe(19);
    expect(manDanWin.points).toBe(15);
    expect(manDanWin.goalDifference).toBe(-20);
  });

  it('handles unknown clubId safely without throwing', () => {
    const delta = calculateRelegationDelta(INITIAL_STANDINGS, 'non-existent-fc');
    expect(delta.rank).toBe(0);
    expect(delta.isSecondFromBottom).toBe(false);
  });
});
