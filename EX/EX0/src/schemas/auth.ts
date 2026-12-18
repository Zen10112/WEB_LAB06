import { z } from 'zod';

export type AuthMode = 'signIn' | 'register';

export interface SignInPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends SignInPayload {
  username: string;
}

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export const signInSchema: z.ZodType<SignInPayload> = z.object({
  email: z.string().trim().pipe(z.email('Please enter a valid email address.')),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long.'),
});

export const registerSchema: z.ZodType<RegisterPayload> = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'Username must be at least 2 characters long.')
    .max(40, 'Username must be at most 40 characters long.'),
  email: z.string().trim().pipe(z.email('Please enter a valid email address.')),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters long.'),
});
