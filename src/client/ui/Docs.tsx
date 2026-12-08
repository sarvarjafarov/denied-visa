import type { ReactNode } from 'react';
import { EPOCH_UTC } from '../../shared/content';
import type { DailyCase } from '../../shared/content';

const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

/** Visa-style date, e.g. 08DEC2026. */
export const visaDate = (day: number, plusYears = 0): string => {
  const d = new Date(EPOCH_UTC + (day - 1) * 86_400_000);
  return `${String(d.getUTCDate()).padStart(2, '0')}${MONTHS[d.getUTCMonth()]}${d.getUTCFullYear() + plusYears}`;
};

const mrzName = (username: string | null) =>
  (username ?? 'APPLICANT').toUpperCase().replace(/[^A-Z0-9]/g, '<');

const pad = (s: string, n: number) => (s + '<'.repeat(n)).slice(0, n);

export const controlNo = (day: number) =>
  `2026${String(340000 + ((day * 7919) % 99999)).padStart(6, '0')}`;

export type FoilStatus = 'pending' | 'denied' | 'approved';

export const Stamp = ({
  kind,
  children,
  className = '',
  rot = -12,
}: {
  kind: 'denied' | 'approved' | 'pending';
  children: ReactNode;
  className?: string;
  rot?: number;
}) => (
  <div
    className={`stamp ${kind === 'approved' ? 'stamp-approved' : kind === 'denied' ? 'stamp-denied' : ''} ${className}`}
    style={{
      transform: `rotate(${rot}deg)`,
      ['--rot' as string]: `${rot}deg`,
      ...(kind === 'pending' ? { color: '#1f3a6e' } : {}),
    }}
  >
    {children}
  </div>
);

/** A parody U.S. visa foil: the thing every applicant is after. */
export const VisaFoil = ({
  c,
  username,
  status,
  photo,
  annotation,
}: {
  c: DailyCase;
  username: string | null;
  status: FoilStatus;
  photo: ReactNode;
  annotation: string;
}) => {
  const name = username ? `u/${username}` : 'YOU';
  return (
    <div className="foil w-full max-w-[380px] px-3 pt-2.5 pb-2">
      <div className="flex items-baseline justify-between">
        <span className="usa text-[11px]">UNITED STATES OF AMERICA</span>
        <span className="visa-word text-[20px] leading-none">VISA</span>
      </div>
      <div className="flex gap-2.5 mt-1.5">
        <div className="photo w-[74px] h-[92px] shrink-0 rounded-[2px]">
          {photo}
        </div>
        <div className="grid grid-cols-2 gap-x-2.5 gap-y-1 flex-1 min-w-0">
          <div>
            <div className="label">Issuing post</div>
            <div className="value text-[12px]">WINDOW 3</div>
          </div>
          <div>
            <div className="label">Control no.</div>
            <div className="value text-[12px]">{controlNo(c.day)}</div>
          </div>
          <div className="col-span-2 min-w-0">
            <div className="label">Surname, given name</div>
            <div className="value text-[13px] truncate">
              {name.toUpperCase()}
            </div>
          </div>
          <div>
            <div className="label">Visa type / class</div>
            <div className="value text-[12px]">
              R {c.visa.code.replace('/', '')}
            </div>
          </div>
          <div>
            <div className="label">Issue date</div>
            <div className="value text-[12px]">{visaDate(c.day)}</div>
          </div>
        </div>
      </div>
      <div className="mt-1.5">
        <div className="label">Annotation</div>
        <div className="value text-[12px] leading-snug line-clamp-2 pr-[118px]">
          {annotation}
        </div>
      </div>
      <div className="mrz mt-1.5">
        <div>{pad(`VNUSA${mrzName(username)}<<APPLICANT`, 44)}</div>
        <div>
          {pad(
            `${controlNo(c.day)}<${status === 'approved' ? 'ISSUED' : status === 'denied' ? 'REFUSED' : 'PENDING'}`,
            44
          )}
        </div>
      </div>
      <div className="stamp-overlay right-2 bottom-9">
        {status === 'pending' && (
          <Stamp kind="pending" rot={-10} className="text-[14px] text-center">
            Pending
            <br />
            interview
          </Stamp>
        )}
        {status === 'denied' && (
          <Stamp kind="denied" rot={-14} className="text-[24px]">
            Denied
          </Stamp>
        )}
        {status === 'approved' && (
          <Stamp kind="approved" rot={-10} className="text-[20px]">
            Approved
          </Stamp>
        )}
      </div>
    </div>
  );
};

export const Letterhead = ({ title, sub }: { title: string; sub?: string }) => (
  <div className="letterhead">
    <div className="emblem" aria-hidden>
      ★
    </div>
    <div className="org">
      <div className="text-[10px] tracking-[0.14em] uppercase font-bold">
        Consular Section · Window 3
      </div>
      <div className="doc-title text-[19px] leading-tight">{title}</div>
      {sub && (
        <div className="text-[10px] tracking-wider uppercase text-[var(--label)]">
          {sub}
        </div>
      )}
    </div>
  </div>
);
