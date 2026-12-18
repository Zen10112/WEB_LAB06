import { Router } from 'express';
import { z } from 'zod';
import { Post } from '../models/Post.js';
import {
  verifyFirebaseToken,
  type AuthenticatedRequest,
} from '../middleware/verifyFirebaseToken.js';

const createPostSchema = z.object({
  mediaUrl: z
    .string()
    .trim()
    .pipe(z.url('mediaUrl must be a valid URL.'))
    .refine(
      (value) => value.startsWith('https://') || value.startsWith('http://'),
      'mediaUrl must use http or https protocol.',
    ),
  caption: z
    .string()
    .trim()
    .min(1, 'caption is required.')
    .max(1000, 'caption must be at most 1000 characters.'),
});

export const postsRouter = Router();

// Express 5 automatically forwards rejected promises from async handlers to errorHandler.
postsRouter.get('/', async (_req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(50).lean();
  res.json({ posts });
});

postsRouter.post('/', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  if (!req.user?.uid) {
    res.status(401).json({ error: 'Unauthorized: Missing authenticated user.' });
    return;
  }

  const parsed = createPostSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid post payload.',
      details: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  const createdPost = await Post.create({
    authorUid: req.user.uid,
    mediaUrl: parsed.data.mediaUrl,
    caption: parsed.data.caption,
  });

  res.status(201).json({ post: createdPost });
});
