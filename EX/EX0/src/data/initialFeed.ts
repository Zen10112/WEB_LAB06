import type { PostProps, StoryProps } from '../types/feed';

export const INITIAL_STORIES: readonly StoryProps[] = [
  {
    _id: 'story-himass-01',
    playerName: 'Himass',
    incidentTag: 'Match #14 Log',
    summary: 'Replay frame timestamp 12:41 submitted for moderator review.',
    timestamp: '2026-12-18T12:41:00Z',
    isVerified: true,
  },
  {
    _id: 'story-tanvuu-02',
    playerName: 'TanVuu',
    incidentTag: 'Comms Audit',
    summary: 'Voice comms clip and scoreboard snapshot archived.',
    timestamp: '2026-12-18T13:05:00Z',
    isVerified: true,
  },
  {
    _id: 'story-mod-03',
    playerName: 'Referee Desk',
    incidentTag: 'Dossier Update',
    summary: 'Official ruling timeline opened for community evidence.',
    timestamp: '2026-12-18T13:30:00Z',
    isVerified: false,
  },
];

export const INITIAL_POSTS: readonly PostProps[] = [
  {
    _id: 'post-evidence-001',
    author: 'Tournament Moderator',
    authorRole: 'moderator',
    caption:
      '#JusticeForHimassTanVuu — Initial match dossier created. Attach timestamped screenshots and round logs below.',
    createdAt: '2026-12-18T13:15:00Z',
    likesCount: 24,
    verificationsCount: 12,
    sharesCount: 7,
    isLiked: false,
    isVerified: true,
    isShared: false,
  },
  {
    _id: 'post-evidence-002',
    author: 'Community Analyst',
    authorRole: 'community',
    caption:
      'Cross-checked round 9 kill-feed timestamps against broadcast HUD for Himass & TanVuu incident review.',
    createdAt: '2026-12-18T13:42:00Z',
    likesCount: 15,
    verificationsCount: 6,
    sharesCount: 4,
    isLiked: false,
    isVerified: false,
    isShared: false,
  },
];
