import {
  EXTRAS,
  EYES,
  HAIR_COLORS,
  HAIR_STYLES,
  MOUTHS,
  SKINS,
} from '../../shared/photo';
import type { Look } from '../../shared/photo';

const ink = '#1b1b1f';

/** The player's passport photo, drawn like the officers. */
export const ApplicantFace = ({
  look,
  size = 160,
}: {
  look: Look;
  size?: number;
}) => {
  const skin = SKINS[look.skin]!;
  const hair = HAIR_COLORS[look.hairColor]!;
  const style = HAIR_STYLES[look.hair];
  const eyes = EYES[look.eyes];
  const mouth = MOUTHS[look.mouth];
  const extra = EXTRAS[look.extra];
  const brow = hair === '#d9d9d9' ? '#8a8a8a' : ink;
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label="Your passport photo"
    >
      {/* long hair goes behind the head */}
      {style === 'Long' && (
        <path
          d="M50 96 Q44 36 100 32 Q156 36 150 96 L156 158 Q132 150 128 128 L72 128 Q68 150 44 158 Z"
          fill={hair}
        />
      )}
      {style === 'Bun' && <circle cx="100" cy="30" r="17" fill={hair} />}
      {/* shirt */}
      <path
        d="M30 200 Q36 160 70 152 L130 152 Q164 160 170 200 Z"
        fill="#6b7f99"
      />
      <path d="M84 152 Q100 168 116 152 Z" fill={skin} />
      {/* neck */}
      <rect x="86" y="132" width="28" height="24" fill={skin} />
      {/* ears */}
      <ellipse cx="53" cy="96" rx="8" ry="12" fill={skin} />
      <ellipse cx="147" cy="96" rx="8" ry="12" fill={skin} />
      {/* head */}
      <ellipse cx="100" cy="92" rx="46" ry="52" fill={skin} />

      {/* hair on top */}
      {(style === 'Short' || style === 'Long' || style === 'Bun') && (
        <path
          d="M54 92 Q50 40 100 36 Q152 38 147 92 Q140 62 118 58 Q100 66 76 58 Q60 66 54 92 Z"
          fill={hair}
        />
      )}
      {style === 'Curly' &&
        [
          [56, 82],
          [58, 62],
          [70, 46],
          [88, 38],
          [108, 37],
          [126, 43],
          [140, 58],
          [145, 80],
          [80, 54],
          [100, 50],
          [120, 54],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="13" fill={hair} />
        ))}
      {style === 'Mohawk' && (
        <path
          d="M88 54 L84 4 L96 16 L100 0 L106 16 L118 6 L112 54 Z"
          fill={hair}
        />
      )}
      {style === 'Bald' && (
        <ellipse cx="86" cy="52" rx="14" ry="5" fill="#ffffff" opacity="0.35" />
      )}

      {/* brows */}
      <path
        d="M68 76 L92 76 M108 76 L132 76"
        stroke={brow}
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* eyes */}
      {eyes === 'Normal' && (
        <g fill={ink}>
          <ellipse cx="80" cy="92" rx="5" ry="5" />
          <ellipse cx="120" cy="92" rx="5" ry="5" />
        </g>
      )}
      {eyes === 'Sleepy' && (
        <g>
          <ellipse cx="80" cy="94" rx="6" ry="3" fill={ink} />
          <ellipse cx="120" cy="94" rx="6" ry="3" fill={ink} />
          <path
            d="M72 91 L88 91 M112 91 L128 91"
            stroke={skin}
            strokeWidth="4"
          />
          <path
            d="M72 92 L88 92 M112 92 L128 92"
            stroke={ink}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
      {eyes === 'Wide' && (
        <g>
          <circle
            cx="80"
            cy="92"
            r="10"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <circle
            cx="120"
            cy="92"
            r="10"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="80" cy="92" r="4" fill={ink} />
          <circle cx="120" cy="92" r="4" fill={ink} />
        </g>
      )}
      {eyes === 'Side-eye' && (
        <g>
          <ellipse
            cx="80"
            cy="92"
            rx="9"
            ry="6"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <ellipse
            cx="120"
            cy="92"
            rx="9"
            ry="6"
            fill="#fff"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="85" cy="92" r="4" fill={ink} />
          <circle cx="125" cy="92" r="4" fill={ink} />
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

      {extra === 'Moustache' && (
        <path
          d="M74 122 Q90 108 100 117 Q110 108 126 122 Q112 126 100 120 Q88 126 74 122 Z"
          fill={hair === '#d9d9d9' ? '#9a9a9a' : hair}
        />
      )}

      {/* mouth */}
      {mouth === 'Neutral' && (
        <path
          d="M88 128 L112 128"
          stroke={ink}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}
      {mouth === 'Smile' && (
        <path
          d="M86 125 Q100 136 114 125"
          stroke={ink}
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {mouth === 'Big grin' && (
        <g>
          <path
            d="M82 122 Q100 146 118 122 Z"
            fill="#fff"
            stroke={ink}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path d="M84 126 L116 126" stroke={ink} strokeWidth="1.5" />
        </g>
      )}
      {mouth === 'Shocked' && (
        <ellipse cx="100" cy="129" rx="7" ry="9" fill={ink} />
      )}

      {extra === 'Glasses' && (
        <g stroke={ink} strokeWidth="3" fill="#ffffff" fillOpacity="0.12">
          <rect x="64" y="80" width="32" height="24" rx="8" />
          <rect x="104" y="80" width="32" height="24" rx="8" />
          <path d="M96 90 L104 90" />
        </g>
      )}
      {extra === 'Sunglasses' && (
        <g fill={ink}>
          <rect x="62" y="82" width="34" height="20" rx="6" />
          <rect x="104" y="82" width="34" height="20" rx="6" />
          <path d="M96 88 L104 88" stroke={ink} strokeWidth="3" />
          <path
            d="M68 86 L76 86"
            stroke="#fff"
            strokeOpacity="0.5"
            strokeWidth="2"
          />
        </g>
      )}
      {extra === 'Top hat' && (
        <g>
          <rect x="68" y="0" width="64" height="48" rx="3" fill={ink} />
          <rect x="68" y="34" width="64" height="9" fill="#c0261d" />
          <rect x="48" y="44" width="104" height="10" rx="5" fill={ink} />
        </g>
      )}
    </svg>
  );
};
