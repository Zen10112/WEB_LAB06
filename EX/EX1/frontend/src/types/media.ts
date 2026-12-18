export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMime = (typeof ALLOWED_IMAGE_MIMES)[number];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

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

export interface CreatedPost {
  _id: string;
  authorUid: string;
  mediaUrl: string;
  caption: string;
  createdAt: string;
  updatedAt?: string;
}
