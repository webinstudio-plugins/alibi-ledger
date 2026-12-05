import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { createPost } from '../core/post';

export const menu = new Hono();
menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();
    return c.json<UiResponse>({
      navigateTo: new URL(post.permalink, 'https://www.reddit.com').href,
    });
  } catch (error) {
    console.error('Daily post creation failed', error);
    return c.json<UiResponse>(
      { showToast: 'Reddit could not create the daily post.' },
      400
    );
  }
});
