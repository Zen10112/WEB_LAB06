import crypto from 'node:crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { HttpError } from '../middleware/errorHandler.js';
import {
  getExtensionForMime,
  type AllowedImageMime,
} from '../utils/magicBytes.js';

export const PRESIGN_EXPIRES_IN_SECONDS = 300;

export interface MediaSignInput {
  authorUid: string;
  contentType: AllowedImageMime;
  fileSize: number;
}

export interface R2SignedUploadResponse {
  provider: 'r2';
  method: 'PUT';
  uploadUrl: string;
  mediaUrl: string;
  objectKey: string;
  contentType: AllowedImageMime;
  expiresIn: number;
}

export interface CloudinarySignedUploadResponse {
  provider: 'cloudinary';
  method: 'POST';
  uploadUrl: string;
  mediaUrl: string;
  contentType: AllowedImageMime;
  expiresIn: number;
  fields: {
    api_key: string;
    timestamp: string;
    folder: string;
    public_id: string;
    signature: string;
  };
}

export type SignedUploadResponse =
  | R2SignedUploadResponse
  | CloudinarySignedUploadResponse;

function isConfigured(value: string | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0 && !value.startsWith('your_');
}

function createServiceUnavailableError(message: string): HttpError {
  const error: HttpError = new Error(message);
  error.statusCode = 503;
  return error;
}

async function signR2Upload(input: MediaSignInput): Promise<R2SignedUploadResponse> {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucketName = process.env.R2_BUCKET_NAME;
  const publicBaseUrl = process.env.R2_PUBLIC_BASE_URL;

  if (
    !isConfigured(accountId) ||
    !isConfigured(accessKeyId) ||
    !isConfigured(secretAccessKey) ||
    !isConfigured(bucketName) ||
    !isConfigured(publicBaseUrl)
  ) {
    throw createServiceUnavailableError(
      'Cloudflare R2 storage environment variables are not configured on the server.',
    );
  }

  const s3Client = new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  });

  const ext = getExtensionForMime(input.contentType);
  const objectKey = `evidence/${input.authorUid}/${crypto.randomUUID()}.${ext}`;

  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: objectKey,
    ContentType: input.contentType,
    ContentLength: input.fileSize,
  });

  const uploadUrl = await getSignedUrl(s3Client, command, {
    expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
  });

  const normalizedBaseUrl = publicBaseUrl.replace(/\/+$/, '');

  return {
    provider: 'r2',
    method: 'PUT',
    uploadUrl,
    mediaUrl: `${normalizedBaseUrl}/${objectKey}`,
    objectKey,
    contentType: input.contentType,
    expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
  };
}

function signCloudinaryUpload(input: MediaSignInput): CloudinarySignedUploadResponse {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!isConfigured(cloudName) || !isConfigured(apiKey) || !isConfigured(apiSecret)) {
    throw createServiceUnavailableError(
      'Cloudinary environment variables are not configured on the server.',
    );
  }

  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = `evidence/${input.authorUid}`;
  const publicId = crypto.randomUUID();
  const ext = getExtensionForMime(input.contentType);

  const paramsToSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash('sha1')
    .update(`${paramsToSign}${apiSecret}`)
    .digest('hex');

  return {
    provider: 'cloudinary',
    method: 'POST',
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    mediaUrl: `https://res.cloudinary.com/${cloudName}/image/upload/${folder}/${publicId}.${ext}`,
    contentType: input.contentType,
    expiresIn: PRESIGN_EXPIRES_IN_SECONDS,
    fields: {
      api_key: apiKey,
      timestamp,
      folder,
      public_id: publicId,
      signature,
    },
  };
}

export async function createSignedMediaUpload(
  input: MediaSignInput,
): Promise<SignedUploadResponse> {
  const provider = (process.env.STORAGE_PROVIDER ?? 'r2').toLowerCase();
  if (provider === 'cloudinary') {
    return signCloudinaryUpload(input);
  }
  return signR2Upload(input);
}
