import { z } from 'zod';

const HEROKU_HOST_PATTERN = /\.herokuapp\.com$/i;

export const safeMediaUrlSchema = z
  .string()
  .trim()
  .url('Media URL must be a valid URL')
  .refine(
    (value) => {
      try {
        const parsed = new URL(value);
        return (
          (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
          !HEROKU_HOST_PATTERN.test(parsed.hostname)
        );
      } catch {
        return false;
      }
    },
    { message: 'Media URL must use http(s) and cannot reference *.herokuapp.com' }
  );

export const postSchema = z.object({
  _id: z.string().min(1),
  username: z.string().trim().min(1).max(80),
  caption: z.string().trim().min(1).max(1000),
  mediaUrl: safeMediaUrlSchema,
  createdAt: z.string().min(1),
  verified: z.boolean().optional(),
});

export const postsResponseSchema = z.object({
  posts: z.array(postSchema),
});

export const feedFilterSchema = z.object({
  query: z
    .string()
    .trim()
    .max(100, 'Search query must be 100 characters or fewer'),
});

const ALLOWED_MEDIA_PREFIXES = ['image/', 'video/'] as const;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const uploadEvidenceSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(80),
  caption: z.string().trim().min(1, 'Caption is required').max(1000),
  file: z
    .custom<File>((val) => val instanceof File, {
      message: 'Please select an image or video file',
    })
    .refine(
      (file) =>
        ALLOWED_MEDIA_PREFIXES.some((prefix) => file.type.startsWith(prefix)),
      { message: 'Only image or video files are supported' }
    )
    .refine((file) => file.size > 0 && file.size <= MAX_UPLOAD_BYTES, {
      message: 'File size must be between 1 byte and 10 MB',
    }),
});

export const signedMediaResponseSchema = z.object({
  signature: z.string().min(1),
  timestamp: z.number(),
  folder: z.string().min(1),
  apiKey: z.string().min(1),
  cloudName: z.string().min(1),
  ttl: z.number().positive(),
});

export const createdPostResponseSchema = z.object({
  post: postSchema,
});

export type FeedFilterInput = z.infer<typeof feedFilterSchema>;
export type UploadEvidenceInput = z.infer<typeof uploadEvidenceSchema>;
export type SignedMediaParams = z.infer<typeof signedMediaResponseSchema>;
