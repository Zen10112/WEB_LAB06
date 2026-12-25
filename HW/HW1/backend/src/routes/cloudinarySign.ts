import { Router, type Request, type RequestHandler, type Response } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { verifyFirebaseToken } from '../middleware/auth';
import { signMediaSchema } from '../schemas/hw1';

const SIGNED_UPLOAD_TTL_SECONDS = 3600;

export function createCloudinarySignRouter(authMiddleware: RequestHandler = verifyFirebaseToken): Router {
  const router = Router();

  const handleSignRequest = (req: Request, res: Response): void => {
    const parsed = signMediaSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid sign request payload',
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    if (!apiSecret || !apiKey || !cloudName) {
      res.status(500).json({ error: 'Cloudinary credentials are not configured on server' });
      return;
    }

    const timestamp = Math.round(Date.now() / 1000);
    const { folder } = parsed.data;
    const signature = cloudinary.utils.api_sign_request({ timestamp, folder }, apiSecret);

    res.json({
      signature,
      timestamp,
      folder,
      apiKey,
      cloudName,
      ttl: SIGNED_UPLOAD_TTL_SECONDS,
    });
  };

  // Supports both POST /api/v2/media/sign (HW1 spec) and POST /sign-cloudinary (Code Contract)
  router.post('/sign', authMiddleware, handleSignRequest);
  router.post('/sign-cloudinary', authMiddleware, handleSignRequest);

  return router;
}

const router = createCloudinarySignRouter();
export default router;
