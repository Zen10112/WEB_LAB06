export interface StoryProps {
  _id: string;
  playerName: string;
  incidentTag: string;
  summary: string;
  timestamp: string;
  isVerified?: boolean;
}

export interface PostProps {
  _id: string;
  author: string;
  authorRole?: 'moderator' | 'community';
  caption: string;
  mediaUrl?: string;
  mediaAlt?: string;
  createdAt: string;
  likesCount: number;
  verificationsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isVerified?: boolean;
  isShared?: boolean;
}
