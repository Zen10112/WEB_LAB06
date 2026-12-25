import type { FanStory, MatchRecord, StandingRow } from '../types/tracker';

export const MAN_DAN_CLUB_ID = 'man-dan-fc';

export const INITIAL_MATCHES: MatchRecord[] = [
  {
    id: 'm-06',
    opponent: 'Binh Thanh United',
    score: '0 - 2',
    outcome: 'L',
    playedAt: '2026-12-22T19:30:00.000Z',
  },
  {
    id: 'm-05',
    opponent: 'Thu Duc Athletic',
    score: '1 - 3',
    outcome: 'L',
    playedAt: '2026-12-18T19:30:00.000Z',
  },
  {
    id: 'm-04',
    opponent: 'Saigon Harbor FC',
    score: '0 - 1',
    outcome: 'L',
    playedAt: '2026-12-14T18:00:00.000Z',
  },
  {
    id: 'm-03',
    opponent: 'Tan Binh Rovers',
    score: '1 - 2',
    outcome: 'L',
    playedAt: '2026-12-10T18:00:00.000Z',
  },
  {
    id: 'm-02',
    opponent: 'District 7 City',
    score: '0 - 4',
    outcome: 'L',
    playedAt: '2026-12-06T17:00:00.000Z',
  },
  {
    id: 'm-01',
    opponent: 'Phu Nhuan Wanderers',
    score: '1 - 1',
    outcome: 'D',
    playedAt: '2026-12-01T17:00:00.000Z',
  },
];

export const INITIAL_STANDINGS: StandingRow[] = [
  {
    clubId: 'saigon-harbor',
    clubName: 'Saigon Harbor FC',
    played: 18,
    points: 20,
    goalDifference: -7,
  },
  {
    clubId: 'tan-binh-rovers',
    clubName: 'Tan Binh Rovers',
    played: 18,
    points: 18,
    goalDifference: -10,
  },
  {
    clubId: 'phu-nhuan-wanderers',
    clubName: 'Phu Nhuan Wanderers',
    played: 18,
    points: 16,
    goalDifference: -13,
  },
  {
    clubId: 'go-vap-albion',
    clubName: 'Go Vap Albion',
    played: 18,
    points: 15,
    goalDifference: -15,
  },
  {
    clubId: MAN_DAN_CLUB_ID,
    clubName: 'Man Dan FC',
    played: 18,
    points: 12,
    goalDifference: -21,
  },
  {
    clubId: 'cu-chi-town',
    clubName: 'Cu Chi Town',
    played: 18,
    points: 10,
    goalDifference: -25,
  },
];

export const INITIAL_FAN_STORIES: FanStory[] = [
  {
    id: 'story-1',
    author: 'Minh_TribuneB',
    mood: 'frustrated',
    headline: 'Five straight defeats and zero midfield control',
    quote:
      'We conceded before the 15th minute again. Sitting second from bottom in December feels brutally familiar.',
    postedAt: '2026-12-22T21:45:00.000Z',
  },
  {
    id: 'story-2',
    author: 'Linh_TacticsLab',
    mood: 'analytical',
    headline: 'Set-piece xGA explains the 6-point safety gap',
    quote:
      'Four of the last seven goals came from unmarked back-post corners. Fixing zonal marking could stop the slide.',
    postedAt: '2026-12-22T22:10:00.000Z',
  },
  {
    id: 'story-3',
    author: 'Khang_NorthStand',
    mood: 'hopeful',
    headline: 'Academy keeper kept us alive in the second half',
    quote:
      'One clean sheet at home breaks the losing streak and pulls us right back within touching distance of safety.',
    postedAt: '2026-12-23T08:05:00.000Z',
  },
];
