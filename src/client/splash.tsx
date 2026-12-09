import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { requestExpandedMode } from '@devvit/web/client';
import {
  caseForDay,
  discretionLabel,
  TAG_EMOJI,
  TAG_LABEL,
  temperFor,
} from '../shared/content';
import type { InitResponse } from '../shared/api';
import { OfficerFace } from './ui/Officer';
import { fetchInit, formatCountdown, msUntilNextDay } from './lib/api';
import { VisaFoil } from './ui/Docs';
import { ApplicantFace } from './ui/Applicant';
import { decodeLook } from '../shared/photo';

export const Splash = () => {
  const [data, setData] = useState<InitResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetchInit()
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (!data) {
    return (
      <div className="desk splash-desk flex items-center justify-center">
        <p className="font-bold">
          {failed
            ? 'The embassy is closed. Please reload.'
            : 'Printing your visa…'}
        </p>
      </div>
    );
  }

  const c = caseForDay(data.day);
  const r = data.result;
  const st = data.stats;
  const temper = temperFor(data.day);
  const lvl = discretionLabel(temper);
  const open = (e: MouseEvent) => requestExpandedMode(e.nativeEvent, 'game');

  return (
    <div className="desk splash-desk flex flex-col items-center justify-center gap-3 px-4 py-4">
      <div className="text-center">
        <div className="brand text-[28px] leading-none">
          DENIED<span className="gold">.</span>
        </div>
        <div className="text-[12px] mt-1 opacity-80">
          {r
            ? `Interview #${c.day} · come back for tomorrow's officer`
            : 'Pick 1 of 8 real visa types. Pass 5 questions to get it stamped.'}
        </div>
      </div>

      <VisaFoil
        c={c}
        username={data.username}
        status={r ? (r.approved ? 'approved' : 'denied') : 'pending'}
        photo={
          decodeLook(data.profile.photo) ? (
            <ApplicantFace look={decodeLook(data.profile.photo)!} size={78} />
          ) : (
            <OfficerFace
              officer={c.officer}
              mood={r ? (r.approved ? 'like' : 'sus3') : 'neutral'}
              size={78}
            />
          )
        }
        annotation={`${c.officer.name} on duty · Window 3`}
      />

      <span className="mood-line">
        <span>
          {temper.emoji} {c.officer.name.replace(/^Officer /, '')}:{' '}
          {temper.label}
        </span>
        <span className={`lvl-${lvl}`}>· Discretion {lvl}</span>
      </span>

      {st.plays >= 3 ? (
        <div className="live-counter" aria-label="Today at Window 3">
          <div>
            <b>{st.plays}</b>
            <span>
              <i className="live-dot" />
              Applied
            </span>
          </div>
          <div>
            <b className="text-[#9fe0b0]">{st.approved}</b>
            <span>Approved</span>
          </div>
          <div>
            <b className="text-[#ff8f9c]">{st.robbed}</b>
            <span>Perfect &amp; denied</span>
          </div>
        </div>
      ) : null}

      {r ? (
        <>
          {r.twist && (
            <p className="text-[12px] font-bold text-center gold -mb-1">
              {r.legendary
                ? '🏆 LEGENDARY REFUSAL 🏆'
                : 'PERFECT INTERVIEW. DENIED ANYWAY.'}
            </p>
          )}
          <p className="splash-quote serif text-[15px] font-bold text-center max-w-[380px] leading-snug">
            “{r.reason}”
          </p>
          <button className="cta cta-gold w-full max-w-[380px]" onClick={open}>
            Open my letter
          </button>
          <p className="text-[12px] opacity-80">
            New officer in {formatCountdown(msUntilNextDay())}
          </p>
        </>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-1.5 -mt-0.5">
            <span className="chip chip-like">
              ❤️ {TAG_EMOJI[c.officer.likes]} {TAG_LABEL[c.officer.likes]}
            </span>
            <span className="chip chip-hate">
              🚫 {TAG_EMOJI[c.officer.hates]} {TAG_LABEL[c.officer.hates]}
            </span>
          </div>
          <button
            className="cta cta-red pulse w-full max-w-[380px]"
            onClick={open}
          >
            Start the interview →
          </button>
          <p className="text-[12px] opacity-80 text-center">
            {st.robbed > 0
              ? `Even perfect answers get refused. ${st.robbed} found out today.`
              : '8 visa types · 5 questions · 1 try a day'}
            {data.profile.streak > 0 ? ` · 🔥${data.profile.streak}` : ''}
          </p>
        </>
      )}
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
