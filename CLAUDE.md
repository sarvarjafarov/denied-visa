# CLAUDE.md: DENIED (Reddit daily game)

You are working on **DENIED**, a daily visa-interview parody game for Reddit, built on **Devvit Web**. It is being submitted to **Reddit's Game of the Day Hackathon** on Devpost. Read `AGENTS.md` too, for Devvit rules.

## HARD DEADLINE
Submissions close **Dec 8, 2026, 6:00 pm PST** (Dec 9, 06:00 in Baku / UTC+4). Prefer small, safe fixes over big rewrites. A working, polished game beats more features.

## Never do these
- **Don't run `npm run launch` or `devvit publish` again unless the user asks.** v0.0.4 was submitted for public review on Dec 8, 2026 at the user's request (the official rules neither require nor forbid publishing). Withdraw a pending request with `npx devvit publish --withdraw`.
- Never use Devvit Blocks / `@devvit/public-api`. This is Devvit Web only (`@devvit/web/client`, `@devvit/web/server`).
- Never use `window.alert`, `window.location` or inline `<script>` in HTML (see AGENTS.md).
- Don't add jokes about nationality, ethnicity, religion, or real immigration policy/politics. The joke is always the bureaucracy, the officer, or the absurd answer. Don't name real people. Avoid brand names.
- Don't change `EPOCH_UTC` in `src/shared/content.ts` (Day 1 = Dec 8, 2026). Changing it changes every day's puzzle.

## Commands
- `npm install`: install deps (Node **24+** required)
- `npm run login`: link the Devvit CLI to the user's Reddit account (the user must click Allow in the browser)
- `npm run dev`: `devvit playtest` (live in a test subreddit; hot reload). Use `npx devvit playtest r/<subreddit>` to target a sub.
- `npm run deploy`: type-check + lint + `devvit upload` (private upload; this is what we want)
- `npm run test:types`, `npm run lint`, `npm run build`
- `npm run simulate`: prints daily difficulty for the next 16 days (approval odds for random play, whether "always boring" wins). Run it after ANY content change.

## Architecture
```
devvit.json                 permissions (redis, reddit scope user), entrypoints, menu, scheduler cron, trigger
src/shared/content.ts       officers (10), general questions (28), daily seeding, judging, appeals, fine print
src/shared/visas.ts         8 real visa classes (B-1/B-2, F-1, J-1, H-1B, O-1, P-1, I, C-1/D), 6 questions each
src/shared/api.ts           API types shared by client and server
src/server/core/game.ts     redis keys, stats, streaks, flair, daily post creation, community reason promotion
src/server/routes/api.ts    /api/init, /api/submit, /api/practice, /api/comment, /api/propose
src/server/routes/*.ts      menu (create post), scheduler (daily-post at 00:01 UTC), triggers (on install)
src/client/splash.tsx       inline feed card (keep it light)
src/client/game.tsx         expanded game: intro → interview → full-screen stamp → results/appeals
src/client/ui/Officer.tsx   SVG officer face with moods
src/client/lib/sound.ts     Web Audio stamp/scribble/fanfare
src/client/index.css        theme (paper, ink, stamp red), animations
```

## Game rules (don't break these)
- Each day: 1 officer (likes one tag, hates one tag) and a featured visa class. The player can pick any of the 8 classes; 5 questions (3 from the chosen class + 2 general). Everyone who picks the same class on a day gets the same questions. `caseForDay(day, visaCode)`; the chosen class is stored on the result (`result.visa`) and answer stats are kept per class.
- Effective suspicion = base `sus` + 3 if the tag is hated − 3 if the tag is liked (min 0). Approved if total ≤ best possible + 1.
- Boring answers have base sus 1 ("too rehearsed"), so reading the sticky note matters.
- Denial section: `214(b)` for most classes; `221(g)` for H-1B and whenever the worst answer is tagged `vague`.
- Each visa has `intent` (single: 214(b) presumption of immigrant intent; dual: H-1B by statute, O-1 no foreign-residence requirement) and `grounds` (refusal checkboxes). The ticked box is the ground whose `tags` include the culprit answer's tag (`groundIndexFor`).
- **The twist:** a perfect interview (approved by score) is still refused `temperFor(day).chance` (25–75%, the officer's daily mood in `TEMPERS`) of the time with an absurd `TWIST_REASONS` line ("officer's discretion"). It is decided by a hash of the salt (username for official plays, `practiceSalt` for practice), so it is fixed per player per day. Twist reasons are collectible stamps `twist:<i>`. `judge()` without a salt (simulator) never twists. Day stats count `perfect` and `robbed`. `LEGENDARY_CHANCE` (10%) of twists use `LEGENDARY_REASONS` (stamps `legend:<i>`, `result.legendary`).
- **Appeals:** `/api/appeal` increments `u:<user>:appeals:<day>` and returns `appealReason(n, officer)` from `APPEAL_REASONS` (stamps `appeal:<i>`); appeals never succeed. `InitResponse.appeals` restores the count.
- **Photo booth:** `ui/PhotoBooth.tsx` + `ui/Applicant.tsx`; looks encoded as `s.h.c.e.m.x` (`encodeLook`/`decodeLook` in `src/shared/photo.ts`), saved by `/api/photo` into the profile hash field `photo`. Shown on first official run only (phase `photo`).
- **Waiting room, declassified notes, survey** (client only): `WaitingRoom` and `Survey` in game.tsx, `ui/Declassified.tsx`; all copy in `src/shared/notes.ts`.
- **Curveballs** (client only, cosmetic, never change the score): `curveFor(c, round)` in game.tsx picks phone call / follow-up / system update at question 2–4.
- The server re-judges every official submission. One official attempt per user per day; practice runs only unlock stamps.
- Target balance from `npm run simulate`: random approval roughly 1–10% per day. "Always pick the lowest base sus" should fail most days (it is fine on days when the officer likes boring or family/money answers that happen to be low-sus).

## Writing new content
Each answer is `a(text, sus 0-3, tag, reason)`. The reason is the rejection letter line, written in deadpan officer voice: "Applicant …". Keep every question to exactly 3 answers: one plain answer (sus 1, usually `boring`) and two funny ones with different tags. Keep text short enough for a phone (answers under ~70 chars, reasons under ~90).

## Reddit features to verify live
- "Post my letter" → comment as the user (`runAs: 'USER'`), falls back to an app comment.
- "Write tomorrow's rejection reason" → proposal comment; the next daily post promotes the top-voted one.
- User flair set after each official play (the app needs to be a mod of the subreddit, which it is when installed).
- Daily post at 00:01 UTC via scheduler, created on install via trigger, and via the subreddit menu "DENIED: post today's interview".
