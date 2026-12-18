import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import {
  verifyFirebaseToken,
  type AuthenticatedRequest,
} from '../middleware/verifyFirebaseToken.js';
import { createSignedMediaUpload } from '../services/mediaSigner.js';
import {
  ALLOWED_IMAGE_MIMES,
  MAX_MEDIA_BYTES,
  detectImageMimeFromMagicBytes,
  type AllowedImageMime,
} from '../utils/magicBytes.js';

export const mediaSignSchema = z.object({
  contentType: z.enum(ALLOWED_IMAGE_MIMES, {
    message: 'contentType must be image/jpeg, image/png, or image/webp.',
  }),
  fileSize: z
    .number()
    .int('fileSize must be an integer number of bytes.')
    .positive('fileSize must be greater than 0.')
    .max(MAX_MEDIA_BYTES, 'fileSize must not exceed 5MB (5242880 bytes).'),
});

// Memory-only Multer >= 2.3.0 (patches GHSA-qvfw-j98x-7q72) for small avatar proxy uploads.
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_MEDIA_BYTES,
    files: 1,
  },
});

export const mediaRouter = Router();

mediaRouter.post('/sign', verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  if (!req.user?.uid) {
    res.status(401).json({ error: 'Unauthorized: Missing authenticated user.' });
    return;
  }

  const parsed = mediaSignSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid media signing request.',
      details: parsed.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  const signed = await createSignedMediaUpload({
    authorUid: req.user.uid,
    contentType: parsed.data.contentType,
    fileSize: parsed.data.fileSize,
  });

  res.status(200).json(signed);
});

mediaRouter.post(
  '/avatar',
  verifyFirebaseToken,
  avatarUpload.single('avatar'),
  async (req: AuthenticatedRequest, res) => {
    if (!req.user?.uid) {
      res.status(401).json({ error: 'Unauthorized: Missing authenticated user.' });
      return;
    }

    const file = req.file;
    if (!file) {
      res.status(400).json({ error: 'Missing avatar file.' });
      return;
    }

    const detectedMime = detectImageMimeFromMagicBytes(file.buffer);
    if (!detectedMime) {
      res.status(400).json({
        error: 'Invalid binary signature. File content must be JPEG, PNG, or WebP.',
      });
      return;
    }

    if (!ALLOWED_IMAGE_MIMES.includes(file.mimetype as AllowedImageMime) || file.mimetype !== detectedMime) {
      res.status(400).json({
        error: 'Declared MIME type does not match binary magic bytes.',
      });
      return;
    }

    res.status(200).json({
      verified: true,
      authorUid: req.user.uid,
      detectedMime,
      size: file.size,
    });
  },
);
