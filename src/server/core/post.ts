import { reddit } from '@devvit/web/server';

export const createPost = () =>
  reddit.submitCustomPost({
    title: 'Alibi Ledger — Daily 60s Deduction Desk',
  });
