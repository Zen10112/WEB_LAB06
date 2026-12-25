export interface Post {
  _id: string;
  username: string;
  caption: string;
  mediaUrl: string;
  createdAt: string;
  verified?: boolean;
}

export interface IncidentStory {
  _id: string;
  username: string;
  title: string;
  summary: string;
  thumbnailUrl: string;
  createdAt: string;
}
