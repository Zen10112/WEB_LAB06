import cors from 'cors';
import express, { type Express } from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import { mediaRouter } from './routes/media.js';
import { postsRouter } from './routes/posts.js';

export function createApp(): Express {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5174' }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ex1-backend' });
  });

  app.use('/api/v2/media', mediaRouter);
  app.use('/api/v2/posts', postsRouter);
  app.use(errorHandler);

  return app;
}
