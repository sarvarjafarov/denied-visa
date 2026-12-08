import { Hono } from 'hono';
import { createPost } from '../core/post';

export const scheduler = new Hono();

/** Runs every day just after midnight UTC: opens a new interview window. */
scheduler.post('/daily-post', async (c) => {
  try {
    const post = await createPost();
    return c.json({ status: 'ok', postId: post.id }, 200);
  } catch (error) {
    console.error(`Daily post failed: ${error}`);
    return c.json({ status: 'error' }, 500);
  }
});
