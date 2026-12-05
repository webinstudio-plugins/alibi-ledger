import { Hono } from 'hono';
import type { TriggerResponse } from '@devvit/web/shared';
import { createPost } from '../core/post';

export const triggers = new Hono();
triggers.post('/on-app-install', async (c) => {
  try {
    const post = await createPost();
    return c.json<TriggerResponse>({
      status: 'success',
      message: `Daily desk opened at ${post.id}.`,
    });
  } catch (error) {
    console.error('Install post creation failed', error);
    return c.json<TriggerResponse>(
      { status: 'error', message: 'Daily post creation failed.' },
      500
    );
  }
});
