import Pusher from 'pusher-js';
import { postSchema } from '../schemas/feed';
import type { Post } from '../types/post';

const CHANNEL_NAME = 'evidence-feed';
const EVENT_NAME = 'post:created';

export function subscribeToEvidenceFeed(onNewPost: (post: Post) => void): () => void {
  const key = import.meta.env.VITE_PUSHER_KEY;
  const cluster = import.meta.env.VITE_PUSHER_CLUSTER;

  if (!key || !cluster) {
    return () => {};
  }

  const pusher = new Pusher(key, { cluster });
  const channel = pusher.subscribe(CHANNEL_NAME);

  const handleCreated = (payload: unknown): void => {
    const parsed = postSchema.safeParse(payload);
    if (parsed.success) {
      onNewPost(parsed.data);
    }
  };

  channel.bind(EVENT_NAME, handleCreated);

  return () => {
    channel.unbind(EVENT_NAME, handleCreated);
    pusher.unsubscribe(CHANNEL_NAME);
    pusher.disconnect();
  };
}
