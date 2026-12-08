import { useState } from 'react';
import type { Officer } from '../../shared/content';
import {
  EXTRAS,
  EYES,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTHS,
  SKINS,
  photoVerdict,
  randomLook,
} from '../../shared/photo';
import type { Look } from '../../shared/photo';
import { playScribble, playStamp } from '../lib/sound';
import { ApplicantFace } from './Applicant';
import { Stamp } from './Docs';
import { OfficerFace } from './Officer';

type Verdict = { ok: boolean; text: string };

const Chips = ({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly string[];
  value: number;
  onPick: (i: number) => void;
}) => (
  <div>
    <div className="label mb-1">{label}</div>
    <div
      className="flex flex-wrap gap-1.5"
      role="radiogroup"
      aria-label={label}
    >
      {options.map((o, i) => (
        <button
          key={o}
          role="radio"
          aria-checked={value === i}
          className={`arg-chip !py-1 ${value === i ? 'on' : ''}`}
          onClick={() => onPick(i)}
        >
          {o}
        </button>
      ))}
    </div>
  </div>
);

const Swatches = ({
  label,
  colors,
  value,
  onPick,
}: {
  label: string;
  colors: readonly string[];
  value: number;
  onPick: (i: number) => void;
}) => (
  <div>
    <div className="label mb-1">{label}</div>
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {colors.map((c, i) => (
        <button
          key={c}
          role="radio"
          aria-checked={value === i}
          aria-label={`${label} ${i + 1}`}
          className={`swatch ${value === i ? 'on' : ''}`}
          style={{ background: c }}
          onClick={() => onPick(i)}
        />
      ))}
    </div>
  </div>
);

/**
 * Build your passport photo. The officer rejects the first two tries
 * (for reasons that react to the photo) and reluctantly accepts the third.
 */
export const PhotoBooth = ({
  officer,
  initial,
  onDone,
}: {
  officer: Officer;
  initial: Look | null;
  onDone: (look: Look) => void;
}) => {
  const [look, setLook] = useState<Look>(() => initial ?? randomLook());
  const [attempt, setAttempt] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [flash, setFlash] = useState(0);
  const [busy, setBusy] = useState(false);
  const accepted = verdict?.ok === true;

  const set = (patch: Partial<Look>) => {
    if (accepted || busy) return;
    setVerdict(null);
    setLook((l) => ({ ...l, ...patch }));
  };

  const shoot = () => {
    if (busy) return;
    setBusy(true);
    setVerdict(null);
    setFlash((f) => f + 1);
    playScribble(0);
    window.setTimeout(() => {
      const v = photoVerdict(
        look,
        attempt,
        used,
        Math.floor(Math.random() * 100)
      );
      setVerdict(v);
      if (!v.ok) setUsed([...used, v.text]);
      setAttempt(attempt + 1);
      setBusy(false);
      playStamp();
    }, 900);
  };

  return (
    <main className="w-full max-w-[440px] mx-auto px-4 pt-4 pb-10 flex flex-col gap-4">
      <div className="text-center pop-in">
        <div className="label !text-[#d6b35a]">Before your interview</div>
        <h1 className="brand text-[26px] leading-tight mt-1">
          Passport photo booth
        </h1>
        <p className="text-[13px] opacity-80 mt-1">
          Photos must meet 37 requirements. The officer will find a 38th.
        </p>
      </div>

      <section className="sheet px-4 pt-4 pb-4 flex flex-col items-center">
        <div className="photo-frame">
          {flash > 0 && <div key={flash} className="flash" aria-hidden />}
          <div className="photo-guide" aria-hidden />
          <ApplicantFace look={look} size={176} />
          <div className="photo-size">2 in × 2 in</div>
          {verdict && (
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <Stamp
                kind={verdict.ok ? 'approved' : 'denied'}
                rot={verdict.ok ? -8 : -14}
                className="slam text-[20px] bg-[#fdfcf8]/70"
              >
                {verdict.ok ? 'Accepted' : 'Rejected'}
              </Stamp>
            </div>
          )}
        </div>

        <div className="mono text-[11.5px] mt-2 text-[var(--label)]">
          Attempt {Math.max(1, attempt + (verdict ? 0 : 1))} · Photos rejected:{' '}
          {used.length}
        </div>

        {verdict && (
          <div className="flex items-start gap-2 mt-3 w-full pop-in">
            <div className="shrink-0 rounded-full overflow-hidden border-2 border-[#11161f] bg-[#cfdbe2] w-[46px] h-[46px] grid place-items-end">
              <OfficerFace
                officer={officer}
                mood={verdict.ok ? 'neutral' : 'sus2'}
                size={46}
              />
            </div>
            <div className="bubble-left text-[#11161f] px-3 py-2 text-[14px] font-bold leading-snug flex-1">
              {verdict.text}
            </div>
          </div>
        )}
      </section>

      {!accepted && (
        <section className="sheet px-4 py-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="doc-title text-[16px]">Adjust your face</div>
            <button
              className="arg-chip"
              onClick={() => set(randomLook())}
              disabled={busy}
            >
              🎲 Random
            </button>
          </div>
          <Swatches
            label="Skin"
            colors={SKINS}
            value={look.skin}
            onPick={(skin) => set({ skin })}
          />
          <Chips
            label="Hair"
            options={HAIR_STYLES}
            value={look.hair}
            onPick={(hair) => set({ hair })}
          />
          {HAIR_STYLES[look.hair] !== 'Bald' && (
            <Swatches
              label="Hair colour"
              colors={HAIR_COLORS}
              value={look.hairColor}
              onPick={(hairColor) => set({ hairColor })}
            />
          )}
          <Chips
            label="Eyes"
            options={EYES}
            value={look.eyes}
            onPick={(eyes) => set({ eyes })}
          />
          <Chips
            label="Mouth"
            options={MOUTHS}
            value={look.mouth}
            onPick={(mouth) => set({ mouth })}
          />
          <Chips
            label="Extra"
            options={EXTRAS}
            value={look.extra}
            onPick={(extra) => set({ extra })}
          />
        </section>
      )}

      {accepted ? (
        <button
          className="cta cta-red pulse w-full"
          onClick={() => onDone(look)}
        >
          Photo on file · Continue →
        </button>
      ) : (
        <button className="cta cta-red w-full" disabled={busy} onClick={shoot}>
          {busy
            ? '📸 Hold still…'
            : attempt === 0
              ? '📸 Take my photo'
              : `📸 Retake (attempt ${attempt + 1})`}
        </button>
      )}
    </main>
  );
};
