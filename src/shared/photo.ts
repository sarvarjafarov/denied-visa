// Passport photo booth: the applicant builds a face, the officer rejects it.
// Jokes are about the photo rules and the officer only, never about how people look.

export const SKINS = ['#f6d7c3', '#e8b796', '#c98e66', '#9a6440', '#6b4128'];
export const HAIR_COLORS = [
  '#1b1b1f',
  '#5a3a22',
  '#b5793a',
  '#e3c16f',
  '#d9d9d9',
  '#c0368a',
];
export const HAIR_STYLES = [
  'Short',
  'Long',
  'Curly',
  'Bun',
  'Mohawk',
  'Bald',
] as const;
export const EYES = ['Normal', 'Sleepy', 'Wide', 'Side-eye'] as const;
export const MOUTHS = ['Neutral', 'Smile', 'Big grin', 'Shocked'] as const;
export const EXTRAS = [
  'None',
  'Glasses',
  'Sunglasses',
  'Moustache',
  'Top hat',
] as const;

export type Look = {
  skin: number;
  hair: number;
  hairColor: number;
  eyes: number;
  mouth: number;
  extra: number;
};

const SIZES = [
  SKINS.length,
  HAIR_STYLES.length,
  HAIR_COLORS.length,
  EYES.length,
  MOUTHS.length,
  EXTRAS.length,
];

export const DEFAULT_LOOK: Look = {
  skin: 1,
  hair: 0,
  hairColor: 1,
  eyes: 0,
  mouth: 0,
  extra: 0,
};

export const encodeLook = (l: Look): string =>
  [l.skin, l.hair, l.hairColor, l.eyes, l.mouth, l.extra].join('.');

/** Parses a saved photo; null if it isn't a valid one. */
export const decodeLook = (raw: unknown): Look | null => {
  if (typeof raw !== 'string') return null;
  const n = raw.split('.').map(Number);
  if (
    n.length !== 6 ||
    n.some((x, i) => !Number.isInteger(x) || x < 0 || x >= SIZES[i]!)
  )
    return null;
  const [skin, hair, hairColor, eyes, mouth, extra] = n as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  return { skin, hair, hairColor, eyes, mouth, extra };
};

export const randomLook = (rnd: () => number = Math.random): Look => {
  const r = (n: number) => Math.floor(rnd() * n);
  return {
    skin: r(SKINS.length),
    hair: r(HAIR_STYLES.length),
    hairColor: r(HAIR_COLORS.length),
    eyes: r(EYES.length),
    mouth: r(MOUTHS.length),
    extra: r(EXTRAS.length),
  };
};

/** Rejections that react to what's actually in the photo. */
const SPECIFIC: { when: (l: Look) => boolean; text: string }[] = [
  {
    when: (l) => MOUTHS[l.mouth] === 'Smile',
    text: 'Smiling is not permitted. The officer has not smiled since 2011.',
  },
  {
    when: (l) => MOUTHS[l.mouth] === 'Big grin',
    text: 'Too many teeth. Please show the regulation number of teeth.',
  },
  {
    when: (l) => MOUTHS[l.mouth] === 'Shocked',
    text: 'Applicant looks shocked. Save that for the decision.',
  },
  {
    when: (l) => EXTRAS[l.extra] === 'Sunglasses',
    text: 'Eyes must be visible. Also, who do you think you are?',
  },
  {
    when: (l) => EXTRAS[l.extra] === 'Top hat',
    text: 'No hats. Not even that one. Especially that one.',
  },
  {
    when: (l) => HAIR_STYLES[l.hair] === 'Mohawk',
    text: 'Hair leaves the frame by 4 cm. The hair must apply separately.',
  },
  {
    when: (l) => EYES[l.eyes] === 'Side-eye',
    text: 'Applicant is giving the camera a look. The camera feels judged.',
  },
  {
    when: (l) => EYES[l.eyes] === 'Sleepy',
    text: 'Eyes must be open. Officer would also like to be asleep. Denied.',
  },
  {
    when: (l) => EXTRAS[l.extra] === 'Moustache',
    text: 'Moustache is more qualified than the applicant. Please remove it, or let it apply.',
  },
];

/** When the photo breaks no particular rule, the officer finds one anyway. */
const GENERIC = [
  'Ears not visible. Ears were visible. Still no.',
  'Head is 0.3 mm too large. Please shrink head.',
  'Photo looks too much like you. Suspicious.',
  'Background is too white. Or not white enough. Retake.',
  'Applicant appears to be thinking. Thinking is not permitted in photos.',
  'Photo is perfect. That is not allowed on the first try.',
];

export const ACCEPT_LINES = [
  'Accepted. You look guilty. Perfect for the file.',
  'Accepted. It is the worst one, so it is the most accurate.',
  'Fine. Accepted. Officer is too tired to reject a third photo.',
];

/** Attempts 1 and 2 are always rejected; the third is accepted. */
export const PHOTO_TRIES = 3;

export const photoVerdict = (
  look: Look,
  attempt: number,
  used: readonly string[],
  seed = 0
): { ok: boolean; text: string } => {
  if (attempt >= PHOTO_TRIES - 1)
    return { ok: true, text: ACCEPT_LINES[attempt % ACCEPT_LINES.length]! };
  const specific = SPECIFIC.find((s) => s.when(look) && !used.includes(s.text));
  if (specific) return { ok: false, text: specific.text };
  const left = GENERIC.filter((g) => !used.includes(g));
  const generic = left[seed % Math.max(1, left.length)] ?? GENERIC[0]!;
  return { ok: false, text: generic };
};
