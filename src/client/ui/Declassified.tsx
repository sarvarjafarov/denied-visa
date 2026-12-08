import { useState } from 'react';
import { effectiveSus, hash } from '../../shared/content';
import type { DailyCase } from '../../shared/content';
import type { PlayerResult } from '../../shared/api';
import { CLOSING_NOTES, NOTES, OPENING_NOTES } from '../../shared/notes';
import type { NoteBucket } from '../../shared/notes';
import { playScribble } from '../lib/sound';

const pick = <T,>(list: readonly T[], seed: string): T =>
  list[hash(seed) % list.length]!;

type Line = { label: string; quote?: string; note: string };

const linesFor = (c: DailyCase, result: PlayerResult): Line[] => {
  const seed = `${c.day}|${c.visa.code}|${result.keys.join(',')}`;
  const lines: Line[] = [
    { label: 'Arrival', note: pick(OPENING_NOTES, `open|${seed}`) },
  ];
  result.keys.forEach((key, i) => {
    const ans = c.questions[i]?.answers.find((a) => a.key === key);
    if (!ans) return;
    const v = effectiveSus(ans, c.officer);
    const bucket: NoteBucket =
      ans.tag === c.officer.likes
        ? 'like'
        : v === 0
          ? '0'
          : v === 1
            ? '1'
            : v <= 3
              ? '2'
              : '4';
    lines.push({
      label: `Q${i + 1}`,
      quote: ans.text,
      note: pick(NOTES[bucket], `${i}|${key}|${seed}`),
    });
  });
  const culprit = result.culpritKey
    ? result.keys.indexOf(result.culpritKey)
    : -1;
  const closing = result.approved
    ? pick(CLOSING_NOTES.approved, `close|${seed}`)
    : result.twist
      ? pick(CLOSING_NOTES.twist, `close|${seed}`)
      : pick(CLOSING_NOTES.denied, `close|${seed}`).replace(
          '{q}',
          String(culprit >= 0 ? culprit + 1 : 1)
        );
  lines.push({ label: 'Final', note: closing });
  return lines;
};

/** The officer's private notes, under black bars. Tap a bar to declassify it. */
export const Declassified = ({
  c,
  result,
}: {
  c: DailyCase;
  result: PlayerResult;
}) => {
  const lines = linesFor(c, result);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const reveal = (i: number) => {
    if (open.has(i)) return;
    playScribble(1);
    setOpen(new Set(open).add(i));
  };
  const all = open.size === lines.length;
  return (
    <section className="sheet classified px-4 pt-3.5 pb-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="classified-tag">Top secret · Declassified</div>
          <div className="doc-title text-[17px] mt-1">
            {c.officer.name}'s private notes
          </div>
          <div className="text-[11px] text-[var(--label)]">
            Released under the Freedom of Gossip Act
          </div>
        </div>
        <div className="mono text-[11px] font-bold text-right shrink-0">
          {open.size}/{lines.length}
          <br />
          revealed
        </div>
      </div>
      {!all && (
        <p className="text-[12.5px] font-bold mt-2">
          👆 Tap the black bars to read what the officer really thought.
        </p>
      )}
      <ol className="mt-2 flex flex-col gap-2">
        {lines.map((l, i) => (
          <li key={i} className="text-[13.5px] leading-snug">
            <div className="flex gap-2">
              <span className="mono font-bold text-[11.5px] w-[44px] shrink-0 pt-0.5">
                {l.label}
              </span>
              <div className="min-w-0 flex-1">
                {l.quote && (
                  <div className="text-[12px] text-[var(--label)] truncate">
                    You: “{l.quote}”
                  </div>
                )}
                <button
                  className={`redact ${open.has(i) ? 'open' : ''}`}
                  onClick={() => reveal(i)}
                  aria-label={open.has(i) ? l.note : `Reveal note ${l.label}`}
                  aria-expanded={open.has(i)}
                >
                  <span className="hand">{l.note}</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {!all && (
        <button
          className="text-[12px] underline mt-2 cursor-pointer"
          onClick={() => {
            playScribble(2);
            setOpen(new Set(lines.map((_, i) => i)));
          }}
        >
          Declassify everything
        </button>
      )}
    </section>
  );
};
