import Pusher from 'pusher';

let cachedPusher: Pusher | null = null;

function getPusherServer(): Pusher | null {
  if (cachedPusher) {
    return cachedPusher;
  }

  const appId = process.env.PUSHER_APP_ID;
  const key = process.env.PUSHER_KEY;
  const secret = process.env.PUSHER_SECRET;
  const cluster = process.env.PUSHER_CLUSTER;

  if (!appId || !key || !secret || !cluster) {
    return null;
  }

  cachedPusher = new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true,
  });

  return cachedPusher;
}

export async function broadcastPostCreated(post: Record<string, unknown>): Promise<void> {
  const pusher = getPusherServer();
  if (!pusher) {
    return;
  }
  try {
    await pusher.trigger('evidence-feed', 'post:created', post);
  } catch {
    // Non-blocking: post is already persisted in MongoDB.
  }
}
