import cors from 'cors';
import express, { type Express, type Request, type RequestHandler, type Response } from 'express';
import { verifyFirebaseToken } from './middleware/auth';
import { createCloudinarySignRouter } from './routes/cloudinarySign';
import { createPostsRouter } from './routes/posts';

export interface AppOptions {
  authMiddleware?: RequestHandler;
}

export function createApp(options: AppOptions = {}): Express {
  const app = express();
  const authMiddleware = options.authMiddleware ?? verifyFirebaseToken;

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    })
  );
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'hw1-backend' });
  });

  const cloudinarySignRouter = createCloudinarySignRouter(authMiddleware);
  app.use('/api/v2/media', cloudinarySignRouter);
  app.use('/', cloudinarySignRouter);
  app.use('/api/v2/posts', createPostsRouter(authMiddleware));

  return app;
}
