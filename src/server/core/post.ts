import { createDailyPost, promoteCommunityReason, today } from './game';

/** Creates today's interview post (idempotent) and promotes yesterday's best proposal. */
export const createPost = async () => {
  const day = today();
  await promoteCommunityReason(day);
  const { id } = await createDailyPost(day);
  return { id };
};
