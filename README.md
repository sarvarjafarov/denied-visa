# DENIED. The daily visa interview nobody passes 🛂

**DENIED** is a daily game for Reddit, built on Devvit Web. Every day a new grumpy officer is on duty at Window 3 of the U.S. Embassy. You get **5 interview questions** and **one official attempt**. Keep your suspicion low and you might get **APPROVED**. Most people get **DENIED**, for a very specific and very stupid reason.

> Play it: [r/DeniedVisaGame](https://www.reddit.com/r/DeniedVisaGame/) · Source: [github.com/sarvarjafarov/denied-visa](https://github.com/sarvarjafarov/denied-visa)

## For moderators

- **Install and forget.** Installing posts today's interview right away. After that, a new interview is posted every day at 00:01 UTC. No setup is needed.
- **Manual post:** the subreddit menu has **"DENIED: post today's interview"** (mods only). It creates at most one post per day.
- **What the app writes:** today's interview post and one stickied "Window 3 mailroom" comment on it. User flair such as `🛂 Denied ×7 · 🔥3` is set only for players who turn it on in the game.
- **Comments:** only when a player taps a button, and always **as that player**. "Post my letter" replies to the stickied mailroom comment (with an optional note from the player), so result letters stay in one thread. "Propose a reason" posts the player's own text as a top-level comment. The app never posts player text under its own account.
- **Data:** the app stores only game data (scores, streaks, stamps, passport photo choices) per Reddit username, in Devvit Redis. It has no external services or tracking.
- **Safe for any community:** the comedy is about bureaucracy, never about nationality, religion or real immigration policy. The game is a parody, not legal advice.

## How to play

1. Open today's interview post, tap **Start the interview** and pick one of 8 visa types.
2. Read the officer's **sticky note**. It says what they love (❤️) and hate (🚫) today, e.g. *"Officer Steve: Hungry. VERY hungry. Boring answers make him hungrier."*
3. Answer 5 questions by picking one of three answers. The officer reacts live (eyebrows, blushing, *"cracks knuckles"*) and the suspicion meter fills up.
4. **STAMP.** Your application gets stamped with a rejection reason based on the answer that sank you, e.g. *"Applicant declared 14 jars of honey as emotional support."*

**The trick:** boring answers are a little suspicious ("too rehearsed"). Answers on the officer's favourite topic calm them down, and answers on their hated topic are a disaster. You get approved only if you are within 1 point of a perfect interview. A random player gets approved about 1–10% of the time. Players who read the note get through.

## Real visa classes, real refusal sections

Every case is a real U.S. nonimmigrant visa class: **B-1/B-2** (visitor), **F-1** (student), **J-1** (exchange visitor / au pair / Work & Travel), **H-1B** (specialty worker), **O-1** (extraordinary ability), **P-1** (athlete / entertainer), **I** (journalist) and **C-1/D** (crew). Each class has 6 questions modelled on what consular officers actually ask ("Why this university?", "What does your company do?", "Do you know the two-year home residency rule?"), with parody answers.

Refusals cite the real sections of the Immigration and Nationality Act:
- **§214(b):** did not establish eligibility / overcome the presumption of immigrant intent. Used for most classes.
- **§221(g):** refused for now: more documents or administrative review needed. Used for H-1B and whenever your worst answer was vague.

**Pick your visa.** Players choose any of the 8 classes before the interview (the day's featured class is preselected). Each class has its own questions and its own refusal letter: the letter ticks the refusal ground that matches the answer that sank you (e.g. "You did not show ties that will make you return home" for a B-1/B-2, "The job was not shown to be a specialty occupation" for an H-1B).

**Single vs dual intent.** Single-intent classes (B-1/B-2, F-1, J-1, P-1, I, C-1/D) carry the §214(b) presumption of immigrant intent, so the letter can refuse you for weak ties to home. Dual-intent classes (H-1B under §214(h), and O-1, which has no foreign-residence requirement) never get the "ties" ground: their letters refuse you on eligibility or documents instead.

The game is a parody, not affiliated with the U.S. government and not legal advice. It links players to travel.state.gov.

## The comedy layer

- **Perfect is not enough.** Answer everything right and the green APPROVED stamp slams down... the officer pauses... and a red DENIED lands on top of it. Depending on the officer's mood that day, 25–75% of perfect interviews are refused anyway, for reasons like *"Staple on the form was at 46 degrees. Regulation is 45."* The letter says "Interview score: PERFECT" and ticks "Officer's discretion". The Today tab shows how many perfect applicants were robbed.

- Every officer has a voice: a greeting at the window, a verdict line spoken while the **giant full-screen stamp** slams down (ink splatter, screen shake, thud), and a rare approval line.
- **Endless appeals:** after a refusal, fill in a Notice of Appeal (pick a quick argument or write your own). It is always refused, with one of 20 escalating reasons ("Reviewed by a committee of three officers. All three were Officer Doug in different hats."). The counter reads "Appeals filed: N · Appeals granted: 0", it is saved per day, and each appeal reason is a collectible stamp. Approved players get "Thank the officer" → "DON'T PUSH IT".
- **Officer's mood of the day:** e.g. "☕ No coffee yet · Discretion HIGH". It sets how often a perfect interview is refused anyway (25%–75%) and is shown on the feed card, the notice and the letter.
- **Curveballs:** one per interview: the officer takes a phone call (8-second timer, "SLOW" written on your form if you miss it), asks an off-form follow-up ("Name three tourists."), or a "system update" makes you answer a question again. They don't change the score.
- **Legendary refusals:** 10% of "denied anyway" letters are legendary: gold seal, special reason, one of 5 rare stamps.
- **Passport photo booth:** before your first official interview, build your photo (skin, hair, eyes, mouth, glasses / sunglasses / moustache / top hat). The officer rejects the first two tries with reasons that react to the photo ("Too many teeth. Please show the regulation number of teeth.", "No hats. Not even that one.") and accepts the third. The photo is saved to your profile and appears on the notice, the refusal letter, your visa and the feed card. Retake it from the notice. Content in `src/shared/photo.ts`.
- **Waiting room:** official interviews start with a queue ticket ("Now serving: 4 · Your number: 4,812"). "Skip the line" moves you further back. Then the counter races to your number: "WINDOW 3! RIGHT NOW! YOU'RE LATE."
- **Declassified officer notes:** under the letter, the officer's private notes on each of your answers are hidden under black bars. Tap to reveal ("Wrote DENIED before they finished the sentence."). Content in `src/shared/notes.ts`.
- **Satisfaction survey:** rate Window 3 from 1 to 5 stars. Every rating gets stamped FEEDBACK DENIED.
- **Live counter on the feed card:** applied today · approved · perfect but denied anyway.
- **Posted letters** are formatted as an official notice block in the comments (visa, mood, decision, remarks, appeals filed).
- Fine print on every letter (*"You may reapply in 10 business years. Weekends do not count."*).

## Daily loop & retention

- **New interview every day:** a cron job posts a new interview at 00:01 UTC. Each day has a different officer (10 officers, each with a personality), 3 questions from that day's visa class (48 visa-specific questions) plus 2 general ones (28 more), and shuffled answers. Everyone gets the same interview that day.
- **Streaks:** play daily to keep your 🔥 streak.
- **Passport collection:** every distinct rejection, appeal and legendary reason (283 of them) is a stamp in your passport. **Practice runs** after your official attempt don't count for stats, but they can unlock stamps.
- **Countdown** to the next officer on the results screen and in the feed.

## Reddit integration

- **Post my letter:** posts your refusal letter, with an optional note, as a reply to the stickied mailroom comment, so that thread fills up with ridiculous denials.
- **Player-written content:** players propose their own rejection reasons as comments. The **top-voted proposal** becomes tomorrow's *"Memo from HQ"*, credited to its author. Reddit's upvotes curate the content.
- **User flair (opt-in):** tick "Show my record as user flair" on the results screen to wear `🛂 Denied ×7 · 🔥3` or `✅ Approved ×1 · 🛂 Denied ×6`. Untick it to remove the flair.
- **Today at Window 3:** shows the approval rate, the biggest trap answer of the day (and what % fell for it), and a list of who got through.
- **Feed card:** the inline post shows today's officer and their mood. After you play, it shows your stamp and reason.
- **Share sheet** for your result.

## Tone

The jokes are about bureaucracy, the officer and absurd answers. They never target applicants' nationality, religion or real immigration policy.

## Tech

- Devvit Web, React 19, Tailwind 4, Vite. Hono server, Redis storage, scheduler.
- All art is hand-drawn SVG (officer faces with mood-driven eyebrows and mouths) plus CSS: stamp slam, screen shake, confetti on approval.
- Sound is synthesized with the Web Audio API: stamp thud, pen scribble, approval fanfare. There is a mute toggle, and animations respect `prefers-reduced-motion`.
- Daily content is deterministic from the day number (`src/shared/content.ts`). The server re-judges every submission, so results can't be forged from the client.

## Project layout

```
src/shared/content.ts   officers, question bank, daily seeding, judging
src/server/core/game.ts redis keys, stats, streaks, flair, daily post, community reason
src/shared/notes.ts     declassified notes, survey and waiting-room copy
src/shared/photo.ts     passport photo options and rejections
src/server/routes/      /api (init, submit, practice, appeal, photo, comment, propose), menu, scheduler, triggers
src/client/game.tsx     expanded game: notice → photo booth → waiting room → interview → stamp → results
src/client/splash.tsx   inline feed card
```

## Running it

```
npm install
npm run login        # link the Devvit CLI to your Reddit account
npm run dev          # playtest in your test subreddit
npm run deploy       # type-check, lint, upload
```

Moderators can create today's post from the subreddit menu: **"DENIED: post today's interview"**. It's created automatically on install and every day at 00:01 UTC.
