import { initTRPC, TRPCError } from '@trpc/server';
import type { StateRequest } from '../shared/api';
import { boundedInt, isShareRequest, isSubmitRequest } from '../shared/scoring';
import { deskState, leaderboard, share, stamp } from './core/desk';

const t = initTRPC.create();
function stateInput(value: unknown): StateRequest {
  if (typeof value !== 'object' || value === null)
    throw new Error('Invalid file request.');
  const result: StateRequest = {};
  if ('caseId' in value) {
    if (!boundedInt(value.caseId, 1, 45))
      throw new Error('Choose a case from 1 to 45.');
    result.caseId = value.caseId;
  }
  if ('cover' in value) result.cover = value.cover === true;
  return result;
}
export const appRouter = t.router({
  state: t.procedure.input(stateInput).query(({ input }) => deskState(input)),
  submit: t.procedure
    .input((v: unknown) => {
      if (!isSubmitRequest(v))
        throw new Error('Invalid verdict. Check the suspect and slip.');
      return v;
    })
    .mutation(({ input }) => stamp(input)),
  leaderboard: t.procedure
    .input((v: unknown) => {
      if (!boundedInt(v, 1, 45)) throw new Error('Invalid leaderboard case.');
      return v;
    })
    .query(({ input }) => leaderboard(input)),
  shareComment: t.procedure
    .input((v: unknown) => {
      if (!isShareRequest(v))
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Invalid scorecard request.',
        });
      return v;
    })
    .mutation(({ input }) => share(input)),
});
export type AppRouter = typeof appRouter;
