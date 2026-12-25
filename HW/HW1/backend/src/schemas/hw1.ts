import { z } from 'zod';

const HEROKU_HOST_PATTERN = /\.herokuapp\.com$/i;
const SAFE_FOLDER_PATTERN = /^[a-zA-Z0-9/_-]+$/;

export const createPostSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(80),
  caption: z.string().trim().min(1, 'Caption is required').max(1000),
  mediaUrl: z
    .string()
    .trim()
    .url('mediaUrl must be a valid URL')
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
      { message: 'mediaUrl must use http(s) and must not reference *.herokuapp.com' }
    ),
});

export const signMediaSchema = z.object({
  folder: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .regex(SAFE_FOLDER_PATTERN, 'Folder contains invalid characters')
    .optional()
    .default('evidence-feed'),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type SignMediaInput = z.infer<typeof signMediaSchema>;
