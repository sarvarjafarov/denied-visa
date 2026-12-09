import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import {
  appealReason,
  APPEAL_REASONS,
  caseForDay,
  dateLabelFor,
  discretionLabel,
  judge,
  practiceSalt,
  temperFor,
  TWIST_LINES,
} from '../../shared/content';
import { decodeLook } from '../../shared/photo';
import type {
  AppealRequest,
  AppealResponse,
  CommentRequest,
  FlairRequest,
  PhotoRequest,
  InitResponse,
  OkResponse,
  PracticeRequest,
  ProposeRequest,
  SubmitRequest,
  SubmitResponse,
} from '../../shared/api';
import {
  addStamp,
  dayForCurrentPost,
  ensureMailroom,
  setFlairOptIn,
  fileAppeal,
  getAppeals,
  savePhoto,
  getCommunity,
  getProfile,
  getResult,
  getStats,
  PROPOSAL_MARKER,
  submitOfficial,
  today,
} from '../core/game';

export const api = new Hono();

const currentUser = async (): Promise<string | null> => {
  try {
    return (await reddit.getCurrentUsername()) ?? null;
  } catch {
    return null;
  }
};

const validDay = (day: unknown): day is number =>
  typeof day === 'number' &&
  Number.isInteger(day) &&
  day >= 1 &&
  day <= today();

api.get('/init', async (c) => {
  const day = dayForCurrentPost();
  const user = await currentUser();
  const [result, profile, community, appeals] = await Promise.all([
    getResult(user, day),
    getProfile(user),
    getCommunity(day),
    getAppeals(user, day),
  ]);
  // Stats (and the "biggest trap") are for the visa class this player chose.
  const stats = await getStats(day, result?.visa);
  return c.json<InitResponse>({
    type: 'init',
    day,
    today: today(),
    username: user,
    result,
    stats,
    profile,
    community,
    appeals,
  });
});

/** Saves the passport photo from the photo booth. */
api.post('/photo', async (c) => {
  const body = await c.req.json<PhotoRequest>();
  if (!decodeLook(body.photo)) return c.json({ error: 'bad photo' }, 400);
  const user = await currentUser();
  if (user) await savePhoto(user, body.photo);
  return c.json<OkResponse>({ ok: true, message: 'Photo on file.' });
});

/** Appeals are always refused, with a worse reason each time. */
api.post('/appeal', async (c) => {
  const body = await c.req.json<AppealRequest>();
  if (!validDay(body.day)) return c.json({ error: 'bad request' }, 400);
  const user = await currentUser();
  const n = await fileAppeal(user, body.day);
  const officer = caseForDay(body.day, body.visa).officer;
  const newStamp = await addStamp(user, `appeal:${n % APPEAL_REASONS.length}`);
  const profile = await getProfile(user);
  return c.json<AppealResponse>({
    n,
    reason: appealReason(n, officer),
    newStamp,
    profile,
  });
});

api.post('/submit', async (c) => {
  const body = await c.req.json<SubmitRequest>();
  if (!validDay(body.day) || !Array.isArray(body.keys)) {
    return c.json({ error: 'bad request' }, 400);
  }
  const user = await currentUser();
  const out = await submitOfficial(user, body.day, body.keys, body.visa);
  if ('error' in out) return c.json({ error: out.error }, 400);
  const [stats, profile] = await Promise.all([
    getStats(body.day, out.result.visa),
    getProfile(user),
  ]);
  return c.json<SubmitResponse>({
    type: 'submit',
    result: out.result,
    stats,
    profile,
    newStamp: out.newStamp,
  });
});

/** Practice runs don't count for stats or streaks, but can unlock stamps. */
api.post('/practice', async (c) => {
  const body = await c.req.json<PracticeRequest>();
  if (!validDay(body.day) || !Array.isArray(body.keys)) {
    return c.json({ error: 'bad request' }, 400);
  }
  const user = await currentUser();
  const verdict = judge(
    caseForDay(body.day, body.visa),
    body.keys,
    practiceSalt(user, body.keys)
  );
  if (!verdict) return c.json({ error: 'bad answers' }, 400);
  const newStamp = await addStamp(
    user,
    verdict.approved ? `approved:${body.day}` : verdict.culpritKey
  );
  const profile = await getProfile(user);
  return c.json({ newStamp, profile });
});

api.post('/comment', async (c) => {
  const body = await c.req.json<CommentRequest>();
  const user = await currentUser();
  const postId = context.postId;
  if (!user || !postId || !validDay(body.day)) {
    return c.json<OkResponse>({
      ok: false,
      message: 'Log in to post your letter.',
    });
  }
  const result = await getResult(user, body.day);
  if (!result)
    return c.json<OkResponse>({
      ok: false,
      message: 'Finish your interview first.',
    });
  const [profile, appeals] = await Promise.all([
    getProfile(user),
    getAppeals(user, body.day),
  ]);
  const cs = caseForDay(result.day, result.visa);
  const { visa, officer } = cs;
  const temper = temperFor(result.day);
  const section = result.section ?? visa.section;
  const decision = result.approved
    ? '✅ **APPROVED** · visa issued'
    : result.twist
      ? `🛂 **DENIED ANYWAY** · INA §${section} · officer's discretion`
      : `🛂 **DENIED** · INA §${section}`;
  const said = result.approved
    ? officer.approve
    : result.twist
      ? TWIST_LINES[result.sus % TWIST_LINES.length]!
      : officer.deny;
  const lines = [
    result.approved
      ? '**U.S. VISA · ISSUED**'
      : result.legendary
        ? '🏆 **LEGENDARY REFUSAL** · NOTICE OF VISA REFUSAL'
        : '**NOTICE OF VISA REFUSAL**',
    `Interview #${result.day} · ${dateLabelFor(result.day)} · Window 3 · ${officer.name}`,
    `Visa: **${visa.code}** ${visa.name}`,
    `Officer's mood: ${temper.emoji} ${temper.label} · Discretion: ${discretionLabel(temper)}`,
    result.twist
      ? 'Interview score: **PERFECT** ✅'
      : `Suspicion score: ${result.sus}`,
    `Decision: ${decision}`,
    `Remarks: *“${result.reason}”*`,
    ...(!result.approved && appeals > 0
      ? [`Appeals filed: **${appeals}** · Appeals granted: **0**`]
      : []),
  ];
  const text =
    lines.map((l) => `> ${l}`).join('\n>\n') +
    `\n\n${officer.name}: “${said}”\n\n` +
    `🔥 Streak ${profile.streak} · 📮 Stamps ${profile.stamps.length}`;
  const note =
    typeof body.note === 'string'
      ? body.note.trim().replace(/\s+/g, ' ').slice(0, 140)
      : '';
  const full = note ? `${note}\n\n${text}` : text;
  try {
    const parent = await ensureMailroom(postId);
    await reddit.submitComment({ id: parent, text: full, runAs: 'USER' });
  } catch (e) {
    console.error('letter comment failed', e);
    return c.json<OkResponse>({
      ok: false,
      message: "Couldn't post your letter. Try again in a moment.",
    });
  }
  return c.json<OkResponse>({
    ok: true,
    message: 'Letter filed in the mailroom thread!',
  });
});

api.post('/flair', async (c) => {
  const body = await c.req.json<FlairRequest>();
  const user = await currentUser();
  if (!user)
    return c.json<OkResponse>({ ok: false, message: 'Log in first.' });
  await setFlairOptIn(user, body.on === true);
  return c.json<OkResponse>({
    ok: true,
    message: body.on ? 'Flair on. Wear your denials with pride.' : 'Flair removed.',
  });
});

api.post('/propose', async (c) => {
  const body = await c.req.json<ProposeRequest>();
  const user = await currentUser();
  const postId = context.postId;
  const text =
    typeof body.text === 'string' ? body.text.trim().replace(/\s+/g, ' ') : '';
  if (!user || !postId)
    return c.json<OkResponse>({
      ok: false,
      message: 'Log in to propose a reason.',
    });
  if (text.length < 8 || text.length > 120) {
    return c.json<OkResponse>({
      ok: false,
      message: 'Keep it between 8 and 120 characters.',
    });
  }
  const comment = `${PROPOSAL_MARKER} "${text}"\n\n*Upvote the funniest one. The winner gets stamped into tomorrow's interview.*`;
  try {
    await reddit.submitComment({ id: postId, text: comment, runAs: 'USER' });
  } catch (e) {
    console.error('propose failed', e);
    return c.json<OkResponse>({
      ok: false,
      message: "Couldn't post your proposal. Try again in a moment.",
    });
  }
  return c.json<OkResponse>({
    ok: true,
    message: 'Proposal filed! Upvotes decide tomorrow.',
  });
});
