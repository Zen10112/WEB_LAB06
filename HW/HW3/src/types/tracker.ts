export type MatchOutcome = 'W' | 'D' | 'L';

export interface MatchRecord {
  id: string;
  opponent: string;
  score: string;
  outcome: MatchOutcome;
  playedAt: string;
}

export interface StandingRow {
  clubId: string;
  clubName: string;
  played: number;
  points: number;
  goalDifference: number;
}

export type FanMood = 'frustrated' | 'hopeful' | 'analytical';

export interface FanStory {
  id: string;
  author: string;
  mood: FanMood;
  headline: string;
  quote: string;
  postedAt: string;
}
