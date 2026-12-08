# Devpost submission text (copy-paste)

**Project name:** DENIED. The daily visa interview nobody passes

**Tagline:** Pick a real U.S. visa, survive 5 questions from a grumpy officer, and get DENIED. Even a perfect interview might not save you.

## Inspiration
Visa interview stories are a running joke across Reddit: the strange questions, the officer's mood, the one tiny answer that sinks you, and the refusal with no real explanation. We turned that shared pain into a 2-minute daily game that is funny, and that only works on Reddit.

## What it does
Every day a different officer is on duty at Window 3. There are 10 officers, each with a personality and a sticky note like "Officer Steve: Hungry. VERY hungry." You pick one of **8 real visa types**:
- B-1/B-2 (visitor)
- F-1 (student)
- J-1 (exchange visitor)
- H-1B (specialty worker)
- O-1 (extraordinary ability)
- P-1 (athlete or entertainer)
- I (journalist)
- C-1/D (crew)

Each visa type has its own questions, modelled on real consular interviews, with parody answers.

The interview runs like this:
1. **Passport photo booth.** Before your first interview, you build your photo. The officer rejects it twice: "Too many teeth. Please show the regulation number of teeth." "No hats. Not even that one." Your photo then follows you onto your letter, your visa and the feed card.
2. **Waiting room.** "Now serving: 4 · Your number: 4,812." Pressing "Skip the line" moves you further back. Then the counter races to your number: "WINDOW 3! RIGHT NOW! YOU'RE LATE."
3. **5 questions.** Every answer has a hidden suspicion score that the officer's likes and hates change. The officer reacts live, and a suspicion meter fills up.
4. **One curveball per interview.** The officer might take a phone call with an 8-second timer, ask an off-form follow-up ("Name three tourists."), or hit you with a "system update" that loses your answer.
5. **The stamp.** A full-screen stamp slams down with screen shake.

## Real visas, real refusal letters
The decision letter is a parody of a real refusal notice:
- It cites real sections of the Immigration and Nationality Act: §214(b) and §221(g) ("estimated: 3–5 business centuries").
- It ticks the refusal reason that matches the answer that sank you.
- It handles **single vs dual intent** correctly. B-1/B-2, F-1 and other single-intent visas can be refused for weak ties to home. H-1B and O-1 are refused on eligibility or documents instead.

## The twist: perfect is not enough
Answer everything right and a green APPROVED stamp slams down. The officer pauses ("…wait.") and a red DENIED lands on top of it.
- The letter says "Interview score: PERFECT" and ticks only "Officer's discretion".
- The refusal reason is absurd: *"Staple on the form was at 46 degrees. Regulation is 45."*
- How often this happens depends on the **officer's mood of the day**, shown on the feed card. "☕ No coffee yet · Discretion HIGH" means 70%. "🎂 It's their birthday · Discretion LOW" means 30%.
- 1 in 10 of these refusals is a **Legendary Refusal** with a gold seal.

## After the stamp
- **Declassified officer notes:** the officer's private thoughts on each of your actual answers are hidden under black bars. Tap a bar to reveal what they really thought: "Wrote DENIED before they finished the sentence."
- **Endless appeals:** fill in a Notice of Appeal. It is always refused, with 20 reasons that get worse each time: "Reviewed by a committee of three officers. All three were Officer Doug in different hats." The counter reads *Appeals filed: 9 · Appeals granted: 0*.
- **Satisfaction survey:** rate Window 3 from 1 to 5 stars. Every rating is stamped FEEDBACK DENIED.

## Reddit-y features
- **Post my letter:** your refusal is posted to the comments as an official notice block (visa, the officer's mood, decision, remarks, appeals filed). The thread becomes a wall of absurd refusals.
- **Player-written refusals:** players propose refusal reasons as comments. The top-voted one appears on tomorrow's interview, credited to its author.
- **Flair:** `🛂 Denied ×7 · 🔥3` or `✅ Approved ×1`.
- **Live feed card:** today's officer, their mood, and a live counter: *214 applied · 9 approved · 61 perfect, denied anyway*. After you play, it shows your stamp and your photo.
- **Today's report:** the approval rate, the biggest trap answer and what % fell for it, who got through, and how many perfect applicants were refused anyway.

## Daily content and retention
- A scheduled job posts a new interview every day at 00:01 UTC. Officer, mood, questions and answer order are seeded per day, so everyone faces the same officer.
- 🔥 Streaks.
- A passport with **283 collectible stamps**: refusal reasons, appeal refusals and 5 legendary refusals. Practice runs after your official attempt can unlock stamps.

## How we built it
- **Stack:** Devvit Web, React 19, Tailwind 4 and Vite, with a Hono server, Redis and the scheduler.
- **Art:** all of it is SVG and CSS. That covers the officer faces with mood-driven eyebrows, the custom applicant faces, a parody visa foil with machine-readable lines, and the rubber stamps with ink splatter.
- **Sound:** synthesized with Web Audio. There is a mute toggle, and animations respect reduced-motion settings.
- **Server checks:** the server re-judges every answer, so results can't be faked from the client. The "perfect but denied" outcome is fixed per player per day, so reloading doesn't change it.

## Challenges
Balancing difficulty. In the first simulation, "always pick the boring answer" won almost every day. We made boring answers slightly suspicious and guaranteed 3 questions a day that touch the officer's favourite topic. Now random play is approved 1–10% of the time, and reading the sticky note is the skill. The "perfect but denied" twist comes on top of that and never makes a normal interview harder.

## Tone
The jokes are always about bureaucracy, the officer and the absurd answers, never about anyone's nationality, religion or appearance, or about real politics.

## What's next
Seasonal officers, a weekly "hall of approvals", and turning the best community-written refusals into official stamps.

**Built with:** devvit, react, typescript, tailwind, hono, redis, vite
