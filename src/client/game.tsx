import './index.css';

import { StrictMode, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { showShareSheet, showToast } from '@devvit/web/client';
import {
  ALL_REASON_KEYS,
  APPEAL_KEYS,
  APPEAL_LINES,
  LEGENDARY_KEYS,
  appealReason,
  discretionLabel,
  hash,
  temperFor,
  FINE_PRINT,
  TICKET_JOKES,
  PUSH_IT,
  INTENT_LABEL,
  TWIST_LINES,
  practiceSalt,
  VISAS,
  featuredVisaFor,
  groundIndexFor,
  intentNote,
  sectionLabel,
  caseForDay,
  dateLabelFor,
  effectiveSus,
  judge,
  reasonForKey,
  TAG_EMOJI,
  TAG_LABEL,
} from '../shared/content';
import type { Answer, DailyCase, Officer } from '../shared/content';
import type {
  DayStats,
  InitResponse,
  PlayerProfile,
  PlayerResult,
} from '../shared/api';
import { OfficerFace } from './ui/Officer';
import type { Mood } from './ui/Officer';
import { Letterhead, Stamp, VisaFoil, controlNo } from './ui/Docs';
import { Declassified } from './ui/Declassified';
import { ApplicantFace } from './ui/Applicant';
import { PhotoBooth } from './ui/PhotoBooth';
import { decodeLook, encodeLook } from '../shared/photo';
import type { Look } from '../shared/photo';
import { SKIP_LINES, SURVEY_REPLIES } from '../shared/notes';
import {
  fetchInit,
  formatCountdown,
  msUntilNextDay,
  fileAppeal,
  postLetter,
  setFlairOptIn,
  proposeReason,
  savePhoto,
  submitOfficial,
  submitPractice,
} from './lib/api';
import {
  isMuted,
  playApproved,
  playScribble,
  playStamp,
  setMuted,
} from './lib/sound';

type Phase =
  | 'loading'
  | 'error'
  | 'intro'
  | 'photo'
  | 'waiting'
  | 'interview'
  | 'stamping'
  | 'result';
type Mode = 'official' | 'practice';

const REACTIONS: Record<'like' | '0' | '1' | '2' | '4', string[]> = {
  like: [
    '*almost smiles*',
    'Oh. Oh, I like that.',
    '*writes a tiny heart*',
    '*nods so hard the chair squeaks*',
  ],
  '0': ['Mm-hm.', '*types with one finger*', 'Okay.', 'Next.'],
  '1': ['*scribbles*', 'Hm.', '*clicks pen 11 times*', '*squints at you*'],
  '2': [
    '*eyebrow leaves the building*',
    'Say that again. Slower.',
    '*writes an ENTIRE paragraph*',
    '*takes a photo of you*',
  ],
  '4': [
    '*unlocks the stamp drawer*',
    'WHAT.',
    '*cracks every knuckle*',
    '*sighs at a federal level*',
    '*calls a coworker to come look*',
  ],
};

const moodFor = (
  ans: Answer,
  officer: Officer
): { mood: Mood; bucket: keyof typeof REACTIONS } => {
  const v = effectiveSus(ans, officer);
  if (ans.tag === officer.likes) return { mood: 'like', bucket: 'like' };
  if (v === 0) return { mood: 'neutral', bucket: '0' };
  if (v === 1) return { mood: 'sus1', bucket: '1' };
  if (v <= 3) return { mood: 'sus2', bucket: '2' };
  return { mood: 'sus3', bucket: '4' };
};

const pct = (n: number, d: number) =>
  d === 0 ? 0 : Math.round((n / d) * 1000) / 10;
const applicant = (u: string | null) => (u ? `u/${u}` : 'Applicant');

// One surprise per interview: a phone call, an off-form follow-up, or a "system update".
type Curve = {
  kind: 'phone' | 'followup' | 'glitch';
  at: number;
  pick: number;
};
const curveFor = (c: DailyCase, seed: number): Curve => {
  const h = hash(`curve|${c.day}|${c.visa.code}|${seed}`);
  const kinds = ['phone', 'followup', 'glitch'] as const;
  return {
    kind: kinds[h % 3]!,
    at: 1 + (Math.floor(h / 3) % 3),
    pick: Math.floor(h / 9),
  };
};
const CALL_SECONDS = 8;

const FOLLOWUPS = [
  {
    prompt: 'Name three tourists.',
    options: ['Me, me and me', 'Tourist A, B and C', '*silence*'],
  },
  {
    prompt: 'Say that again, but sadder.',
    options: ['*says it sadder*', 'No.', '*cries a little*'],
  },
  {
    prompt: 'Spell “visa” backwards. Quickly.',
    options: ['A-S-I-V', 'V-I-S-A, but backwards', '*panics*'],
  },
  {
    prompt: 'What is your favourite stamp?',
    options: [
      'APPROVED',
      'The one in your hand',
      "I don't have one. I'm normal.",
    ],
  },
  {
    prompt: 'If you were a form, which form would you be?',
    options: ['DS-160', 'A sticky note', 'The long one with carbon copies'],
  },
  {
    prompt: 'Do you swear that answer is true?',
    options: ['I swear', 'I pinky swear', 'Define “true”'],
  },
  {
    prompt: 'Why do you keep looking at the stamp drawer?',
    options: ["I'm not", 'It looks lonely', 'I am, actually'],
  },
];
const FOLLOWUP_REACTIONS = [
  '*writes it down very slowly*',
  'Interesting. Irrelevant, but interesting.',
  'Noted. Forever.',
  '*underlines it three times*',
  '*nods like that explains everything*',
];

const ARGUMENTS = [
  'I answered everything right!',
  'I already bought the plane ticket.',
  'My mom says I am very trustworthy.',
  'Can I speak to your supervisor?',
];

const MoodLine = ({ day }: { day: number }) => {
  const t = temperFor(day);
  const lvl = discretionLabel(t);
  return (
    <span className="mood-line">
      <span>
        {t.emoji} Mood: {t.label}
      </span>
      <span className={`lvl-${lvl}`}>· Discretion {lvl}</span>
    </span>
  );
};

// ---------------------------------------------------------------------------
// Chrome

const STEP_OF: Record<Phase, number> = {
  loading: 0,
  error: 0,
  intro: 0,
  photo: 0,
  waiting: 1,
  interview: 1,
  stamping: 2,
  result: 2,
};

const TopBar = ({ phase, practice }: { phase: Phase; practice: boolean }) => {
  const [muted, setM] = useState(isMuted());
  const step = STEP_OF[phase];
  return (
    <header className="topbar sticky top-0 z-30 flex items-center justify-between gap-2 px-3 py-2">
      <span className="brand text-[18px] leading-none">
        DENIED<span className="gold">.</span>
      </span>
      <nav className="steps" aria-label="Progress">
        {['Apply', practice ? 'Practice' : 'Interview', 'Decision'].map(
          (s, i) => (
            <span
              key={s}
              className={i === step ? 'on' : i < step ? 'done' : ''}
              aria-current={i === step ? 'step' : undefined}
            >
              {i < step ? '✓ ' : ''}
              {s}
            </span>
          )
        )}
      </nav>
      <button
        aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        className="text-lg leading-none cursor-pointer w-9 h-9 grid place-items-center"
        onClick={() => {
          setMuted(!muted);
          setM(!muted);
        }}
      >
        {muted ? '🔇' : '🔊'}
      </button>
    </header>
  );
};

const Page = ({ children }: { children: ReactNode }) => (
  <main className="w-full max-w-[440px] mx-auto px-4 pt-4 pb-10 flex flex-col gap-4">
    {children}
  </main>
);

const LikesHates = ({ officer }: { officer: Officer }) => (
  <div className="flex flex-wrap gap-1.5">
    <span className="chip chip-like">
      ❤️ Likes {TAG_EMOJI[officer.likes]} {TAG_LABEL[officer.likes]}
    </span>
    <span className="chip chip-hate">
      🚫 Hates {TAG_EMOJI[officer.hates]} {TAG_LABEL[officer.hates]}
    </span>
  </div>
);

const Booth = ({
  officer,
  mood,
  size = 150,
  children,
}: {
  officer: Officer;
  mood: Mood;
  size?: number;
  children?: ReactNode;
}) => (
  <div className="relative w-full">
    <div
      className="window-frame flex justify-center items-end pt-2"
      style={{ height: size + 10 }}
    >
      <div className="absolute top-2 left-3 text-[12px] font-bold tracking-widest text-[#4b5860]">
        WINDOW 3
      </div>
      <OfficerFace officer={officer} mood={mood} size={size} />
      {children}
    </div>
    <div className="counter rounded-b-sm" />
  </div>
);

// ---------------------------------------------------------------------------
// Step 1: appointment notice

const VisaPicker = ({
  selected,
  featured,
  onPick,
}: {
  selected: string;
  featured: string;
  onPick: (code: string) => void;
}) => (
  <section className="pop-in">
    <div className="flex items-baseline justify-between mb-2">
      <h2 className="label !text-[12px] !text-[#d6b35a]">
        Step 1 · Choose your visa
      </h2>
      <span className="text-[12px] opacity-70">
        Each visa has its own questions
      </span>
    </div>
    <div
      className="grid grid-cols-2 gap-2"
      role="radiogroup"
      aria-label="Visa type"
    >
      {VISAS.map((v) => {
        const on = v.code === selected;
        return (
          <button
            key={v.code}
            role="radio"
            aria-checked={on}
            onClick={() => onPick(v.code)}
            className={`visa-pick text-left ${on ? 'on' : ''}`}
          >
            <span className="flex items-center justify-between gap-1">
              <span className="mono font-bold text-[15px]">{v.code}</span>
              <span className={`intent ${v.intent}`}>
                {INTENT_LABEL[v.intent]}
              </span>
            </span>
            <span className="block text-[12.5px] font-bold leading-tight mt-0.5">
              {v.name}
            </span>
            {v.code === featured && (
              <span className="block text-[12px] mt-0.5 gold font-bold">
                ★ Today's pick
              </span>
            )}
          </button>
        );
      })}
    </div>
  </section>
);

const Notice = ({
  data,
  c,
  practice,
  featured,
  onPick,
  onStart,
  photo,
  onPhoto,
}: {
  data: InitResponse;
  c: DailyCase;
  practice: boolean;
  featured: string;
  onPick: (code: string) => void;
  onStart: () => void;
  photo: Look | null;
  onPhoto: () => void;
}) => (
  <Page>
    <div className="text-center pop-in">
      <h1 className="brand text-[30px] leading-tight">
        {practice ? 'Practice interview' : 'Can you get the visa?'}
      </h1>
      <p className="text-[14px] opacity-80 mt-1">
        {practice
          ? "Try any visa. Practice doesn't count, but it unlocks stamps."
          : 'Pick a visa. Answer 5 questions. 1 try a day. Most people get DENIED.'}
      </p>
      <div className="mt-2">
        <MoodLine day={c.day} />
      </div>
    </div>

    <VisaPicker selected={c.visa.code} featured={featured} onPick={onPick} />

    <article className="sheet px-4 pt-4 pb-5 pop-in">
      <Letterhead
        title="Interview Appointment Notice"
        sub={`Case ${controlNo(c.day)} · ${dateLabelFor(c.day)}`}
      />

      <div className="grid grid-cols-2 gap-x-4 mt-3">
        <div className="field col-span-2 flex items-end justify-between gap-3">
          <div>
            <div className="label">Applicant</div>
            <div className="value">{applicant(data.username)}</div>
            <button
              className="text-[12px] underline mt-1 cursor-pointer text-[var(--gov-blue)]"
              onClick={onPhoto}
            >
              {photo ? '📸 Retake passport photo' : '📸 No photo on file yet'}
            </button>
          </div>
          <div className="photo-mini shrink-0">
            {photo ? (
              <ApplicantFace look={photo} size={68} />
            ) : (
              <div className="self-center text-[26px] opacity-40">?</div>
            )}
            <span>{photo ? 'ON FILE' : 'MISSING'}</span>
          </div>
        </div>
        <div className="field">
          <div className="label">Visa class</div>
          <div className="value">{c.visa.code}</div>
        </div>
        <div className="field">
          <div className="label">Category</div>
          <div className="value text-[13px]">{c.visa.name}</div>
        </div>
        <div className="field col-span-2">
          <div className="label">
            Purpose of this visa · {INTENT_LABEL[c.visa.intent]}
          </div>
          <div className="text-[13px] leading-snug">{c.visa.real}</div>
          <div className="text-[12px] leading-snug text-[var(--label)] mt-0.5">
            {intentNote(c.visa)}
          </div>
        </div>
        <div className="field col-span-2">
          <div className="label">Interviewing officer</div>
          <div className="value">{c.officer.name}</div>
        </div>
      </div>

      <div className="clip-note rounded-sm mt-4 px-3 py-2.5 flex gap-3 items-center">
        <div className="shrink-0 rounded-full overflow-hidden border-2 border-[#3b3209] bg-[#cfdbe2] w-[58px] h-[58px] grid place-items-end">
          <OfficerFace officer={c.officer} mood="neutral" size={58} />
        </div>
        <div className="text-[13.5px] leading-snug">
          <div className="font-bold">Psst. About {c.officer.name}:</div>
          {c.officer.note}
          <div className="mt-1 text-[12.5px]">
            <b>Today:</b> {temperFor(c.day).emoji} {temperFor(c.day).label}.
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="label mb-1.5">Instructions to applicant</div>
        <ol className="text-[14.5px] leading-snug flex flex-col gap-1.5 sans">
          <li>
            <b>1.</b> Answer 5 questions by ticking one box.
          </li>
          <li>
            <b>2.</b> Talk about what the officer{' '}
            <b className="text-[#1c5a30]">likes</b>. Never what they{' '}
            <b className="text-[#8d1a2c]">hate</b>.
          </li>
          <li>
            <b>3.</b> Plain, boring answers are a bit suspicious too.
          </li>
          <li>
            <b>4.</b> A perfect interview is <i>usually</i> enough. The officer
            reserves the right to <b>discretion</b>. Today's discretion:{' '}
            <b className="text-[#8d1a2c]">
              {discretionLabel(temperFor(c.day))}
            </b>
            .
          </li>
        </ol>
        <div className="mt-2.5">
          <LikesHates officer={c.officer} />
        </div>
      </div>

      {data.day !== data.today && (
        <p className="text-xs mt-3 font-bold text-[#8d1a2c]">
          Archive case. Today's interview is #{data.today}.
        </p>
      )}
    </article>

    <button className="cta cta-red pulse w-full" onClick={onStart}>
      {practice
        ? `Start ${c.visa.code} practice →`
        : `Apply for ${c.visa.code} · Go to Window 3 →`}
    </button>
    <p className="text-center text-[12px] opacity-75 -mt-1">
      {data.stats.plays >= 5
        ? `${data.stats.plays} applied today · only ${pct(data.stats.approved, data.stats.plays)}% approved`
        : 'Be one of the first applicants today.'}
    </p>

    {data.community && (
      <div className="sheet px-4 py-3 text-sm">
        <div className="label">Memo from HQ · yesterday's top-voted reason</div>
        <p className="mt-1 serif italic text-[15px]">“{data.community.text}”</p>
        <p className="text-xs mt-1 text-[var(--label)]">
          Filed by u/{data.community.author}
        </p>
      </div>
    )}
  </Page>
);

// Waiting room: take a number. Trying to skip the line moves you back.

const WaitingRoom = ({ c, onDone }: { c: DailyCase; onDone: () => void }) => {
  const [ticket, setTicket] = useState(
    4000 + (hash(`ticket|${c.day}|${c.visa.code}`) % 5000)
  );
  const [serving, setServing] = useState(4);
  const [stage, setStage] = useState<'wait' | 'count' | 'called'>('wait');
  const [skips, setSkips] = useState(0);

  useEffect(() => {
    const t = window.setTimeout(() => setStage('count'), 2600);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (stage !== 'count') return;
    let step = 0;
    const steps = 22;
    const t = window.setInterval(() => {
      step++;
      const p = step / steps;
      setServing(Math.round(4 + (ticket - 4) * p * p));
      playScribble(0);
      if (step >= steps) {
        window.clearInterval(t);
        setServing(ticket);
        setStage('called');
        playStamp();
      }
    }, 55);
    return () => window.clearInterval(t);
  }, [stage, ticket]);

  useEffect(() => {
    if (stage !== 'called') return;
    const t = window.setTimeout(onDone, 2200);
    return () => window.clearTimeout(t);
  }, [stage, onDone]);

  const skip = () => {
    if (stage !== 'wait' || skips >= SKIP_LINES.length) return;
    setTicket((t) => t * 2 + 7);
    setSkips(skips + 1);
    playScribble(3);
  };

  return (
    <Page>
      <div className="text-center pop-in">
        <div className="label !text-[#d6b35a]">Consular waiting room</div>
        <h1 className="brand text-[26px] leading-tight mt-1">
          Please take a number
        </h1>
      </div>

      <div className="now-serving text-center py-3">
        <div className="text-[12px] opacity-80 tracking-[0.2em]">
          NOW SERVING · WINDOW 3
        </div>
        <div
          className={`text-[44px] leading-none mt-1 ${stage === 'called' ? 'called' : ''}`}
        >
          {serving.toLocaleString('en-US')}
        </div>
      </div>

      <div className="queue-ticket mx-3 px-5 py-4 text-center pop-in">
        <div className="label">Your number</div>
        <div
          key={ticket}
          className="mono font-black text-[40px] leading-none mt-1 pop-in"
        >
          {ticket.toLocaleString('en-US')}
        </div>
        <div className="text-[12.5px] text-[var(--label)] mt-1.5">
          {TICKET_JOKES[(c.day + skips) % TICKET_JOKES.length]}
        </div>
        {skips > 0 && (
          <p
            className="text-[13px] font-bold text-[#b3263a] mt-2 pop-in"
            key={skips}
          >
            {SKIP_LINES[skips - 1]}
          </p>
        )}
      </div>

      {stage === 'called' ? (
        <>
          <p className="text-center text-white font-black text-[20px] leading-tight pop-in">
            {ticket.toLocaleString('en-US')}! WINDOW 3! RIGHT NOW!
            <br />
            YOU'RE LATE.
          </p>
          <button className="cta cta-red pulse w-full" onClick={onDone}>
            Run to Window 3 →
          </button>
        </>
      ) : (
        <button
          className="cta cta-ghost w-full"
          disabled={stage !== 'wait' || skips >= SKIP_LINES.length}
          onClick={skip}
        >
          {skips >= SKIP_LINES.length
            ? '🚫 Line-skipping privileges revoked'
            : '⏩ Skip the line'}
        </button>
      )}
    </Page>
  );
};

/** After the decision: a satisfaction survey. Every rating is refused. */
const Survey = ({ onShake }: { onShake: () => void }) => {
  const [stars, setStars] = useState(0);
  const rate = (n: number) => {
    if (stars) return;
    setStars(n);
    window.setTimeout(() => {
      playStamp();
      onShake();
    }, 350);
  };
  return (
    <section className="sheet px-4 py-3.5 text-center overflow-hidden">
      <div className="label">Customer satisfaction survey · Form CS-5</div>
      <div className="doc-title text-[17px] mt-1">
        How was your experience at Window 3?
      </div>
      <div
        className="survey-stars mt-2"
        role="radiogroup"
        aria-label="Rate your experience"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={stars === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            className={n <= stars ? 'on' : ''}
            disabled={stars > 0}
            onClick={() => rate(n)}
          >
            ⭐
          </button>
        ))}
      </div>
      {stars > 0 && (
        <>
          <p className="serif font-bold text-[15px] leading-snug mt-2 pop-in">
            {SURVEY_REPLIES[stars - 1]}
          </p>
          <div className="flex justify-center mt-2">
            <Stamp kind="denied" rot={-6} className="slam text-[18px]">
              Feedback denied
            </Stamp>
          </div>
        </>
      )}
    </section>
  );
};

// ---------------------------------------------------------------------------
// Step 2: interview (DS-160 style)

const Interview = ({
  c,
  mode,
  seed,
  onDone,
}: {
  c: DailyCase;
  mode: Mode;
  seed: number;
  onDone: (keys: string[]) => void;
}) => {
  const curve = useMemo(() => curveFor(c, seed), [c, seed]);
  const [qi, setQi] = useState(0);
  const [keys, setKeys] = useState<string[]>([]);
  const [mood, setMood] = useState<Mood>('neutral');
  const [reaction, setReaction] = useState<string | null>(null);
  /** Officer chatter that doesn't block answering. */
  const [aside, setAside] = useState<string | null>(null);
  const [sus, setSus] = useState(0);
  const [curveDone, setCurveDone] = useState(false);
  const [callLeft, setCallLeft] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);
  const [followup, setFollowup] = useState(false);
  const [glitch, setGlitch] = useState(false);
  const busy = reaction !== null;
  const q = c.questions[qi]!;
  const fu = FOLLOWUPS[curve.pick % FOLLOWUPS.length]!;
  const max = Math.max(10, c.approvalMax * 3);
  const level =
    sus <= c.approvalMax
      ? 'Calm'
      : sus <= c.approvalMax + 3
        ? 'Suspicious'
        : 'Reaching for stamp';

  // Phone call countdown. Running out only costs you your dignity.
  useEffect(() => {
    if (callLeft === null) return;
    const t = window.setTimeout(() => {
      if (callLeft <= 1) {
        setCallLeft(null);
        setSlow(true);
        setMood('sus1');
        setAside('*hangs up* You took forever. I wrote “SLOW” on your form.');
        playScribble(2);
      } else {
        setCallLeft(callLeft - 1);
      }
    }, 1000);
    return () => window.clearTimeout(t);
  }, [callLeft]);

  const advance = (next: string[]) => {
    if (qi + 1 >= c.questions.length) {
      onDone(next);
      return;
    }
    const n = qi + 1;
    setQi(n);
    setReaction(null);
    setMood('neutral');
    setAside(null);
    if (curve.kind === 'phone' && n === curve.at && !curveDone) {
      setCurveDone(true);
      setCallLeft(CALL_SECONDS);
      setAside('*answers the phone* Yes? … No. … Hold on.');
    }
  };

  const pick = (ans: Answer & { key: string }) => {
    if (busy || followup) return;
    const { mood: m, bucket } = moodFor(ans, c.officer);
    const v = effectiveSus(ans, c.officer);
    const list = REACTIONS[bucket];
    const onCall = callLeft !== null;
    setCallLeft(null);
    setGlitch(false);
    setAside(null);
    setMood(m);
    setReaction(
      (onCall ? '📞 *hangs up mid-sentence* ' : '') +
        list[(qi + c.day) % list.length]!
    );
    setSus((s) => s + v);
    playScribble(Math.min(3, v));
    const next = [...keys, ans.key];
    setKeys(next);
    window.setTimeout(() => {
      if (!curveDone && qi === curve.at && curve.kind === 'followup') {
        setCurveDone(true);
        setFollowup(true);
        setReaction(null);
        setMood('sus1');
        setAside('Wait. One more thing.');
        return;
      }
      if (!curveDone && qi === curve.at && curve.kind === 'glitch') {
        // "System update": the answer is lost and must be given again.
        setCurveDone(true);
        setGlitch(true);
        setKeys(keys);
        setSus((s) => s - v);
        setReaction(null);
        setMood('neutral');
        setAside('*hits the monitor twice*');
        return;
      }
      advance(next);
    }, 1150);
  };

  const answerFollowup = (i: number) => {
    if (busy) return;
    setAside(null);
    setMood(i === 2 ? 'sus2' : 'neutral');
    setReaction(
      FOLLOWUP_REACTIONS[(curve.pick + i) % FOLLOWUP_REACTIONS.length]!
    );
    playScribble(1);
    window.setTimeout(() => {
      setFollowup(false);
      advance(keys);
    }, 1150);
  };

  const bubble = reaction ?? aside;

  return (
    <Page>
      <Booth officer={c.officer} mood={mood} size={140}>
        {callLeft !== null && (
          <div
            className="absolute top-2 right-3 text-[26px] ringing"
            aria-hidden
          >
            📞
          </div>
        )}
        {bubble && (
          <div className="reaction absolute bottom-3 left-3 bg-white text-[#11161f] border-2 border-[#11161f] rounded-lg px-2 py-1 text-xs font-bold max-w-[52%]">
            {bubble}
          </div>
        )}
      </Booth>

      <div className="-mt-1">
        <div className="flex justify-between items-center text-[12px] font-bold uppercase tracking-wider mb-1">
          <span>Officer suspicion</span>
          <span
            className={
              sus > c.approvalMax ? 'text-[#ff8f9c]' : 'text-[#9fe0b0]'
            }
          >
            {level}
          </span>
        </div>
        <div
          className="meter"
          role="meter"
          aria-valuenow={sus}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-label="Officer suspicion"
        >
          <div style={{ width: `${Math.min(100, (sus / max) * 100)}%` }} />
        </div>
      </div>

      {callLeft !== null && (
        <div className="call-banner pop-in" role="timer" aria-live="polite">
          📞 The officer took a phone call. Answer before they hang up:{' '}
          {callLeft}s
          <div className="call-timer">
            <div style={{ width: `${(callLeft / CALL_SECONDS) * 100}%` }} />
          </div>
        </div>
      )}
      {glitch && (
        <div className="glitch-banner" role="alert">
          ⚠ SYSTEM UPDATE IN PROGRESS. Your answer to question {qi + 1} was
          lost. Please answer it again.
        </div>
      )}

      <section className="sheet overflow-hidden relative">
        <div className="formbar flex justify-between px-3 py-1.5">
          <span>Form DS-160-LOL {mode === 'practice' ? '· Practice' : ''}</span>
          <span>
            Question {qi + 1} of {c.questions.length}
          </span>
        </div>
        {slow && <div className="slow-mark">SLOW</div>}
        <div className="flex gap-1 px-3 pt-2.5" aria-hidden>
          {c.questions.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${i < qi ? 'bg-[#1f3a6e]' : i === qi ? 'bg-[#d6b35a]' : 'bg-[#dde2ea]'}`}
            />
          ))}
        </div>
        {followup ? (
          <div className="px-3 pt-3 pb-3.5">
            <span className="followup-tag">
              Follow-up question · not on the form
            </span>
            <h2 className="doc-title text-[21px] leading-snug mt-2 pop-in">
              {fu.prompt}
            </h2>
            <div className="flex flex-col gap-2 mt-3" role="group">
              {fu.options.map((o, i) => (
                <button
                  key={o}
                  className="option pop-in"
                  style={{ animationDelay: `${i * 60}ms` }}
                  disabled={busy}
                  onClick={() => answerFollowup(i)}
                >
                  <span className="box" />
                  <span>{o}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-3 pt-3 pb-3.5">
            <div className="label">{c.officer.name} asks:</div>
            <h2
              key={`${q.id}-${glitch ? 'again' : 'first'}`}
              className="doc-title text-[21px] leading-snug mt-0.5 pop-in"
            >
              {q.prompt}
            </h2>
            <div
              className="flex flex-col gap-2 mt-3"
              role="radiogroup"
              aria-label={q.prompt}
            >
              {q.answers.map((ans, i) => {
                const picked = keys[qi] === ans.key;
                return (
                  <button
                    key={`${q.id}-${ans.key}`}
                    role="radio"
                    aria-checked={picked}
                    className={`option pop-in ${picked ? 'picked' : ''}`}
                    style={{ animationDelay: `${i * 60}ms` }}
                    disabled={busy && !picked}
                    onClick={() => pick(ans)}
                  >
                    <span className="box">{picked ? '✕' : ''}</span>
                    <span>{ans.text}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <div className="flex justify-center">
        <LikesHates officer={c.officer} />
      </div>
    </Page>
  );
};

// ---------------------------------------------------------------------------
// Step 3: decision

const frac = (n: number) => n - Math.floor(n);
const CONFETTI = Array.from({ length: 40 }, (_, i) => ({
  left: frac(i * 0.6180339) * 100,
  delay: frac(i * 0.381966) * 0.6,
  dur: 1.6 + frac(i * 0.7548776) * 1.4,
  color: ['#1f7a3a', '#d6b35a', '#1f3a6e', '#b3263a', '#ffffff'][i % 5],
}));

const Confetti = () => (
  <div
    className="pointer-events-none fixed inset-0 overflow-hidden z-50"
    aria-hidden
  >
    {CONFETTI.map((p, i) => (
      <span
        key={i}
        className="confetti"
        style={{
          left: `${p.left}%`,
          background: p.color,
          animationDuration: `${p.dur}s`,
          animationDelay: `${p.delay}s`,
        }}
      />
    ))}
  </div>
);

const EXTRA_POS = [
  { top: '22%', left: '40%', rot: 9 },
  { top: '48%', left: '4%', rot: -16 },
  { top: '8%', left: '10%', rot: 6 },
  { top: '62%', left: '34%', rot: 18 },
  { top: '34%', left: '18%', rot: -7 },
  { top: '74%', left: '6%', rot: 4 },
];

const ExtraStamps = ({
  extra,
  approved,
}: {
  extra: string[];
  approved: boolean;
}) => (
  <>
    {extra.map((label, i) => {
      const pos = EXTRA_POS[i % EXTRA_POS.length]!;
      return (
        <div
          key={i}
          className="stamp-overlay z-10"
          style={{ top: pos.top, left: pos.left }}
        >
          <Stamp
            kind={approved ? 'approved' : 'denied'}
            rot={pos.rot}
            className="slam text-lg whitespace-nowrap"
          >
            {label}
          </Stamp>
        </div>
      );
    })}
  </>
);

/** Parody of the standard refusal slip: checkboxes, one of them ticked. */
const RefusalLetter = ({
  c,
  result,
  username,
  stamped,
  practice,
  extra,
  photo,
}: {
  c: DailyCase;
  result: PlayerResult;
  username: string | null;
  stamped: boolean;
  practice: boolean;
  extra: string[];
  photo: Look | null;
}) => {
  const section = result.section ?? c.visa.section;
  // A twist ticks none of the usual grounds: only "officer's discretion".
  const ticked = result.twist ? -1 : groundIndexFor(c.visa, result.culpritKey);
  const boxes: [boolean, string][] = [
    ...c.visa.grounds.map((g, i): [boolean, string] => [i === ticked, g.text]),
    ...(result.twist
      ? [
          [
            true,
            "Officer's discretion. No further explanation will be provided.",
          ] as [boolean, string],
        ]
      : []),
  ];
  return (
    <article className="sheet px-4 pt-4 pb-5 overflow-hidden">
      <Letterhead
        title="Notice of Visa Refusal"
        sub={`Case ${controlNo(c.day)} · ${dateLabelFor(c.day)}`}
      />
      {practice && (
        <div className="absolute top-3 right-3 text-[12px] font-bold text-[#b3263a] border border-[#b3263a] px-1 rotate-3">
          PRACTICE
        </div>
      )}
      {photo && (
        <div className="photo-mini float-right ml-3 mt-3 grayscale-[0.3]">
          <ApplicantFace look={photo} size={68} />
          <span>PHOTO ON FILE</span>
        </div>
      )}
      <p className="serif text-[15px] leading-relaxed mt-3">
        Dear <b>{applicant(username)}</b>,
        <br />
        Your application for {/^[FHIO]/.test(c.visa.code) ? 'an' : 'a'}{' '}
        <b>{c.visa.code}</b> ({c.visa.name}) visa has been <b>refused</b> under
        Section <b>{section}</b> of the Immigration and Nationality Act.
      </p>
      <div className="text-[12px] text-[var(--label)] mt-1 leading-snug">
        {sectionLabel(section, c.visa)}
      </div>
      <div className="mt-2 text-[12px] leading-snug bg-[#f1f4fa] border border-[var(--form-line)] rounded px-2 py-1.5">
        <b>{INTENT_LABEL[c.visa.intent]}.</b> {intentNote(c.visa, true)}
      </div>

      {result.twist && (
        <div className="mt-3 border-2 border-[#1f7a3a] text-[#1c5a30] bg-[#eef7f0] rounded px-3 py-2 flex items-center gap-2">
          <span className="text-[22px] leading-none">✓</span>
          <div className="text-[13px] leading-snug">
            <b>Interview score: PERFECT.</b> Every answer was right. You were
            refused anyway.
            <div className="text-[12px] mt-0.5">
              Officer's mood today: {temperFor(c.day).emoji}{' '}
              {temperFor(c.day).label}.
            </div>
          </div>
        </div>
      )}

      <ul className="mt-3 flex flex-col gap-1.5">
        {boxes.map(([on, text]) => (
          <li key={text} className="flex gap-2 text-[13.5px] leading-snug">
            <span className="box !w-[17px] !h-[17px] !text-[13px]">
              {on ? '✕' : ''}
            </span>
            <span className={on ? 'font-bold' : 'text-[var(--label)]'}>
              {text}
            </span>
          </li>
        ))}
      </ul>

      <div
        className={`mt-3 border-l-4 px-3 py-2 ${result.legendary ? 'legend-row border-[#c89b2a]' : 'border-[#b3263a] bg-[#fbf3f3]'}`}
      >
        <div className="label">
          {result.legendary
            ? `🏆 Legendary refusal · 1 of ${LEGENDARY_KEYS.length} ever`
            : 'Officer remarks'}
        </div>
        <p className="serif text-[18px] font-bold leading-snug mt-0.5">
          “{result.reason}”
        </p>
      </div>

      <div className="text-[12px] text-[var(--label)] mt-2">
        Suspicion score <b className="text-[#11161f]">{result.sus}</b> · a
        perfect interview was {c.bestSus}
      </div>

      <div className="mt-4">
        <div className="signature">
          {c.officer.name.replace(/^Officer /, '')}
        </div>
        <div className="text-[12px] text-[var(--label)] border-t border-[var(--form-line)] pt-0.5 mt-0.5 w-[150px]">
          {c.officer.name}, Consular Officer
        </div>
      </div>
      <p className="text-[12px] leading-tight mt-3 text-[var(--label)]">
        * {FINE_PRINT[(c.day + result.sus) % FINE_PRINT.length]}
      </p>

      {result.legendary && (
        <div className="stamp-overlay right-3 top-16 z-10">
          <div className="seal-gold pop-in">
            ★<br />
            LEGENDARY
            <br />
            REFUSAL
            <br />★
          </div>
        </div>
      )}
      {stamped && result.twist && (
        <div className="stamp-overlay right-10 bottom-16 opacity-70">
          <Stamp kind="approved" rot={8} className="text-[26px]">
            Approved
          </Stamp>
        </div>
      )}
      {stamped && (
        <div className="stamp-overlay right-3 bottom-9">
          <Stamp kind="denied" rot={-12} className="slam text-[34px]">
            Denied
          </Stamp>
        </div>
      )}
      <ExtraStamps extra={extra} approved={false} />
    </article>
  );
};

const biggestTrap = (c: DailyCase, stats: DayStats) => {
  let best: { text: string; share: number } | null = null;
  c.questions.forEach((q, i) => {
    const counts = stats.picks[i] ?? {};
    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    if (total === 0) return;
    for (const ans of q.answers) {
      if (effectiveSus(ans, c.officer) < 3) continue;
      const share = (counts[ans.key] ?? 0) / total;
      if (!best || share > best.share) best = { text: ans.text, share };
    }
  });
  return best as { text: string; share: number } | null;
};

type Tab = 'letter' | 'today' | 'passport';

const Result = ({
  data,
  c,
  result,
  stats,
  profile,
  mode,
  stamped,
  newStamp,
  onPractice,
  onShake,
  onProfile,
}: {
  data: InitResponse;
  c: DailyCase;
  result: PlayerResult;
  stats: DayStats;
  profile: PlayerProfile;
  mode: Mode;
  stamped: boolean;
  newStamp: boolean;
  onPractice: () => void;
  onShake: () => void;
  onProfile: (p: PlayerProfile) => void;
}) => {
  const [tab, setTab] = useState<Tab>('letter');
  const [posted, setPosted] = useState(false);
  const [note, setNote] = useState('');
  const [flairBusy, setFlairBusy] = useState(false);
  const [proposal, setProposal] = useState('');
  const [proposing, setProposing] = useState(false);
  const [extra, setExtra] = useState<string[]>([]);
  const [officerLine, setOfficerLine] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(msUntilNextDay());
  useEffect(() => {
    const t = window.setInterval(() => setCountdown(msUntilNextDay()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const trap = biggestTrap(c, stats);
  const official = mode === 'official';

  const letter = async () => {
    try {
      const r = await postLetter(result.day, note);
      showToast(r.message);
      if (r.ok) setPosted(true);
    } catch {
      showToast('The fax machine jammed. Try again.');
    }
  };

  const toggleFlair = async (on: boolean) => {
    setFlairBusy(true);
    try {
      const r = await setFlairOptIn(on);
      showToast(r.message);
      if (r.ok) onProfile({ ...profile, flair: on });
    } catch {
      showToast('The flair office is closed. Try again.');
    } finally {
      setFlairBusy(false);
    }
  };

  const propose = async () => {
    setProposing(true);
    try {
      const r = await proposeReason(proposal);
      showToast(r.message);
      if (r.ok) setProposal('');
    } catch {
      showToast('Proposal lost in the mail. Try again.');
    } finally {
      setProposing(false);
    }
  };

  // Approved players can only push their luck a few times.
  const pushLeft = extra.length < PUSH_IT.length;
  const pushIt = () => {
    const step = PUSH_IT[extra.length];
    if (!step) return;
    setExtra([...extra, step.stamp]);
    setOfficerLine(step.line);
    playStamp();
    onShake();
  };

  // Refused players can appeal forever. It never works.
  const [appeals, setAppeals] = useState(data.appeals ?? 0);
  const [argument, setArgument] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [lastAppeal, setLastAppeal] = useState<{
    n: number;
    arg: string;
    reason: string;
    fresh: boolean;
  } | null>(null);
  const appeal = async () => {
    if (reviewing) return;
    const arg = argument.trim() || 'Please reconsider.';
    setReviewing(true);
    setOfficerLine('*reads your appeal very, very slowly*');
    const wait = new Promise((r) => window.setTimeout(r, 1300));
    let n = appeals;
    let reason = appealReason(n, c.officer);
    let fresh = false;
    try {
      const r = await fileAppeal(result.day, c.visa.code);
      n = r.n;
      reason = r.reason;
      fresh = r.newStamp;
      onProfile(r.profile);
    } catch {
      // Offline: still refuse. Obviously.
    }
    await wait;
    setAppeals(n + 1);
    setLastAppeal({ n, arg, reason, fresh });
    setExtra((x) => [...x, `Appeal #${n + 1} denied`].slice(-6));
    setOfficerLine(APPEAL_LINES[n % APPEAL_LINES.length]!);
    setArgument('');
    setReviewing(false);
    playStamp();
    onShake();
  };

  const share = () =>
    void showShareSheet({
      title: result.approved
        ? 'I got APPROVED 🇺🇸'
        : result.legendary
          ? 'LEGENDARY visa refusal 🏆'
          : result.twist
            ? 'PERFECT interview. DENIED anyway 🛂'
            : 'My visa got DENIED 🛂',
      text:
        `${result.approved ? `✅ ${c.visa.code} APPROVED` : `🛂 ${c.visa.code} DENIED §${result.section ?? c.visa.section}`} · Interview #${result.day}` +
        `${result.legendary ? ' · 🏆 LEGENDARY REFUSAL' : ''}\n“${result.reason}”` +
        `${!result.approved && appeals > 0 ? `\nAppeals filed: ${appeals} · granted: 0` : ''}` +
        `\nCan you get past ${c.officer.name}?`,
    });

  const owned = new Set(profile.stamps);
  const COLLECTION = [...ALL_REASON_KEYS, ...APPEAL_KEYS];
  const legends = LEGENDARY_KEYS.filter((k) => owned.has(k)).length;
  const got = COLLECTION.filter((k) => owned.has(k)).length + legends;

  return (
    <Page>
      {stamped && result.approved && <Confetti />}

      {stamped && (
        <div className="flex items-start gap-2 pop-in">
          <div className="shrink-0 rounded-full overflow-hidden border-2 border-white bg-[#cfdbe2] w-[52px] h-[52px] grid place-items-end">
            <OfficerFace
              officer={c.officer}
              mood={result.approved ? 'like' : 'sus3'}
              size={52}
            />
          </div>
          <div className="bubble-left text-[#11161f] px-3 py-2 text-[15px] font-bold leading-snug">
            “
            {officerLine ??
              (result.twist
                ? TWIST_LINES[result.sus % TWIST_LINES.length]
                : result.approved
                  ? c.officer.approve
                  : c.officer.deny)}
            ”
          </div>
        </div>
      )}

      <div className="tabs" role="tablist">
        {(
          [
            ['letter', result.approved ? '🛂 My visa' : '📄 My letter'],
            ['today', '📊 Today'],
            ['passport', `📮 Stamps ${got}`],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'on' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'letter' && (
        <>
          {result.approved ? (
            <>
              <div className="relative flex justify-center">
                <VisaFoil
                  c={c}
                  username={data.username}
                  status={stamped ? 'approved' : 'pending'}
                  photo={
                    decodeLook(profile.photo) ? (
                      <ApplicantFace
                        look={decodeLook(profile.photo)!}
                        size={78}
                      />
                    ) : (
                      <OfficerFace officer={c.officer} mood="like" size={78} />
                    )
                  }
                  annotation={`VALID FOR ENTRY · ${c.officer.name.toUpperCase()}`}
                />
                <ExtraStamps extra={extra} approved />
              </div>
              <div className="sheet px-4 py-3 border-l-4 border-[#1f7a3a]">
                <div className="label">Officer remarks</div>
                <p className="serif text-[18px] font-bold leading-snug mt-0.5">
                  “{result.reason}”
                </p>
              </div>
            </>
          ) : (
            <RefusalLetter
              c={c}
              result={result}
              username={data.username}
              stamped={stamped}
              practice={mode === 'practice'}
              extra={extra}
              photo={decodeLook(profile.photo)}
            />
          )}

          {stamped && <Declassified c={c} result={result} />}

          {newStamp && stamped && (
            <div className="pop-in sheet px-3 py-2 text-sm font-bold text-center">
              📮 New stamp collected ({profile.stamps.length} total)
            </div>
          )}

          {stamped && result.approved && (
            <button
              className="cta cta-red w-full"
              disabled={!pushLeft}
              onClick={pushIt}
            >
              {pushLeft ? '🙏 Thank the officer' : '🚪 You should leave now'}
            </button>
          )}

          {stamped && !result.approved && (
            <section className="sheet px-4 py-3.5 flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between">
                <div className="doc-title text-[17px]">⚖️ Notice of Appeal</div>
                <div className="label">Form I-290-LOL</div>
              </div>

              {lastAppeal && (
                <div className="appeal-card pop-in" key={lastAppeal.n}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="label !text-[#b3263a]">
                      Appeal #{lastAppeal.n + 1} · Decision
                    </span>
                    <Stamp kind="denied" rot={-6} className="slam text-[14px]">
                      Denied
                    </Stamp>
                  </div>
                  <p className="text-[12px] text-[var(--label)] mt-1">
                    Re: “{lastAppeal.arg}”
                  </p>
                  <p className="serif text-[16px] font-bold leading-snug mt-0.5">
                    {lastAppeal.reason}
                  </p>
                  {lastAppeal.fresh && (
                    <p className="text-[12px] font-bold mt-1">
                      📮 New appeal stamp collected
                    </p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {ARGUMENTS.map((a) => (
                  <button
                    key={a}
                    className={`arg-chip ${argument === a ? 'on' : ''}`}
                    onClick={() => setArgument(a)}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <input
                aria-label="Your argument"
                className="border-[1.5px] border-[var(--form-line)] rounded px-2.5 py-2 bg-white text-[14px] mono"
                maxLength={80}
                placeholder="Or write your own argument…"
                value={argument}
                onChange={(e) => setArgument(e.target.value)}
              />
              <button
                className="cta cta-red w-full"
                disabled={reviewing}
                onClick={() => void appeal()}
              >
                {reviewing
                  ? '⏳ Officer is reviewing your appeal…'
                  : appeals === 0
                    ? '⚖️ File an appeal'
                    : `⚖️ File appeal #${appeals + 1} (it will work this time)`}
              </button>
              <p className="text-center text-[12.5px] mono">
                Appeals filed: <b>{appeals}</b> · Appeals granted:{' '}
                <b className="text-[#b3263a]">0</b>
              </p>
            </section>
          )}

          {stamped && <Survey onShake={onShake} />}

          {official && data.username && !posted && (
            <input
              className="w-full rounded-lg border-2 border-[#d6b35a]/60 bg-white px-3 py-2.5 text-[15px] text-[#11161f] placeholder:text-[#5b6577]"
              maxLength={140}
              placeholder="Add a note to your letter (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          )}
          <div className="grid grid-cols-2 gap-2.5">
            {official && data.username ? (
              <button
                className="cta cta-gold text-[14px]"
                disabled={posted}
                onClick={() => void letter()}
              >
                {posted ? 'Posted ✓' : '💬 Post my letter'}
              </button>
            ) : (
              <button className="cta cta-gold text-[14px]" onClick={onPractice}>
                🔁 Practice again
              </button>
            )}
            <button className="cta cta-ghost text-[14px]" onClick={share}>
              📤 Share
            </button>
          </div>
          {official && data.username && (
            <button
              className="cta cta-ghost w-full text-[14px]"
              onClick={onPractice}
            >
              🔁 Practice again (doesn't count, unlocks stamps)
            </button>
          )}
          {data.username && (
            <label className="flex items-center justify-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={profile.flair === true}
                disabled={flairBusy}
                onChange={(e) => void toggleFlair(e.target.checked)}
              />
              Show my record as user flair (e.g. 🛂 Denied ×{Math.max(profile.denied, 1)})
            </label>
          )}
          {!data.username && (
            <p className="text-sm text-center font-bold">
              Log in to Reddit to keep your streak and stamps.
            </p>
          )}
          <p className="text-center text-[12px] opacity-75">
            Next officer arrives in <b>{formatCountdown(countdown)}</b>
          </p>
        </>
      )}

      {tab === 'today' && (
        <>
          <section className="sheet px-4 py-4 flex flex-col gap-2">
            <Letterhead
              title="Window 3 · Daily Report"
              sub={dateLabelFor(c.day)}
            />
            <div className="grid grid-cols-2 gap-3 mt-1">
              <div>
                <div className="label">Applicants</div>
                <div className="doc-title text-[28px]">{stats.plays}</div>
              </div>
              <div>
                <div className="label">Approved</div>
                <div className="doc-title text-[28px] text-[#1f7a3a]">
                  {pct(stats.approved, stats.plays)}%
                </div>
              </div>
            </div>
            {stats.perfect > 0 && (
              <div className="field">
                <div className="label">Perfect interviews</div>
                <div className="text-[14px]">
                  <b>{stats.perfect}</b> answered everything right ·{' '}
                  <b className="text-[#b3263a]">
                    {stats.robbed} refused anyway
                  </b>
                </div>
              </div>
            )}
            {trap && trap.share > 0 && (
              <div className="field">
                <div className="label">Biggest trap answer</div>
                <div className="text-[14px]">
                  “{trap.text}” · picked by{' '}
                  <b>{Math.round(trap.share * 100)}%</b>
                </div>
              </div>
            )}
            {stats.approvers.length > 0 && (
              <div className="field">
                <div className="label">Got through</div>
                <div className="text-[14px]">
                  {stats.approvers.map((u) => `u/${u}`).join(', ')}
                  {stats.approved > stats.approvers.length
                    ? ` +${stats.approved - stats.approvers.length}`
                    : ''}
                </div>
              </div>
            )}
          </section>

          {data.username && (
            <section className="sheet px-4 py-4 flex flex-col gap-2">
              <label htmlFor="proposal" className="doc-title text-[17px]">
                ✍️ Write tomorrow's rejection reason
              </label>
              <p className="text-[12.5px] text-[var(--label)] -mt-1">
                Posted as a comment from your account. The top-voted one is pinned on tomorrow's
                interview.
              </p>
              <input
                id="proposal"
                className="border-[1.5px] border-[var(--form-line)] rounded px-2.5 py-2.5 bg-white text-[15px] mono"
                maxLength={120}
                placeholder="Applicant's sandwich looked nervous."
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
              />
              <button
                className="cta cta-paper text-[14px]"
                disabled={proposing || proposal.trim().length < 8}
                onClick={() => void propose()}
              >
                💬 Comment my proposal
              </button>
            </section>
          )}
        </>
      )}

      {tab === 'passport' && (
        <section className="sheet px-4 py-4">
          <Letterhead title="Your Passport" sub={applicant(data.username)} />
          <div className="grid grid-cols-4 gap-2 text-center mt-3">
            {(
              [
                ['🔥', profile.streak, 'streak'],
                ['🛂', profile.denied, 'denied'],
                ['✅', profile.approvedCount, 'approved'],
                ['📮', got, 'stamps'],
              ] as [string, number, string][]
            ).map(([icon, n, label]) => (
              <div
                key={label}
                className="border border-[var(--form-line)] rounded py-2"
              >
                <div className="text-lg leading-none">{icon}</div>
                <div className="font-bold text-lg leading-tight">{n}</div>
                <div className="label !text-[12px]">{label}</div>
              </div>
            ))}
          </div>
          <div className="label mt-4 mb-1.5">
            🏆 Legendary refusals · {legends}/{LEGENDARY_KEYS.length}
          </div>
          <ul className="flex flex-col gap-1.5">
            {LEGENDARY_KEYS.map((k) =>
              owned.has(k) ? (
                <li
                  key={k}
                  className="legend-row rounded px-2 py-1.5 text-[13px] font-bold"
                >
                  🏆 {reasonForKey(k)}
                </li>
              ) : (
                <li
                  key={k}
                  className="border border-dashed border-[#c89b2a] text-[#8a6a1c] rounded px-2 py-1.5 text-[13px]"
                >
                  🔒 Legendary. Only a perfect interview can unlock it.
                </li>
              )
            )}
          </ul>
          <p className="text-[12.5px] text-[var(--label)] mt-3">
            {got}/{COLLECTION.length + LEGENDARY_KEYS.length} stamps collected.
            Practice runs and appeals count.
          </p>
          <ul className="flex flex-col gap-1.5 mt-2">
            {[...COLLECTION]
              .sort((x, y) => Number(owned.has(y)) - Number(owned.has(x)))
              .slice(0, Math.max(12, got + 6))
              .map((k) =>
                owned.has(k) ? (
                  <li
                    key={k}
                    className="border-2 border-[#b3263a] text-[#b3263a] rounded px-2 py-1.5 text-[13px] font-bold"
                  >
                    {k.startsWith('appeal:') ? '⚖️' : '🛂'} {reasonForKey(k)}
                  </li>
                ) : (
                  <li
                    key={k}
                    className="border border-dashed border-[var(--form-line)] text-[var(--label)] rounded px-2 py-1.5 text-[13px]"
                  >
                    ??? Not refused for this yet.
                  </li>
                )
              )}
          </ul>
        </section>
      )}

      <p className="text-center text-[12px] opacity-60">
        Parody game. Not affiliated with any government. Not legal advice. Real
        visa info: travel.state.gov
      </p>
    </Page>
  );
};

// ---------------------------------------------------------------------------

export const App = () => {
  const [phase, setPhase] = useState<Phase>('loading');
  const [data, setData] = useState<InitResponse | null>(null);
  const [mode, setMode] = useState<Mode>('official');
  const [result, setResult] = useState<PlayerResult | null>(null);
  const [stats, setStats] = useState<DayStats | null>(null);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [stamped, setStamped] = useState(false);
  const [newStamp, setNewStamp] = useState(false);
  const [shake, setShake] = useState(false);
  const [round, setRound] = useState(0);
  const [bigStamp, setBigStamp] = useState(false);
  /** Twist reveal: 0 = APPROVED shown, 1 = officer pauses, 2 = DENIED lands. */
  const [twistStage, setTwistStage] = useState(0);
  const [visaCode, setVisaCode] = useState<string | null>(null);
  /** Where the photo booth goes when done: back to the notice, or on to the queue. */
  const [photoNext, setPhotoNext] = useState<'intro' | 'waiting'>('waiting');

  useEffect(() => {
    fetchInit()
      .then((d) => {
        setData(d);
        setStats(d.stats);
        setProfile(d.profile);
        setVisaCode(d.result?.visa ?? featuredVisaFor(d.day).code);
        if (d.result) {
          setResult(d.result);
          setStamped(true);
          setPhase('result');
        } else {
          setPhase('intro');
        }
      })
      .catch(() => setPhase('error'));
  }, []);

  const featured = data ? featuredVisaFor(data.day).code : '';
  const toInterview = useCallback(() => {
    setPhase((p) => (p === 'waiting' ? 'interview' : p));
    window.scrollTo({ top: 0 });
  }, []);
  // During an interview or on a fresh notice: the chosen visa. On the result: the visa of that result.
  const activeVisa =
    phase === 'result' && result?.visa ? result.visa : visaCode;
  const c = useMemo(
    () => (data ? caseForDay(data.day, activeVisa) : null),
    [data, activeVisa]
  );

  const finish = useCallback(
    async (keys: string[]) => {
      if (!data || !c) return;
      setPhase('stamping');
      setStamped(false);
      let res: PlayerResult;
      let gotNew = false;
      const drama = new Promise((r) => window.setTimeout(r, 900));
      try {
        if (mode === 'official') {
          const r = await submitOfficial(data.day, keys, c.visa.code);
          res = r.result;
          gotNew = r.newStamp;
          setStats(r.stats);
          setProfile(r.profile);
        } else {
          const v = judge(c, keys, practiceSalt(data.username, keys))!;
          res = { day: data.day, keys, visa: c.visa.code, ...v };
          const r = await submitPractice(data.day, keys, c.visa.code).catch(
            () => null
          );
          if (r) {
            gotNew = r.newStamp;
            setProfile(r.profile);
          }
        }
      } catch {
        const v = judge(c, keys)!;
        res = { day: data.day, keys, visa: c.visa.code, ...v };
        showToast('Embassy servers are on a coffee break. Result not saved.');
      }
      await drama;
      setResult(res);
      setNewStamp(gotNew);
      setPhase('result');
      window.scrollTo({ top: 0 });
      setBigStamp(true);
      setTwistStage(0);
      const slam = (at: number, sound: () => void) =>
        window.setTimeout(() => {
          setShake(true);
          playStamp();
          sound();
          window.setTimeout(() => setShake(false), 340);
        }, at);
      if (res.twist) {
        // Perfect interview: APPROVED lands... the officer pauses... DENIED on top.
        slam(380, () => window.setTimeout(playApproved, 250));
        window.setTimeout(() => setTwistStage(1), 1500);
        window.setTimeout(() => setTwistStage(2), 2400);
        slam(2400, () => undefined);
        window.setTimeout(() => {
          setBigStamp(false);
          setStamped(true);
        }, 4300);
      } else {
        slam(380, () =>
          res.approved ? window.setTimeout(playApproved, 250) : undefined
        );
        window.setTimeout(() => {
          setBigStamp(false);
          setStamped(true);
        }, 1700);
      }
    },
    [c, data, mode]
  );

  if (phase === 'loading' || !c) {
    return (
      <div className="desk flex flex-col items-center justify-center gap-3">
        {phase === 'error' ? (
          <p className="sheet px-4 py-3 font-bold">
            The embassy is closed. Please reload.
          </p>
        ) : (
          <p className="font-bold animate-pulse">Taking a number… 🎫</p>
        )}
      </div>
    );
  }

  return (
    <div className={`desk ${shake ? 'screen-shake' : ''}`}>
      <TopBar
        phase={phase}
        practice={mode === 'practice' && phase === 'interview'}
      />
      {phase === 'intro' && data && (
        <Notice
          data={data}
          c={c}
          practice={mode === 'practice'}
          featured={featured}
          onPick={setVisaCode}
          photo={decodeLook(profile?.photo)}
          onPhoto={() => {
            setPhotoNext('intro');
            setPhase('photo');
            window.scrollTo({ top: 0 });
          }}
          onStart={() => {
            setRound((r) => r + 1);
            // Real interview: photo booth (first time only), then the waiting room.
            // Practice skips both.
            const next =
              mode === 'official' ? 'waiting' : ('interview' as const);
            if (mode === 'official' && !decodeLook(profile?.photo)) {
              setPhotoNext('waiting');
              setPhase('photo');
            } else {
              setPhase(next);
            }
            window.scrollTo({ top: 0 });
          }}
        />
      )}
      {phase === 'photo' && (
        <PhotoBooth
          officer={c.officer}
          initial={decodeLook(profile?.photo)}
          onDone={(look) => {
            const enc = encodeLook(look);
            setProfile((p) => (p ? { ...p, photo: enc } : p));
            void savePhoto(enc).catch(() => undefined);
            setPhase(photoNext);
            window.scrollTo({ top: 0 });
          }}
        />
      )}
      {phase === 'waiting' && <WaitingRoom c={c} onDone={toInterview} />}
      {phase === 'interview' && (
        <Interview
          key={round}
          c={c}
          mode={mode}
          seed={round}
          onDone={(k) => void finish(k)}
        />
      )}
      {phase === 'stamping' && (
        <Page>
          <Booth officer={c.officer} mood="stamp" />
          <p className="font-bold animate-pulse text-center">
            *{c.officer.name} reaches for the stamp*
          </p>
        </Page>
      )}
      {bigStamp && result && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-black/80 px-4"
          aria-live="assertive"
        >
          <div className="relative">
            <span
              className="splat"
              style={{ top: '-30px', left: '-24px', width: 70, height: 70 }}
            />
            <span
              className="splat"
              style={{ bottom: '-26px', right: '-10px', width: 46, height: 46 }}
            />
            <span
              className="splat"
              style={{ top: '10px', right: '-40px', width: 22, height: 22 }}
            />
            {result.twist ? (
              <div className="relative">
                <div className="stamp big-slam text-[64px] sm:text-[84px] bg-[#fdfcf8] px-6 stamp-approved">
                  Approved
                </div>
                {twistStage === 2 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="stamp big-slam text-[64px] sm:text-[84px] bg-[#fdfcf8] px-6 stamp-denied">
                      Denied
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                className={`stamp big-slam text-[64px] sm:text-[84px] bg-[#fdfcf8] px-6 ${result.approved ? 'stamp-approved' : 'stamp-denied'}`}
              >
                {result.approved ? 'Approved' : 'Denied'}
              </div>
            )}
            <div className="pop-in text-center text-white font-black tracking-widest mt-4 text-lg [animation-delay:400ms]">
              {result.twist
                ? twistStage === 0
                  ? 'PERFECT INTERVIEW'
                  : twistStage === 1
                    ? '…wait.'
                    : result.legendary
                      ? '🏆 LEGENDARY REFUSAL 🏆'
                      : `REFUSED ANYWAY · INA §${result.section ?? c.visa.section}`
                : result.approved
                  ? `${c.visa.code} VISA ISSUED`
                  : `INA §${result.section ?? c.visa.section}`}
            </div>
          </div>
          <p className="pop-in text-white text-lg font-bold text-center max-w-[340px] [animation-delay:500ms]">
            {result.twist && twistStage < 2
              ? `${c.officer.name}: “${twistStage === 0 ? c.officer.approve : '*stares at the stamp drawer*'}”`
              : `${c.officer.name}: “${
                  result.twist
                    ? TWIST_LINES[result.sus % TWIST_LINES.length]
                    : result.approved
                      ? c.officer.approve
                      : c.officer.deny
                }”`}
          </p>
        </div>
      )}
      {phase === 'result' && data && result && stats && profile && (
        <Result
          data={data}
          c={c}
          result={result}
          stats={stats}
          profile={profile}
          mode={mode}
          stamped={stamped}
          newStamp={newStamp}
          onProfile={setProfile}
          onShake={() => {
            setShake(true);
            window.setTimeout(() => setShake(false), 340);
          }}
          onPractice={() => {
            // Practice: back to the visa picker, any class.
            setMode('practice');
            setPhase('intro');
            window.scrollTo({ top: 0 });
          }}
        />
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
