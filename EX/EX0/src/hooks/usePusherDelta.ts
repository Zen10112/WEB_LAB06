import { useCallback, useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import Pusher from 'pusher-js';
import { z } from 'zod';
import type { PostProps } from '../types/feed';

const deltaPostSchema = z.object({
  _id: z.string().min(1),
  author: z.string().min(1),
  authorRole: z.enum(['moderator', 'community']).optional(),
  caption: z.string().min(1),
  mediaUrl: z.string().min(1).optional(),
  mediaAlt: z.string().optional(),
  createdAt: z.string().optional(),
  likesCount: z.number().int().nonnegative().optional(),
  verificationsCount: z.number().int().nonnegative().optional(),
  sharesCount: z.number().int().nonnegative().optional(),
  isLiked: z.boolean().optional(),
  isVerified: z.boolean().optional(),
  isShared: z.boolean().optional(),
});

const isNonEmptyEnvValue = (value: string | undefined): boolean =>
  typeof value === 'string' && value.trim().length > 0 && !value.startsWith('your_');

export function mergeDeltaPost(
  prevPosts: readonly PostProps[],
  incomingPost: PostProps,
): PostProps[] {
  if (prevPosts.some((post) => post._id === incomingPost._id)) {
    return prevPosts as PostProps[];
  }
  return [incomingPost, ...prevPosts];
}

export interface UsePusherDeltaOptions {
  channelName: string;
  eventName: string;
}

export interface UsePusherDeltaResult {
  posts: PostProps[];
  setPosts: Dispatch<SetStateAction<PostProps[]>>;
  prependPost: (post: PostProps) => void;
  isPusherConfigured: boolean;
}

export function usePusherDelta(
  initialPosts: readonly PostProps[],
  { channelName, eventName }: UsePusherDeltaOptions,
): UsePusherDeltaResult {
  const [posts, setPosts] = useState<PostProps[]>(() => [...initialPosts]);

  const pusherKey = import.meta.env.VITE_PUSHER_KEY;
  const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER;
  const isPusherConfigured =
    isNonEmptyEnvValue(pusherKey) && isNonEmptyEnvValue(pusherCluster);

  const prependPost = useCallback((post: PostProps) => {
    setPosts((prev) => mergeDeltaPost(prev, post));
  }, []);

  useEffect(() => {
    if (!isPusherConfigured) {
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });
    const channel = pusher.subscribe(channelName);

    channel.bind(eventName, (rawPayload: unknown) => {
      const parsed = deltaPostSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return;
      }

      const data = parsed.data;
      const incomingPost: PostProps = {
        _id: data._id,
        author: data.author,
        authorRole: data.authorRole ?? 'community',
        caption: data.caption,
        mediaUrl: data.mediaUrl,
        mediaAlt: data.mediaAlt,
        createdAt: data.createdAt ?? new Date().toISOString(),
        likesCount: data.likesCount ?? 0,
        verificationsCount: data.verificationsCount ?? 0,
        sharesCount: data.sharesCount ?? 0,
        isLiked: data.isLiked ?? false,
        isVerified: data.isVerified ?? false,
        isShared: data.isShared ?? false,
      };

      setPosts((prev) => mergeDeltaPost(prev, incomingPost));
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [channelName, eventName, isPusherConfigured, pusherCluster, pusherKey]);

  return {
    posts,
    setPosts,
    prependPost,
    isPusherConfigured,
  };
}
