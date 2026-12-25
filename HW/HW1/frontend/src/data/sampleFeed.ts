import type { IncidentStory, Post } from '../types/post';

export const INITIAL_STORIES: IncidentStory[] = [
  {
    _id: 'story-01',
    username: 'himass_witness',
    title: 'Match Replay Log',
    summary: 'Timestamped replay archive capturing the disputed match sequence.',
    thumbnailUrl: 'https://placehold.co/160x160/0f172a/e2e8f0?text=Replay',
    createdAt: '2026-12-20T09:30:00.000Z',
  },
  {
    _id: 'story-02',
    username: 'tanvuu_support',
    title: 'Community Statement',
    summary: 'Verified community timeline and open letter for transparent review.',
    thumbnailUrl: 'https://placehold.co/160x160/1e293b/f8fafc?text=Notice',
    createdAt: '2026-12-21T14:15:00.000Z',
  },
  {
    _id: 'story-03',
    username: 'audit_desk',
    title: 'Clip Verification',
    summary: 'Frame-by-frame metadata check confirming original capture integrity.',
    thumbnailUrl: 'https://placehold.co/160x160/1e3a5f/f8fafc?text=Audit',
    createdAt: '2026-12-22T18:45:00.000Z',
  },
];

export const FALLBACK_POSTS: Post[] = [
  {
    _id: 'post-seed-01',
    username: 'himass_witness',
    caption: 'Original match evidence screenshot archived with full timestamp metadata.',
    mediaUrl: 'https://placehold.co/800x450/0f172a/f8fafc?text=Evidence+01',
    createdAt: '2026-12-23T10:00:00.000Z',
    verified: false,
  },
  {
    _id: 'post-seed-02',
    username: 'tanvuu_support',
    caption: 'Signed direct media archive of the post-match appeal summary.',
    mediaUrl: 'https://placehold.co/800x450/1e293b/f8fafc?text=Evidence+02',
    createdAt: '2026-12-24T12:30:00.000Z',
    verified: true,
  },
];
