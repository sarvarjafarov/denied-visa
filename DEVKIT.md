# DENIED: Game Dev Kit 🛂

Everything you need to take this project from zip file to submitted hackathon entry, using **VS Code + Claude Code** on your Mac.

**Deadline:** Dec 8, 2026, **6:00 pm PST**, which is **Dec 9, 06:00 Baku time**. Aim to submit by **03:00 Baku** to leave a buffer.

---

## What's in the box

| File | What it is |
|---|---|
| `CLAUDE.md` | Project brief Claude Code reads automatically: rules, architecture, never-do list |
| `AGENTS.md` | Devvit platform rules (from Reddit's template) |
| `DEVKIT.md` | This guide + all prompts |
| `README.md` | Game description, also required by the hackathon |
| `SUBMISSION.md` | Devpost text, ready to paste |
| `scripts/simulate.ts` | Difficulty checker (`npm run simulate`) |
| `src/` | The game |

---

## Part 1: One-time setup (≈20 min)

1. **Node.js 24+** → download the macOS installer from nodejs.org. Check in Terminal: `node -v`
2. **VS Code** → code.visualstudio.com
3. **Claude Code extension** → in VS Code: Extensions panel → search "Claude Code" (publisher: Anthropic) → Install → sign in with your Claude account.
4. **Reddit**: you're already logged in at developers.reddit.com ✅
5. **Test subreddit**: on reddit.com → Create a community, e.g. `r/DeniedVisaGame`
   - Type: **Public** (required so judges can play)
   - Must stay **under 200 members** through judging
6. **Unzip** `denied-visa.zip` → you get a `denied` folder. In VS Code: File → Open Folder → `denied`.
7. Open the Claude Code panel (the Claude icon in the sidebar) and use the prompts below, **in order**.

> Claude Code will ask permission before running commands. Read each one and approve. When `npm run login` opens a browser, **you** click **Allow** on Reddit.

---

## Part 2: The prompts (copy-paste into Claude Code)

### Prompt 1: Install, log in, run it live
```
Read CLAUDE.md and AGENTS.md first.

Goal: get DENIED running live on Reddit in my test subreddit r/DeniedVisaGame (change this if mine is different).

1. Check `node -v` is 24+. If not, stop and tell me.
2. Run `npm install`.
3. Check the app name "denied-visa" in devvit.json and package.json. If upload/playtest later says the name is taken, rename it in BOTH files to something unique like "denied-visa-<random 4 letters>" and tell me the new name.
4. Run `npm run login` and wait for me to approve in the browser.
5. Run `npx devvit playtest r/DeniedVisaGame`. If it errors, read the error, fix the code or config, and retry until it runs. Don't change game rules or content to fix build errors.
6. Tell me the URL of the playtest post and what I should click to test it.

Never run `npm run launch` or `devvit publish`.
```

### Prompt 2: Live QA checklist
Play the game yourself on desktop AND phone (Reddit app) while playtest runs, then paste:
```
I played the game on Reddit. Here is what I saw: <describe problems, paste errors/screenshots>.

Also check the playtest server logs, then verify each of these and fix whatever is broken:
- Feed card (splash) loads and shows officer, visa class, and the "Step to the window" button
- Tapping it opens the full game; 5 questions work; full-screen stamp animation plays; sound works (and mute works)
- Results screen: letter shows visa class and INA section, Appeal button escalates stamps
- "Post my letter" creates a comment (as me, or app fallback)
- "File proposal" creates a proposal comment
- My user flair updates after the official play
- Reopening the post shows my result instead of a new interview (one official attempt per day)
- Practice again works and doesn't change stats
- Passport modal opens and shows collected stamps
- Layout is fine on a 375px-wide phone: nothing cut off, buttons tappable

Make the smallest fixes possible. After fixing, run `npm run test:types && npm run lint` and tell me what changed.
```

### Prompt 3: Polish pass (only if time allows, max 1–2 hours)
```
Polish pass for judges. Criteria are: Delightful UX, Polish, Reddit-y, Daily Content. Keep changes small and safe.

1. Run `npm run simulate` and confirm random approval stays ~1–10% per day.
2. Proofread every string in src/shared/content.ts and src/shared/visas.ts for typos and anything that could read as mocking nationality, religion or politics. Rewrite those lines to keep the joke on the bureaucracy.
3. Make sure the first screen explains the game in under 5 seconds.
4. Check the inline feed card loads fast (no heavy imports in splash.tsx).
5. Check accessibility: text contrast, button sizes ≥ 44px, reduced motion respected.

Show me a short list of changes before you apply anything bigger than a text fix.
```

### Prompt 4: Upload + prepare the subreddit for judges
```
Prepare the submission build:
1. Run `npm run deploy` (type-check, lint, private upload). Do NOT publish.
2. Make sure the app is installed on r/DeniedVisaGame and there is a post running today's interview. If not, tell me how to create it from the subreddit menu "DENIED: post today's interview".
3. Give me: (a) my app listing URL, which should be developers.reddit.com/apps/<app-name>, and (b) the demo post URL.
4. Write me a short subreddit description, a sidebar "How to play" (3 lines), and a pinned welcome post text explaining the game to judges.
5. Update SUBMISSION.md if anything changed, and print it so I can paste it into Devpost.
```

### Prompt 5: Demo video script (optional, under 1 minute)
```
Write me a 50-second demo video shot list for DENIED, filmed on my phone screen in the Reddit app: hook in the first 3 seconds, the sticky-note mechanic, the full-screen DENIED stamp, the appeal button gag, posting the letter to comments, the passport, and an end card. Include exact on-screen captions.
```

---

## Part 3: Devpost submission checklist

Submit at **redditgameofday2026.devpost.com** → "Enter a submission":

- [ ] Project name + tagline (from `SUBMISSION.md`)
- [ ] Description (paste `SUBMISSION.md` sections)
- [ ] **App listing link:** `https://developers.reddit.com/apps/<your-app-name>`
- [ ] **Demo post link:** a public post in your test subreddit running the game
- [ ] Subreddit is **public**, **under 200 members**, and free to play through judging (until Dec 16)
- [ ] `README.md` in the project root (it's there)
- [ ] Screenshots (use the preview PNGs or your own phone screenshots)
- [ ] Optional: demo video < 1 min on YouTube (public)
- [ ] Optional: public GitHub repo link
- [ ] Optional: fill the developer feedback survey (qualifies for a $200 Feedback Award)
- [ ] **Did NOT publish the app** (upload + playtest only)

---

## Part 4: Troubleshooting

| Problem | Fix |
|---|---|
| `node: command not found` or version < 24 | Install Node 24 from nodejs.org, reopen Terminal/VS Code |
| "App name already taken" | Rename `name` in `devvit.json` **and** `package.json`, retry |
| Login doesn't finish | Run `npm run login` again; make sure you're logged in at reddit.com in the same browser |
| Playtest post doesn't appear | Use the subreddit's mod menu (⋯) → "DENIED: post today's interview" |
| "Post my letter" comments as the app instead of you | That's the built-in fallback when user permission isn't granted. It still works and is fine for judging |
| Flair not changing | The app must be installed on the sub (it's a mod there). Check the subreddit allows user flair |
| Game shows yesterday's puzzle | Days roll over at 00:01 UTC (04:01 Baku). Older posts are "archive cases" by design |
| Changed content and difficulty feels off | `npm run simulate`. Tweak `sus` values (0–3) or tags |

---

## Part 5: Timeline (Baku time)

| Time | Do |
|---|---|
| now → 15:00 | Setup + Prompt 1 (running live) |
| 15:00 → 18:00 | Play it, Prompt 2 (QA fixes) |
| 18:00 → 21:00 | Prompt 3 (polish), screenshots |
| 21:00 → 23:00 | Prompt 4 (deploy, subreddit, demo post), Prompt 5 + record video |
| 23:00 → 01:00 | **Submit on Devpost** |
| 01:00 → 06:00 | Buffer. Don't start new features |

Good luck. May the officer be in a good mood. 🛂
