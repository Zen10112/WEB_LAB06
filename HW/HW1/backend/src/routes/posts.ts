import { Router, type Request, type RequestHandler, type Response } from 'express';
import { broadcastPostCreated } from '../lib/pusher';
import { PostModel } from '../models/Post';
import { verifyFirebaseToken, type AuthenticatedRequest } from '../middleware/auth';
import { createPostSchema } from '../schemas/hw1';

export function createPostsRouter(authMiddleware: RequestHandler = verifyFirebaseToken): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response): Promise<void> => {
    try {
      const posts = await PostModel.find().sort({ createdAt: -1 }).lean();
      res.json({ posts });
    } catch {
      res.status(500).json({ error: 'Failed to load posts' });
    }
  });

  router.post('/', authMiddleware, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const parsed = createPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid post payload',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const authorUid = req.user?.uid;
    if (!authorUid) {
      res.status(401).json({ error: 'Unauthorized: missing user identity' });
      return;
    }

    try {
      const created = await PostModel.create({
        username: parsed.data.username,
        caption: parsed.data.caption,
        mediaUrl: parsed.data.mediaUrl,
        authorUid,
      });
      const postObj = created.toObject();
      void broadcastPostCreated({
        ...postObj,
        _id: String(postObj._id),
      });
      res.status(201).json({ post: postObj });
    } catch {
      res.status(500).json({ error: 'Failed to create post' });
    }
  });

  return router;
}

const router = createPostsRouter();
export default router;
