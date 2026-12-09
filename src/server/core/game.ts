import { redis, reddit, context } from '@devvit/web/server';
import {
  caseForDay,
  dateLabelFor,
  featuredVisaFor,
  visaByCode,
  dayNumberFor,
  judge,
  QUESTIONS_PER_DAY,
} from '../../shared/content';
import type {
  CommunityReason,
  DayStats,
  PlayerProfile,
  PlayerResult,
} from '../../shared/api';

export const PROPOSAL_MARKER = '📝 Proposed rejection reason:';

export const today = (): number => dayNumberFor(Date.now());

const k = {
  plays: (d: number) => `d:${d}:plays`,
  approved: (d: number) => `d:${d}:approved`,
  perfect: (d: number) => `d:${d}:perfect`,
  robbed: (d: number) => `d:${d}:robbed`,
  picks: (d: number, visa: string, i: number) => `d:${d}:picks:${visa}:${i}`,
  approvers: (d: number) => `d:${d}:approvers`,
  post: (d: number) => `d:${d}:post`,
  community: (d: number) => `d:${d}:community`,
  result: (u: string, d: number) => `u:${u}:r:${d}`,
  profile: (u: string) => `u:${u}:profile`,
  stamps: (u: string) => `u:${u}:stamps`,
  appeals: (u: string, d: number) => `u:${u}:appeals:${d}`,
  mailroom: (postId: string) => `p:${postId}:mailroom`,
};

export const getAppeals = async (
  user: string | null,
  day: number
): Promise<number> =>
  user ? Number((await redis.get(k.appeals(user, day))) ?? 0) : 0;

export const savePhoto = async (user: string, photo: string) =>
  redis.hSet(k.profile(user), { photo });

/** Files one more appeal; returns its 0-based number. */
export const fileAppeal = async (user: string | null, day: number) =>
  user ? (await redis.incrBy(k.appeals(user, day), 1)) - 1 : 0;

export const dayForCurrentPost = (): number => {
  const raw = context.postData?.day;
  if (typeof raw === 'number' && raw >= 1) return Math.min(raw, today());
  return today();
};

/** Answer picks are tracked per visa class (each class has its own questions). */
export const getStats = async (
  day: number,
  visaCode?: string | null
): Promise<DayStats> => {
  const visa = (visaByCode(visaCode) ?? featuredVisaFor(day)).code;
  const [plays, approved, perfect, robbed, approvers, ...picks] =
    await Promise.all([
      redis.get(k.plays(day)),
      redis.get(k.approved(day)),
      redis.get(k.perfect(day)),
      redis.get(k.robbed(day)),
      redis.zRange(k.approvers(day), 0, 4),
      ...Array.from({ length: QUESTIONS_PER_DAY }, (_, i) =>
        redis.hGetAll(k.picks(day, visa, i))
      ),
    ]);
  return {
    plays: Number(plays ?? 0),
    approved: Number(approved ?? 0),
    perfect: Number(perfect ?? 0),
    robbed: Number(robbed ?? 0),
    approvers: approvers.map((m) => m.member),
    picks: picks.map((p) => {
      const out: Record<string, number> = {};
      for (const [key, v] of Object.entries(p ?? {})) out[key] = Number(v);
      return out;
    }),
  };
};

export const getProfile = async (
  user: string | null
): Promise<PlayerProfile> => {
  if (!user)
    return {
      streak: 0,
      bestStreak: 0,
      denied: 0,
      approvedCount: 0,
      stamps: [],
      photo: null,
      flair: false,
    };
  const [p, stamps] = await Promise.all([
    redis.hGetAll(k.profile(user)),
    redis.hKeys(k.stamps(user)),
  ]);
  const lastDay = Number(p?.lastDay ?? 0);
  // A streak survives only if you played yesterday or today.
  const streak = lastDay >= today() - 1 ? Number(p?.streak ?? 0) : 0;
  return {
    streak,
    bestStreak: Number(p?.bestStreak ?? 0),
    denied: Number(p?.denied ?? 0),
    approvedCount: Number(p?.approvedCount ?? 0),
    stamps,
    photo: p?.photo ?? null,
    flair: p?.flair === '1',
  };
};

export const getResult = async (
  user: string | null,
  day: number
): Promise<PlayerResult | null> => {
  if (!user) return null;
  const raw = await redis.get(k.result(user, day));
  return raw ? (JSON.parse(raw) as PlayerResult) : null;
};

export const getCommunity = async (
  day: number
): Promise<CommunityReason | null> => {
  const raw = await redis.get(k.community(day));
  return raw ? (JSON.parse(raw) as CommunityReason) : null;
};

/** Adds a stamp, returns true if it was new. */
export const addStamp = async (
  user: string | null,
  key: string | null
): Promise<boolean> => {
  if (!user || !key) return false;
  const added = await redis.hSetNX(k.stamps(user), key, String(Date.now()));
  return added === 1;
};

export const submitOfficial = async (
  user: string | null,
  day: number,
  keys: string[],
  visaCode?: string | null
): Promise<{ result: PlayerResult; newStamp: boolean } | { error: string }> => {
  const c = caseForDay(day, visaCode);
  const verdict = judge(c, keys, user ?? 'anon');
  if (!verdict) return { error: 'Invalid answers' };

  const result: PlayerResult = {
    day,
    approved: verdict.approved,
    section: verdict.section,
    sus: verdict.sus,
    reason: verdict.reason,
    culpritKey: verdict.culpritKey,
    keys,
    visa: c.visa.code,
    twist: verdict.twist,
    legendary: verdict.legendary,
  };
  const stampKey = verdict.approved ? `approved:${day}` : verdict.culpritKey;

  if (!user) return { result, newStamp: false };

  // One official attempt per user per day.
  const existing = await getResult(user, day);
  if (existing) return { result: existing, newStamp: false };
  await redis.set(k.result(user, day), JSON.stringify(result));

  await Promise.all([
    redis.incrBy(k.plays(day), 1),
    verdict.approved ? redis.incrBy(k.approved(day), 1) : Promise.resolve(0),
    verdict.approved || verdict.twist
      ? redis.incrBy(k.perfect(day), 1)
      : Promise.resolve(0),
    verdict.twist ? redis.incrBy(k.robbed(day), 1) : Promise.resolve(0),
    verdict.approved
      ? redis.zAdd(k.approvers(day), { member: user, score: Date.now() })
      : Promise.resolve(0),
    ...keys.map((key, i) =>
      redis.hIncrBy(k.picks(day, c.visa.code, i), key, 1)
    ),
  ]);

  // Streaks only count when you play the current day.
  const p = await redis.hGetAll(k.profile(user));
  const lastDay = Number(p?.lastDay ?? 0);
  let streak = Number(p?.streak ?? 0);
  if (day === today()) {
    streak = lastDay === day - 1 ? streak + 1 : lastDay === day ? streak : 1;
  }
  const bestStreak = Math.max(streak, Number(p?.bestStreak ?? 0));
  const denied = Number(p?.denied ?? 0) + (verdict.approved ? 0 : 1);
  const approvedCount =
    Number(p?.approvedCount ?? 0) + (verdict.approved ? 1 : 0);
  await redis.hSet(k.profile(user), {
    streak: String(streak),
    bestStreak: String(bestStreak),
    denied: String(denied),
    approvedCount: String(approvedCount),
    lastDay: String(day === today() ? day : Math.max(lastDay, 0)),
  });

  const newStamp = await addStamp(user, stampKey);
  if (p?.flair === '1') await setFlair(user, approvedCount, denied, streak);
  return { result, newStamp };
};

/** Flair is opt-in: the player turns it on from the results screen. */
export const setFlairOptIn = async (user: string, on: boolean) => {
  await redis.hSet(k.profile(user), { flair: on ? '1' : '0' });
  const sub = context.subredditName;
  if (!sub) return;
  if (on) {
    const p = await getProfile(user);
    await setFlair(user, p.approvedCount, p.denied, p.streak);
  } else {
    try {
      await reddit.removeUserFlair(sub, user);
    } catch (e) {
      console.error('flair remove failed', e);
    }
  }
};

/**
 * One stickied app comment per post. Players' letters are posted as replies
 * to it, so templated results stay in one thread instead of flooding the post.
 */
export const MAILROOM_TEXT =
  '📬 **Window 3 mailroom.** Refusal letters go in the replies to this comment. ' +
  'Tap "Post my letter" in the game to file yours.\n\n' +
  '📝 Want to write tomorrow\'s refusal reason? Use "Propose a reason" in the game. ' +
  'The top-voted proposal is stamped into tomorrow\'s interview.';

export const ensureMailroom = async (
  postId: `t3_${string}`
): Promise<`t1_${string}`> => {
  const key = k.mailroom(postId);
  for (let i = 0; i < 6; i++) {
    const existing = await redis.get(key);
    if (existing?.startsWith('t1_')) return existing as `t1_${string}`;
    // Only one request creates the mailroom; the others wait for its id.
    const won = await redis.set(key, 'pending', {
      nx: true,
      expiration: new Date(Date.now() + 15_000),
    });
    if (won) break;
    await new Promise((r) => setTimeout(r, 700));
  }
  const comment = await reddit.submitComment({
    id: postId,
    text: MAILROOM_TEXT,
    runAs: 'APP',
  });
  try {
    await comment.distinguish(true);
  } catch (e) {
    console.error('mailroom sticky failed', e);
  }
  await redis.set(key, comment.id);
  return comment.id;
};

const setFlair = async (
  user: string,
  approved: number,
  denied: number,
  streak: number
) => {
  const sub = context.subredditName;
  if (!sub) return;
  const text =
    approved > 0
      ? `✅ Approved ×${approved} · 🛂 Denied ×${denied}`
      : `🛂 Denied ×${denied}${streak > 1 ? ` · 🔥${streak}` : ''}`;
  try {
    await reddit.setUserFlair({
      subredditName: sub,
      username: user,
      text,
      backgroundColor: approved > 0 ? '#1f7a3a' : '#b3261e',
      textColor: 'light',
    });
  } catch (e) {
    console.error('flair failed', e);
  }
};

export const createDailyPost = async (day: number) => {
  const existing = await redis.get(k.post(day));
  if (existing) return { id: existing, created: false };
  const c = caseForDay(day);
  const post = await reddit.submitCustomPost({
    title: `🛂 Interview #${day}: ${c.visa.code} ${c.visa.name} · ${c.officer.name} is on duty · ${dateLabelFor(day)}`,
    postData: { day },
    textFallback: {
      text: `Daily visa interview #${day}. Open on new Reddit or the app to play.`,
    },
  });
  await redis.set(k.post(day), post.id);
  try {
    await ensureMailroom(post.id);
  } catch (e) {
    console.error('mailroom create failed', e);
  }
  return { id: post.id, created: true };
};

/** Picks the top-voted proposal from yesterday's post, credited on today's. */
export const promoteCommunityReason = async (day: number) => {
  const prevPost = await redis.get(k.post(day - 1));
  if (!prevPost || !prevPost.startsWith('t3_')) return null;
  try {
    const comments = await reddit
      .getComments({
        postId: prevPost as `t3_${string}`,
        sort: 'top',
        limit: 100,
        depth: 1,
      })
      .all();
    const proposals = comments
      .filter((c) => c.body.startsWith(PROPOSAL_MARKER))
      .sort((a, b) => b.score - a.score);
    const top = proposals[0];
    if (!top) return null;
    const firstLine =
      top.body.slice(PROPOSAL_MARKER.length).split('\n')[0] ?? '';
    const credited = /proposed by u\/([A-Za-z0-9_-]+)/.exec(top.body)?.[1];
    const entry: CommunityReason = {
      text: firstLine.trim().replace(/^["“]|["”]$/g, ''),
      author: credited ?? top.authorName,
      fromDay: day - 1,
    };
    await redis.set(k.community(day), JSON.stringify(entry));
    return entry;
  } catch (e) {
    console.error('promote failed', e);
    return null;
  }
};
