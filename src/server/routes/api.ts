import { Hono } from 'hono';
import { TRPCError } from '@trpc/server';
import { getHTTPStatusCodeFromError } from '@trpc/server/http';
import { appRouter } from '../trpc';

// The named HTTP routes expose the same validated tRPC procedures to both post entrypoints.
const desk = appRouter.createCaller({});
export const api = new Hono()
  .get('/state', async (c) => {
    const id = c.req.query('caseId');
    return c.json(
      await desk.state({
        ...(id === undefined ? {} : { caseId: Number(id) }),
        cover: c.req.query('cover') === '1',
      })
    );
  })
  .post('/submit', async (c) => c.json(await desk.submit(await c.req.json())))
  .get('/leaderboard', async (c) =>
    c.json(await desk.leaderboard(Number(c.req.query('caseId'))))
  )
  .post('/share-comment', async (c) =>
    c.json(await desk.shareComment(await c.req.json()))
  );

api.onError((error) => {
  const status =
    error instanceof TRPCError
      ? getHTTPStatusCodeFromError(error)
      : error instanceof SyntaxError
        ? 400
        : 500;
  if (status >= 500) console.error('Desk request failed', error);
  return new Response(
    JSON.stringify({
      message:
        status >= 500
          ? 'The desk is temporarily unavailable. Try again.'
          : error.message,
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    }
  );
});
