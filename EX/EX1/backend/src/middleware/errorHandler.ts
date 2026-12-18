import type { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';

export interface HttpError extends Error {
  statusCode?: number;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (res.headersSent) {
    return;
  }

  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'File size exceeds the 5MB limit.'
        : err.message;
    res.status(400).json({ error: message });
    return;
  }

  const httpError = err as HttpError | undefined;
  const statusCode =
    typeof httpError?.statusCode === 'number' && httpError.statusCode >= 400
      ? httpError.statusCode
      : 500;

  const message =
    statusCode < 500 && err instanceof Error
      ? err.message
      : statusCode === 503 && err instanceof Error
        ? err.message
        : 'Internal server error.';

  res.status(statusCode).json({ error: message });
}
