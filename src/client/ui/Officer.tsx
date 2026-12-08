import type { Officer } from '../../shared/content';

export type Mood = 'neutral' | 'like' | 'sus1' | 'sus2' | 'sus3' | 'stamp';

type Props = { officer: Officer; mood: Mood; size?: number };

const brows: Record<Mood, { l: string; r: string }> = {
  neutral: { l: 'M68 76 L92 76', r: 'M108 76 L132 76' },
  like: { l: 'M68 74 Q80 68 92 72', r: 'M108 72 Q120 68 132 74' },
  sus1: { l: 'M68 76 L92 76', r: 'M108 70 L132 64' },
  sus2: { l: 'M68 72 L92 78', r: 'M108 78 L132 72' },
  sus3: { l: 'M66 68 L94 82', r: 'M106 82 L134 68' },
  stamp: { l: 'M66 68 L94 82', r: 'M106 82 L134 68' },
};

const mouths: Record<Mood, string> = {
  neutral: 'M88 128 L112 128',
  like: 'M86 125 Q100 136 114 125',
  sus1: 'M88 129 L112 127',
  sus2: 'M88 130 Q100 126 112 130',
  sus3: 'M86 132 Q100 122 114 132',
  stamp: 'M84 131 Q100 120 116 131',
};

export const OfficerFace = ({ officer, mood, size = 180 }: Props) => {
  const { skin, hair, mustache, glasses, bald } = officer.look;
  const ink = '#1b1b1f';
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`${officer.name}, looking ${mood === 'like' ? 'pleased' : mood === 'neutral' ? 'neutral' : 'suspicious'}`}
      className={
        mood === 'sus3' || mood === 'stamp' ? 'officer-shake' : undefined
      }
    >
      {/* uniform */}
      <path
        d="M30 200 Q36 160 70 152 L130 152 Q164 160 170 200 Z"
        fill="#23365f"
      />
      <path d="M78 152 L100 178 L122 152 Z" fill="#f3f1ea" />
      <path d="M94 160 L100 196 L106 160 Z" fill="#7d1d1d" />
      <circle
        cx="140"
        cy="176"
        r="7"
        fill="#d8b34a"
        stroke="#8a6d1f"
        strokeWidth="2"
      />
      {/* neck */}
      <rect x="86" y="132" width="28" height="24" fill={skin} />
      {/* ears */}
      <ellipse cx="53" cy="96" rx="8" ry="12" fill={skin} />
      <ellipse cx="147" cy="96" rx="8" ry="12" fill={skin} />
      {/* head */}
      <ellipse cx="100" cy="92" rx="46" ry="52" fill={skin} />
      {/* hair */}
      {bald ? (
        <>
          <path d="M55 88 Q56 70 64 64 L62 92 Z" fill={hair} />
          <path d="M145 88 Q144 70 136 64 L138 92 Z" fill={hair} />
          <ellipse
            cx="86"
            cy="52"
            rx="14"
            ry="5"
            fill="#ffffff"
            opacity="0.35"
          />
        </>
      ) : (
        <path
          d="M54 92 Q50 40 100 36 Q152 38 147 92 Q140 62 118 58 Q100 66 76 58 Q60 66 54 92 Z"
          fill={hair}
        />
      )}
      {/* brows */}
      <path
        d={brows[mood].l}
        stroke={hair === '#d9d9d9' ? '#8a8a8a' : ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        style={{ transition: 'd 200ms' }}
      />
      <path
        d={brows[mood].r}
        stroke={hair === '#d9d9d9' ? '#8a8a8a' : ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        style={{ transition: 'd 200ms' }}
      />
      {/* eyes */}
      <ellipse
        cx="80"
        cy="92"
        rx="5"
        ry={mood === 'sus2' || mood === 'sus3' ? 3 : 5}
        fill={ink}
      />
      <ellipse
        cx="120"
        cy="92"
        rx="5"
        ry={mood === 'sus2' || mood === 'sus3' ? 3 : 5}
        fill={ink}
      />
      {glasses && (
        <g stroke={ink} strokeWidth="3" fill="#ffffff" fillOpacity="0.12">
          <rect x="64" y="80" width="32" height="24" rx="8" />
          <rect x="104" y="80" width="32" height="24" rx="8" />
          <path d="M96 90 L104 90" />
        </g>
      )}
      {/* nose */}
      <path
        d="M100 96 Q94 112 100 114 Q104 115 106 112"
        stroke={ink}
        strokeOpacity="0.45"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {mustache && (
        <path
          d="M78 122 Q90 112 100 118 Q110 112 122 122 Q110 124 100 121 Q90 124 78 122 Z"
          fill={hair === '#d9d9d9' ? '#9a9a9a' : hair}
        />
      )}
      <path
        d={mouths[mood]}
        stroke={ink}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {mood === 'like' && (
        <>
          <ellipse
            cx="72"
            cy="112"
            rx="8"
            ry="4"
            fill="#e0605a"
            opacity="0.35"
          />
          <ellipse
            cx="128"
            cy="112"
            rx="8"
            ry="4"
            fill="#e0605a"
            opacity="0.35"
          />
        </>
      )}
      {(mood === 'sus3' || mood === 'stamp') && (
        <path
          d="M150 56 q6 -10 2 -18 M160 64 q10 -6 10 -16"
          stroke="#c0261d"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
