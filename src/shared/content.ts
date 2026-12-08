import { VISAS } from './visas';
import type { VisaType } from './visas';

// All interview content for DENIED.
// Jokes target the bureaucracy and the officer - never applicants' nationality,
// religion or real immigration policy.

export type Tag =
  | 'boring'
  | 'food'
  | 'pets'
  | 'family'
  | 'flattery'
  | 'money'
  | 'tech'
  | 'vague'
  | 'nervous';

export type Answer = {
  text: string;
  /** Base suspicion 0-3 before the officer's mood is applied. */
  sus: number;
  tag: Tag;
  /** Shown on the rejection letter if this answer sinks you. */
  reason: string;
};

export type Question = {
  id: string;
  prompt: string;
  answers: [Answer, Answer, Answer];
};

export type Officer = {
  id: string;
  name: string;
  /** Sticky note on the desk: the daily hint. */
  note: string;
  hates: Tag;
  likes: Tag;
  /** Opening line at the window. */
  greet: string;
  /** Said while stamping DENIED. */
  deny: string;
  /** Said on the rare approval. */
  approve: string;
  look: {
    skin: string;
    hair: string;
    mustache: boolean;
    glasses: boolean;
    bald: boolean;
  };
};

export const TAG_LABEL: Record<Tag, string> = {
  boring: 'boring answers',
  food: 'food talk',
  pets: 'animals',
  family: 'family stuff',
  flattery: 'compliments',
  money: 'money talk',
  tech: 'phones & internet',
  vague: 'vague answers',
  nervous: 'nervous rambling',
};

export const TAG_EMOJI: Record<Tag, string> = {
  boring: '😐',
  food: '🍔',
  pets: '🐶',
  family: '👪',
  flattery: '💐',
  money: '💵',
  tech: '📱',
  vague: '🌫️',
  nervous: '😰',
};

export const OFFICERS: Officer[] = [
  {
    id: 'brenda',
    name: 'Officer Brenda',
    note: 'Skipped lunch. Do NOT mention food. Likes it short and boring.',
    hates: 'food',
    likes: 'boring',
    greet: "Next. Make it fast. I haven't eaten since Tuesday.",
    deny: "DENIED. Now if you'll excuse me, I have a granola bar to hunt down.",
    approve: "Fine. Go. Don't tell anyone I was nice.",
    look: {
      skin: '#e0ac8a',
      hair: '#7a3b1e',
      mustache: false,
      glasses: true,
      bald: false,
    },
  },
  {
    id: 'dale',
    name: 'Officer Dale',
    note: 'Interview #400 today. Boring answers put him to sleep. Loves animals.',
    hates: 'boring',
    likes: 'pets',
    greet: '*yawns* Interview number four hundred and... whatever. Wake me up.',
    deny: 'DENIED. Those were the longest forty seconds of my career.',
    approve: 'Approved. Pet a dog for me. A big one.',
    look: {
      skin: '#f1c7a3',
      hair: '#9b9b9b',
      mustache: true,
      glasses: false,
      bald: true,
    },
  },
  {
    id: 'rick',
    name: 'Officer Rick',
    note: 'Lost his wallet this morning. Touchy about money. Misses his mom.',
    hates: 'money',
    likes: 'family',
    greet: 'Before we start. Have you seen a brown leather wallet? No? Sit.',
    deny: "DENIED. And I'm checking your pockets for my wallet.",
    approve: 'Approved. Call your mother. I mean it. Today.',
    look: {
      skin: '#8d5a3b',
      hair: '#1d1d1d',
      mustache: true,
      glasses: false,
      bald: false,
    },
  },
  {
    id: 'linda',
    name: 'Officer Linda',
    note: 'Has seen every trick. Compliments make her itchy. Respects honesty.',
    hates: 'flattery',
    likes: 'boring',
    greet: 'Twenty-two years at this window. Go ahead. Try to charm me.',
    deny: 'DENIED. Twenty-two years, sweetie. Twenty. Two.',
    approve: 'Approved. An honest person. I thought you were extinct.',
    look: {
      skin: '#c68b62',
      hair: '#2b1a10',
      mustache: false,
      glasses: true,
      bald: false,
    },
  },
  {
    id: 'chad',
    name: 'Officer Chad',
    note: 'Leg day. Loves compliments. Zero patience for nervous people.',
    hates: 'nervous',
    likes: 'flattery',
    greet: 'Bro. It is LEG DAY. Confident answers only. Let’s go.',
    deny: 'DENIED, bro. Weak energy. Do some push-ups and reapply.',
    approve: "APPROVED, KING. LET'S GOOOO. *flexes*",
    look: {
      skin: '#f3d0b0',
      hair: '#e2b13c',
      mustache: false,
      glasses: false,
      bald: false,
    },
  },
  {
    id: 'gloria',
    name: 'Officer Gloria',
    note: 'Retiring tomorrow. Hates phones. Honestly? Vague is fine.',
    hates: 'tech',
    likes: 'vague',
    greet: "Retiring tomorrow, hon. Let's not make this weird.",
    deny: 'DENIED. My last stamp before retirement and I used it on you.',
    approve: 'Approved. I could not possibly care less. Have fun.',
    look: {
      skin: '#a8714f',
      hair: '#d9d9d9',
      mustache: false,
      glasses: true,
      bald: false,
    },
  },
  {
    id: 'steve',
    name: 'Officer Steve',
    note: 'Hungry. VERY hungry. Boring answers make him hungrier.',
    hates: 'boring',
    likes: 'food',
    greet: 'Do you have snacks? Not part of the interview. Or IS it.',
    deny: 'DENIED. You said zero delicious things.',
    approve: 'Approved. You made me so hungry. In a good way.',
    look: {
      skin: '#e8b98f',
      hair: '#4a2c17',
      mustache: true,
      glasses: true,
      bald: false,
    },
  },
  {
    id: 'pam',
    name: 'Officer Pam',
    note: 'Grew up on a farm. Loves animals. Allergic to influencers.',
    hates: 'tech',
    likes: 'pets',
    greet: "If you show me a selfie I'm calling security. Proceed.",
    deny: 'DENIED. The goats back home would be ashamed.',
    approve: 'Approved. Hug a cow for me. Ask first.',
    look: {
      skin: '#f0c9a6',
      hair: '#b5532a',
      mustache: false,
      glasses: false,
      bald: false,
    },
  },
  {
    id: 'doug',
    name: 'Officer Doug',
    note: 'Just binged scam documentaries. Trusts money talk. Hates vague.',
    hates: 'vague',
    likes: 'money',
    greet:
      'I watched nine hours of scam documentaries last night. Speak. Clearly.',
    deny: "DENIED. I've seen this exact episode.",
    approve: 'Approved. Your finances are beautiful. I might cry.',
    look: {
      skin: '#6f4630',
      hair: '#141414',
      mustache: false,
      glasses: true,
      bald: true,
    },
  },
  {
    id: 'nancy',
    name: 'Officer Nancy',
    note: 'Mother of six. Family first. Nervous people remind her of her kids.',
    hates: 'nervous',
    likes: 'family',
    greet: 'Sit up straight. Did you eat breakfast? Okay. Begin.',
    deny: "DENIED. Go home, call your mother, she's worried sick.",
    approve: "Approved. I'm so proud of you. Wear a jacket.",
    look: {
      skin: '#d9a27c',
      hair: '#5b3a29',
      mustache: false,
      glasses: false,
      bald: false,
    },
  },
];

const a = (text: string, sus: number, tag: Tag, reason: string): Answer => ({
  text,
  sus,
  tag,
  reason,
});

export const QUESTIONS: Question[] = [
  {
    id: 'purpose',
    prompt: 'What is the purpose of your trip?',
    answers: [
      a(
        'Tourism. I want to see the Grand Canyon.',
        1,
        'boring',
        'Applicant could not prove the Grand Canyon is expecting them.'
      ),
      a(
        'A food tour. Every all-you-can-eat buffet. All of them.',
        1,
        'food',
        'Applicant intends to visit every all-you-can-eat buffet. Buffets have been warned.'
      ),
      a(
        'Business. Monkey business. No! Regular business. Mostly.',
        3,
        'nervous',
        'Applicant voluntarily confessed to monkey business.'
      ),
    ],
  },
  {
    id: 'suitcase',
    prompt: 'Has anyone asked you to carry something to the U.S.?',
    answers: [
      a(
        'No. Only my own things.',
        1,
        'boring',
        'Applicant is carrying nothing for anybody. Officer finds this cold.'
      ),
      a(
        'My grandma. Fourteen jars of honey. Emotional support honey.',
        2,
        'food',
        'Applicant declared 14 jars of honey as emotional support.'
      ),
      a(
        "Just a small box. I'm not supposed to know what's inside.",
        3,
        'vague',
        'Applicant is couriering a mystery box. Officer will not be opening it either.'
      ),
    ],
  },
  {
    id: 'stay',
    prompt: 'How long do you plan to stay?',
    answers: [
      a(
        'Two weeks, then straight home.',
        1,
        'boring',
        'Applicant answered in 0.2 seconds. Clearly rehearsed in a mirror.'
      ),
      a(
        'Until my phone dies. I packed seven power banks.',
        2,
        'tech',
        "Applicant's stay ends when power bank #7 dies."
      ),
      a(
        'Depends. How long is America?',
        3,
        'vague',
        'Applicant asked how long America is. Officer did not know either.'
      ),
    ],
  },
  {
    id: 'relatives',
    prompt: 'Do you have family in the United States?',
    answers: [
      a(
        'My aunt lives in Ohio.',
        1,
        'family',
        "Applicant's aunt sent a nine-page letter. None of it was about applicant."
      ),
      a(
        "Not yet. But if everyone's as lovely as you, officer...",
        3,
        'flattery',
        'Applicant plans to acquire a family upon arrival.'
      ),
      a(
        'Do my 4,000 online followers count?',
        2,
        'tech',
        'Applicant listed 4,000 followers as next of kin.'
      ),
    ],
  },
  {
    id: 'photo',
    prompt: "This photo doesn't look much like you. Why?",
    answers: [
      a(
        "It's a year old. I got a haircut.",
        1,
        'boring',
        'Applicant changed their haircut without notifying the consulate.'
      ),
      a(
        "Bad lighting. I was nervous. I'm nervous now. Is it the lighting?",
        1,
        'nervous',
        'Applicant blamed the lighting. The lighting has filed a complaint.'
      ),
      a(
        "That's my twin. The photogenic one. I'm the backup.",
        3,
        'family',
        'Applicant submitted a photo of their more attractive twin.'
      ),
    ],
  },
  {
    id: 'pay',
    prompt: 'How are you paying for this trip?',
    answers: [
      a(
        'Savings from my job.',
        1,
        'money',
        'Applicant\'s savings account was named "DO NOT TOUCH". Applicant touched it.'
      ),
      a(
        "I sold my car. And my neighbor's car. He doesn't know yet.",
        3,
        'money',
        "Applicant's trip is funded by the neighbor's car. Neighbor still unaware."
      ),
      a(
        "Exposure. I'm an influencer. You're welcome.",
        2,
        'tech',
        'Applicant attempted to pay the United States in exposure.'
      ),
    ],
  },
  {
    id: 'before',
    prompt: 'Have you been to the United States before?',
    answers: [
      a(
        'No. First time.',
        1,
        'boring',
        'Applicant has never been to the U.S. Suspiciously inexperienced.'
      ),
      a(
        'Every night, in my dreams. I know where the bathrooms are.',
        3,
        'nervous',
        'Applicant has been visiting the U.S. in dreams. No record of entry.'
      ),
      a(
        'Does a Texas-themed steakhouse count? I was there six hours.',
        1,
        'food',
        "Applicant's entire U.S. experience: one Texas-themed steakhouse, six hours."
      ),
    ],
  },
  {
    id: 'job',
    prompt: 'What do you do for a living?',
    answers: [
      a(
        'Accountant.',
        1,
        'boring',
        'Applicant said "accountant". Officer fell asleep halfway through.'
      ),
      a(
        'Professional napper. Freelance. Very in demand.',
        2,
        'vague',
        'Applicant claims to be a professional napper. Looks suspiciously well-rested.'
      ),
      a(
        'I manage a goat. The goat has the real career.',
        2,
        'pets',
        "Applicant's employer is a goat. Goat refused to sign the employment letter."
      ),
    ],
  },
  {
    id: 'work',
    prompt: "Do you plan to work while you're in the U.S.?",
    answers: [
      a(
        'No, just visiting.',
        1,
        'boring',
        'Applicant plans to do nothing for two weeks. Officer is jealous.'
      ),
      a(
        'Only if the money is, like, REALLY good.',
        2,
        'money',
        'Applicant is open to offers. Officer was not offering.'
      ),
      a(
        "I'll mostly be working on myself.",
        1,
        'vague',
        'Applicant intends to work on themselves without a permit.'
      ),
    ],
  },
  {
    id: 'host',
    prompt: 'Where will you be staying?',
    answers: [
      a(
        'A hotel. Here is the booking.',
        1,
        'boring',
        "Applicant's hotel booking was printed in a cartoon font. Unserious."
      ),
      a(
        "With my cat's pen pal in Florida. They've never met.",
        2,
        'pets',
        "Applicant's host is their cat's pen pal. Cat's handwriting looked forged."
      ),
      a(
        "Whoever has the best couch. I'll know it when I see it.",
        3,
        'vague',
        'Applicant\'s accommodation: "the best couch in America". Address pending.'
      ),
    ],
  },
  {
    id: 'food',
    prompt: 'Are you bringing any food with you?',
    answers: [
      a(
        'No food at all.',
        1,
        'boring',
        'Applicant claims no food. Officer clearly heard crinkling.'
      ),
      a(
        'Just one small emergency sausage. For emergencies.',
        2,
        'food',
        'Applicant is carrying an emergency sausage. Nature of emergency unclear.'
      ),
      a(
        'Define "food".',
        3,
        'vague',
        'Applicant asked a federal officer to define "food". Officer is still thinking.'
      ),
    ],
  },
  {
    id: 'firstday',
    prompt: 'What are your plans for your first day?',
    answers: [
      a(
        'Visit a museum.',
        1,
        'boring',
        'Applicant will visit a museum. Officer suspects they will touch the art.'
      ),
      a(
        'Eat a burger the size of my head. Then a second one.',
        1,
        'food',
        'Applicant plans two head-sized burgers. Officer has had one granola bar.'
      ),
      a(
        'Find a bald eagle and challenge it. Respectfully.',
        3,
        'pets',
        'Applicant intends to fight the national bird.'
      ),
    ],
  },
  {
    id: 'ticket',
    prompt: 'Do you have a return ticket?',
    answers: [
      a(
        'Yes, here it is.',
        1,
        'boring',
        "Applicant's return ticket was slightly crumpled. Disrespectful."
      ),
      a(
        "It's in my other pants. My other pants are at home.",
        2,
        'vague',
        'Applicant\'s return ticket is in "other pants", currently overseas.'
      ),
      a(
        "I'll swim back. I'm very motivated.",
        3,
        'nervous',
        'Applicant plans to swim back across the ocean. Applicant cannot swim.'
      ),
    ],
  },
  {
    id: 'weather',
    prompt: "Is there anything else you'd like to tell me?",
    answers: [
      a(
        'No, I think that covers everything.',
        1,
        'boring',
        'Applicant had nothing else to say. Officer finds that suspicious.'
      ),
      a(
        "Just that you're really good at this, officer.",
        1,
        'flattery',
        'Applicant complimented the officer. That is bribery with words.'
      ),
      a(
        "Only that it's always sunny when I look at you, officer.",
        3,
        'flattery',
        'Applicant flirted with a federal employee. On camera.'
      ),
    ],
  },
  {
    id: 'arrested',
    prompt: 'Have you ever been arrested?',
    answers: [
      a(
        'Never.',
        1,
        'boring',
        'Applicant has never been arrested. Probably just never caught.'
      ),
      a(
        'Once. In a board game. I went directly to jail.',
        1,
        'nervous',
        'Applicant has a prior board-game conviction. Did not pass Go.'
      ),
      a(
        'Does it count if I escaped?',
        3,
        'nervous',
        'Applicant "escaped" something. Refused to say what.'
      ),
    ],
  },
  {
    id: 'pets',
    prompt: 'Will any animals be traveling with you?',
    answers: [
      a(
        'No animals.',
        1,
        'boring',
        "Applicant claims no animals. Applicant's pocket is moving."
      ),
      a(
        "Just Gerald. He's a pigeon. He knows the way.",
        2,
        'pets',
        "Applicant's pigeon Gerald has no visa and a bad attitude."
      ),
      a(
        "A hamster. He's in my pocket. He's also nervous.",
        3,
        'pets',
        "Applicant's pocket contained an undeclared hamster. Hamster also denied."
      ),
    ],
  },
  {
    id: 'president',
    prompt: 'Have you ever applied for a U.S. visa before?',
    answers: [
      a(
        'No, this is my first application.',
        1,
        'boring',
        'Applicant has never applied before. Lacks refusal experience.'
      ),
      a(
        'Twice. I keep paying the fee. You keep keeping it.',
        1,
        'money',
        'Applicant has paid the fee three times. The consulate thanks you for your support.'
      ),
      a(
        "Yes? No? Is there a right answer? There's a right answer.",
        2,
        'nervous',
        'Applicant asked for the right answer. Officer did not provide one.'
      ),
    ],
  },
  {
    id: 'why',
    prompt: 'Why should I approve your application?',
    answers: [
      a(
        'I will follow every rule and come back home.',
        1,
        'boring',
        'Applicant promised to follow every rule. Nobody follows every rule.'
      ),
      a(
        'Because you have the kindest eyes in this building, officer.',
        2,
        'flattery',
        'Applicant tried to compliment their way into a country.'
      ),
      a(
        "I already told my mom I'm going. She made a cake.",
        2,
        'family',
        "Applicant's mother already baked a farewell cake. Awkward."
      ),
    ],
  },
  {
    id: 'favorite',
    prompt: 'Why the U.S.? Why not somewhere closer?',
    answers: [
      a(
        "The national parks. I've wanted to see them for years.",
        1,
        'boring',
        'Applicant gave a textbook answer. Literally read it from a textbook.'
      ),
      a(
        'Ranch dressing. I want to drink it at the source.',
        3,
        'food',
        'Applicant drinks ranch dressing straight. This is a medical emergency.'
      ),
      a(
        'Free refills. I will get SO many refills.',
        1,
        'money',
        "Applicant's sole purpose of travel: free refills."
      ),
    ],
  },
  {
    id: 'english',
    prompt: 'Where did you learn English?',
    answers: [
      a(
        'At school.',
        1,
        'boring',
        "Applicant's English is too good. Officer feels threatened."
      ),
      a(
        'Crime documentaries. About two thousand hours of them.',
        2,
        'tech',
        'Applicant learned English from true crime documentaries. Knows too much.'
      ),
      a(
        "From my parrot. He's fluent. I'm still learning.",
        2,
        'pets',
        "Applicant's English teacher is a parrot. Parrot was not certified."
      ),
    ],
  },
  {
    id: 'sharp',
    prompt: 'Who are you traveling with?',
    answers: [
      a(
        'Nobody. Just me.',
        1,
        'boring',
        'Applicant travels alone. Nobody to vouch for them. Not even a pigeon.'
      ),
      a(
        "Alone. Unless you're free, officer. You'd be great company.",
        2,
        'flattery',
        'Applicant invited the officer on vacation. Officer has no vacation days.'
      ),
      a(
        "A cooler of my mom's pies. They have their own seat.",
        2,
        'food',
        'Applicant bought a plane seat for pies. We are not prepared.'
      ),
    ],
  },
  {
    id: 'packed',
    prompt: "Who's looking after things at home while you're away?",
    answers: [
      a(
        "My roommate. He'll water the plants.",
        1,
        'boring',
        "Applicant's plants were left with a roommate. The plants seem nervous."
      ),
      a(
        'My mom. She already labeled everything in my fridge.',
        1,
        'family',
        "Applicant's mother is running the household. Applicant may not be needed back."
      ),
      a(
        'Things sort of take care of themselves. Mostly.',
        3,
        'vague',
        "Applicant's household is self-managing. Officer doubts it exists."
      ),
    ],
  },
  {
    id: 'promise',
    prompt: 'What guarantees that you will come back home?',
    answers: [
      a(
        "My job. I'm due back at my desk in two weeks.",
        1,
        'boring',
        "Applicant's guarantee lacked enthusiasm. Zero sparkle."
      ),
      a(
        "I'll pinky promise. You seem like a pinky-promise person.",
        1,
        'flattery',
        'Applicant offered a pinky promise. Officer has no pinkies to spare.'
      ),
      a(
        'Honestly? The snacks. Ours are better.',
        2,
        'food',
        "Applicant's only reason to return is snacks. Officer took that personally."
      ),
    ],
  },
  {
    id: 'souvenir',
    prompt: 'Why are you traveling at this time of year?',
    answers: [
      a(
        "It's when I get my vacation days.",
        1,
        'boring',
        "Applicant's vacation days line up perfectly. Too perfectly."
      ),
      a(
        'Flights were on sale. I never say no to a sale.',
        3,
        'money',
        'Applicant chose travel dates by price alone. Officer suspects coupons.'
      ),
      a(
        "It's my dog's birthday. He wants to see the ocean.",
        3,
        'pets',
        "Applicant's trip is planned around a dog's birthday. Dog did not apply."
      ),
    ],
  },
  {
    id: 'phone',
    prompt: 'Is there a phone number where we can reach you?',
    answers: [
      a(
        "Yes, it's on my application.",
        1,
        'boring',
        "Applicant's number is on the form. Officer called. Voicemail full."
      ),
      a(
        "Just message me. I don't answer calls. Nobody does.",
        2,
        'tech',
        'Applicant asked a federal officer to slide into their messages.'
      ),
      a(
        "Yes. Please don't call it now. My ringtone is very loud.",
        3,
        'nervous',
        "Applicant's ringtone is a quacking duck. Officer called twice to be sure."
      ),
    ],
  },
  {
    id: 'invite',
    prompt: 'Did anyone invite you to the U.S.?',
    answers: [
      a(
        "No, I'm traveling on my own.",
        1,
        'boring',
        'Applicant was invited by nobody. Officer feels sad about it.'
      ),
      a(
        'My grandma. She says hi, officer.',
        1,
        'family',
        "Applicant's grandma said hi. Officer was not ready for that."
      ),
      a(
        'The algorithm. It kept showing me beaches.',
        2,
        'tech',
        'Applicant was invited by "the algorithm". The algorithm has no address.'
      ),
    ],
  },
  {
    id: 'skills',
    prompt: 'What did you study at university?',
    answers: [
      a(
        'Economics.',
        1,
        'boring',
        'Applicant studied economics. Could not explain inflation to the officer.'
      ),
      a(
        "Animal behavior. Mostly my dog's. It's not good.",
        2,
        'pets',
        "Applicant's research subject was their own dog. Dog failed."
      ),
      a(
        'Communications. Watch: officer, what a gorgeous window.',
        3,
        'flattery',
        'Applicant demonstrated their degree by complimenting the window.'
      ),
    ],
  },
  {
    id: 'cash',
    prompt: 'How much money are you bringing for the trip?',
    answers: [
      a(
        'About $3,000 for two weeks.',
        1,
        'money',
        "Applicant's budget adds up. Officer checked twice. Still annoyed."
      ),
      a(
        'Enough. Why? How much do you need?',
        3,
        'money',
        'Applicant asked the officer how much they need. In front of a camera.'
      ),
      a(
        'Some. A normal amount. Why are you asking?',
        2,
        'vague',
        'Applicant is bringing "a normal amount of money". Sweating.'
      ),
    ],
  },
];

export const QUESTIONS_PER_DAY = 5;
export const HATE_PENALTY = 3;
export const LIKE_BONUS = 3;
/** You are approved if your suspicion is at most best-possible + this. */
export const APPROVAL_SLACK = 1;

/** Day 1 = Dec 8, 2026 (UTC). */
export const EPOCH_UTC = Date.UTC(2026, 11, 8);

export const dayNumberFor = (ms: number): number =>
  Math.max(1, Math.floor((ms - EPOCH_UTC) / 86_400_000) + 1);

export const dateLabelFor = (day: number): string =>
  new Date(EPOCH_UTC + (day - 1) * 86_400_000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

// --- deterministic daily selection -----------------------------------------

const mulberry32 = (seed: number) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const shuffle = <T>(items: readonly T[], rnd: () => number): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
};

export type DailyQuestion = {
  id: string;
  prompt: string;
  /** Answers in display order; `key` is stable: `${questionId}:${originalIndex}`. */
  answers: (Answer & { key: string })[];
};

export type DailyCase = {
  day: number;
  officer: Officer;
  visa: VisaType;
  questions: DailyQuestion[];
  bestSus: number;
  approvalMax: number;
  maxSus: number;
};

export const effectiveSus = (ans: Answer, officer: Officer): number => {
  let s = ans.sus;
  if (ans.tag === officer.hates) s += HATE_PENALTY;
  if (ans.tag === officer.likes) s -= LIKE_BONUS;
  return Math.max(0, s);
};

/** The visa class featured on a day's post (the default choice). */
export const featuredVisaFor = (day: number): VisaType => {
  const visaCycle = Math.floor((day - 1) / VISAS.length);
  const visaOrder = shuffle(VISAS, mulberry32(visaCycle * 131 + 7));
  return visaOrder[(day - 1) % VISAS.length]!;
};

export const visaByCode = (code: unknown): VisaType | null =>
  VISAS.find((v) => v.code === code) ?? null;

/**
 * Same officer for everyone on a day. The player picks a visa class (default:
 * the featured one); everyone who picks the same class gets the same questions.
 */
export const caseForDay = (
  day: number,
  visaCode?: string | null
): DailyCase => {
  const rnd = mulberry32(day * 2654435761);
  // Cycle officers without repeating until all have appeared.
  const cycle = Math.floor((day - 1) / OFFICERS.length);
  const officerOrder = shuffle(OFFICERS, mulberry32(cycle * 97 + 13));
  const officer = officerOrder[(day - 1) % OFFICERS.length]!;

  const visa = visaByCode(visaCode) ?? featuredVisaFor(day);

  // 3 questions from today's visa class + 2 general ones. Guarantee 3 questions
  // where the officer's favourite topic is an option, so the sticky note matters.
  const likes = (q: Question) => q.answers.some((x) => x.tag === officer.likes);
  const visaPool = shuffle(visa.questions, rnd);
  const chosenVisa = [
    ...visaPool.filter(likes),
    ...visaPool.filter((q) => !likes(q)),
  ].slice(0, 3);
  const generalPool = shuffle(QUESTIONS, rnd);
  const needLikes = Math.max(0, 3 - chosenVisa.filter(likes).length);
  const chosenGeneral = generalPool
    .filter(likes)
    .slice(0, Math.min(2, needLikes));
  for (const q of generalPool) {
    if (chosenGeneral.length >= QUESTIONS_PER_DAY - chosenVisa.length) break;
    if (!chosenGeneral.includes(q)) chosenGeneral.push(q);
  }
  const picked = [...shuffle(chosenVisa, rnd), ...shuffle(chosenGeneral, rnd)];
  const questions: DailyQuestion[] = picked.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    answers: shuffle(
      q.answers.map((ans, i) => ({ ...ans, key: `${q.id}:${i}` })),
      rnd
    ),
  }));

  let bestSus = 0;
  let maxSus = 0;
  for (const q of questions) {
    const vals = q.answers.map((ans) => effectiveSus(ans, officer));
    bestSus += Math.min(...vals);
    maxSus += Math.max(...vals);
  }
  return {
    day,
    officer,
    visa,
    questions,
    bestSus,
    approvalMax: bestSus + APPROVAL_SLACK,
    maxSus,
  };
};

export type Verdict = {
  approved: boolean;
  /** Refusal section, e.g. "214(b)" or "221(g)"; null when approved. */
  section: string | null;
  sus: number;
  /** key of the answer that sank you (or null when approved). */
  culpritKey: string | null;
  reason: string;
  /** Perfect interview, refused anyway (officer's "discretion"). */
  twist: boolean;
  /** A rare, gold-sealed twist refusal. */
  legendary: boolean;
};

/**
 * The officer's mood of the day. It sets how many perfect interviews get
 * refused anyway (the "discretion" level). Same for everyone on a day.
 */
export type Temper = {
  emoji: string;
  label: string;
  /** Share of perfect interviews refused anyway today. */
  chance: number;
};

export const TEMPERS: Temper[] = [
  { emoji: '☕', label: 'No coffee yet', chance: 0.7 },
  { emoji: '🎂', label: "It's their birthday", chance: 0.3 },
  { emoji: '🌧️', label: 'Umbrella broke on the way in', chance: 0.65 },
  { emoji: '🥪', label: 'Just had a great sandwich', chance: 0.35 },
  { emoji: '🧘', label: 'Back from a silent retreat', chance: 0.25 },
  { emoji: '🐈', label: 'Their cat ignored them this morning', chance: 0.55 },
  { emoji: '🦷', label: 'Dentist appointment at 3pm', chance: 0.6 },
  { emoji: '🎰', label: 'Feeling lucky', chance: 0.5 },
  { emoji: '🧦', label: 'Wearing two different socks', chance: 0.45 },
  { emoji: '📎', label: 'Lost their favourite stapler', chance: 0.75 },
];

export const temperFor = (day: number): Temper =>
  TEMPERS[hash(`temper|${day}`) % TEMPERS.length]!;

export const discretionLabel = (t: Temper): string =>
  t.chance >= 0.6 ? 'HIGH' : t.chance <= 0.35 ? 'LOW' : 'MEDIUM';

/** Share of twist refusals that are legendary (gold seal, rare stamp). */
export const LEGENDARY_CHANCE = 0.1;

/** Absurd reasons for refusing a perfect interview. Bureaucracy and the officer only. */
export const TWIST_REASONS = [
  'Applicant answered every question perfectly. Nobody is that prepared.',
  "Officer's horoscope said “not today”. Officer trusts the horoscope.",
  'Applicant clicked their pen in a threatening rhythm.',
  'Applicant made eye contact 0.3 seconds longer than regulation allows.',
  'Applicant tied their shoelaces with suspicious confidence.',
  "Officer's coffee went cold during the interview. Someone has to pay.",
  'Applicant looks less happy than their passport photo. Identity unclear.',
  'Officer was already holding the DENIED stamp. Putting it down felt wasteful.',
  'Applicant breathed slightly louder than the form allows.',
  'Applicant said “thank you” before the decision. Presumptuous.',
  'Officer flipped a coin. The coin has also been refused.',
  "Applicant's folder was not the officer's favourite color.",
  "Applicant's handwriting is nicer than the officer's. Unacceptable.",
  'Applicant sat in chair 3. Everyone knows chair 3 is cursed.',
  "Applicant reminded the officer of the officer's ex.",
  'Officer is out of green ink. Red ink is plentiful.',
  'The APPROVED stamp is on its lunch break.',
  "Today's approval was already given to a very polite pigeon.",
  'Applicant was nice to the security guard. Guard is the officer’s rival.',
  'Applicant smelled faintly of confidence.',
  'Staple on the form was at 46 degrees. Regulation is 45.',
  'Officer sneezed while reading your name. Bad omen.',
  'Applicant arrived exactly on time. Suspiciously punctual.',
  'The approval printer is jammed. The denial printer works great.',
  'Applicant was too likeable. Officer refuses to get attached.',
  'Officer had a dream about this interview. It ended badly.',
  'Applicant used the same pen as the officer. Copycat behaviour.',
  'Applicant’s answers were perfect. The officer’s mood was not.',
  'Applicant waved goodbye before being dismissed.',
  'Officer needed one more refusal to finish a bingo card.',
];

/** Rare twist refusals. Gold seal on the letter, rare stamps in the passport. */
export const LEGENDARY_REASONS = [
  'Officer flipped a coin. It landed on its edge. Nobody has seen that before. Denied out of respect.',
  'The computer approved you. The officer has filed a complaint against the computer.',
  'Officer approved you, then remembered a dream from 2009.',
  'The stamp jammed halfway between APPROVED and DENIED. It chose DENIED. Loudly.',
  'Applicant is too qualified for this visa, and possibly for this planet.',
];

/**
 * An appeal is always refused. Reasons get worse every time.
 * `{officer}` is replaced with the officer's name.
 */
export const APPEAL_REASONS = [
  'Appeal received. Appeal read. Appeal denied.',
  'Appeal was written in a font the officer finds smug.',
  'Officer agreed with every word. Denied for being too persuasive.',
  'Appeal forwarded to the Appeals Department. The Appeals Department is also {officer}.',
  'Your appeal was two words too long. Or two words too short. Either way.',
  'Appeal sent to a supervisor. The supervisor was {officer} in a fake moustache.',
  'Appeal approved! Just kidding. The officer has been practising that one.',
  'Appeal stapled to the original refusal. They became friends. Both denied.',
  'Officer is required to read every appeal. Officer read this one upside down.',
  'Appeal lost in the mail. The mail is the desk drawer. The drawer is locked.',
  'The number of appeals you have filed is now suspicious on its own.',
  'Appeal denied. You are also banned from the waiting room vending machine.',
  'Reviewed by a committee of three officers. All three were {officer} in different hats.',
  'Officer has started a scrapbook of your appeals. It is called “No”.',
  'Officer has framed your last appeal. Denied, but beautifully framed.',
  'Appeal denied in advance. This also covers your next three appeals.',
  'The window shade is down. This decision was made through the shade.',
  'Officer has gone home. A sticky note on the window says “still no”.',
  'Appeal reviewed by the night cleaner. Cleaner also says no.',
  'This appeal has been appealed on your behalf. That appeal was denied too.',
];

/** What the officer says after each appeal. */
export const APPEAL_LINES = [
  'Denied.',
  "You can't appeal an appeal. Denied anyway.",
  'Please stop pressing that button.',
  '*presses a big red button under the desk*',
  'Your future grandchildren are now also denied.',
  '*pulls down the window shade* WE ARE CLOSED.',
  'I admire the effort. No.',
  '*doesn’t even look up* No.',
];

export const appealReason = (n: number, officer: Officer): string => {
  const base = APPEAL_REASONS[n % APPEAL_REASONS.length]!.replaceAll(
    '{officer}',
    officer.name
  );
  return n >= APPEAL_REASONS.length ? `${base} (Again.)` : base;
};

/** What the officer says when refusing a perfect interview. */
export const TWIST_LINES = [
  'That was perfect. I loved it. DENIED.',
  'Wow. Flawless. Anyway, no.',
  "I was going to approve you. Then I wasn't.",
  'Best interview this year. Still no.',
  'You did nothing wrong. That is the problem.',
];

/** Small stable hash (FNV-1a) so the twist is the same for a player all day. */
export const hash = (str: string): number => {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
};

export const APPROVAL_REASONS = [
  'Officer could not find a reason. Officer is upset about it.',
  'Approved. Officer will think about this for the rest of the day.',
  "Approved, against the officer's better judgment and lunch plans.",
  'Officer checked twice. Then a third time. Approved, sadly.',
];

/**
 * `salt` identifies the attempt (player + day, or a practice run). With a salt,
 * a perfect interview can still be refused (the twist), the same way every
 * time for that salt. Without one (e.g. the simulator) there is no twist.
 */
export const judge = (
  c: DailyCase,
  keys: readonly string[],
  salt?: string
): Verdict | null => {
  if (keys.length !== c.questions.length) return null;
  let sus = 0;
  let worst: (Answer & { key: string }) | null = null;
  let worstVal = -1;
  for (let i = 0; i < c.questions.length; i++) {
    const ans = c.questions[i]!.answers.find((x) => x.key === keys[i]);
    if (!ans) return null;
    const v = effectiveSus(ans, c.officer);
    sus += v;
    if (v >= worstVal) {
      worstVal = v;
      worst = ans;
    }
  }
  if (sus <= c.approvalMax) {
    const h =
      salt === undefined ? null : hash(`${salt}|${c.day}|${c.visa.code}`);
    if (h !== null && (h % 1000) / 1000 < temperFor(c.day).chance) {
      const l = hash(`${salt}|${c.day}|${c.visa.code}|legend`);
      if ((l % 1000) / 1000 < LEGENDARY_CHANCE) {
        const i = Math.floor(l / 1000) % LEGENDARY_REASONS.length;
        return {
          approved: false,
          section: c.visa.section,
          sus,
          culpritKey: `legend:${i}`,
          reason: LEGENDARY_REASONS[i]!,
          twist: true,
          legendary: true,
        };
      }
      const i = Math.floor(h / 1000) % TWIST_REASONS.length;
      return {
        approved: false,
        section: c.visa.section,
        sus,
        culpritKey: `twist:${i}`,
        reason: TWIST_REASONS[i]!,
        twist: true,
        legendary: false,
      };
    }
    return {
      approved: true,
      section: null,
      sus,
      culpritKey: null,
      reason: APPROVAL_REASONS[c.day % APPROVAL_REASONS.length]!,
      twist: false,
      legendary: false,
    };
  }
  // Vague answers = incomplete application = administrative processing.
  const section = worst!.tag === 'vague' ? '221(g)' : c.visa.section;
  return {
    approved: false,
    section,
    sus,
    culpritKey: worst!.key,
    reason: worst!.reason,
    twist: false,
    legendary: false,
  };
};

/** Salt for a practice run: depends on the answers, so client and server agree. */
export const practiceSalt = (user: string | null, keys: readonly string[]) =>
  `${user ?? 'anon'}:practice:${keys.join(',')}`;

const ALL_QUESTIONS: Question[] = [
  ...VISAS.flatMap((v) => v.questions),
  ...QUESTIONS,
];

export const ALL_REASON_KEYS: string[] = [
  ...ALL_QUESTIONS.flatMap((q) => q.answers.map((_, i) => `${q.id}:${i}`)),
  ...TWIST_REASONS.map((_, i) => `twist:${i}`),
];

export const LEGENDARY_KEYS = LEGENDARY_REASONS.map((_, i) => `legend:${i}`);
export const APPEAL_KEYS = APPEAL_REASONS.map((_, i) => `appeal:${i}`);

export const reasonForKey = (key: string): string | null => {
  const [qid, idx] = key.split(':');
  if (qid === 'twist') return TWIST_REASONS[Number(idx)] ?? null;
  if (qid === 'legend') return LEGENDARY_REASONS[Number(idx)] ?? null;
  if (qid === 'appeal')
    return (
      APPEAL_REASONS[Number(idx)]?.replaceAll('{officer}', 'the officer') ??
      null
    );
  const q = ALL_QUESTIONS.find((x) => x.id === qid);
  return q?.answers[Number(idx)]?.reason ?? null;
};

export const PUSH_IT = [
  { stamp: "Don't push it", line: "Don't push it." },
  { stamp: 'Seriously', line: 'I can still change my mind.' },
  { stamp: 'Go. Now.', line: 'GO. Before I find a reason.' },
];

export const FINE_PRINT = [
  'You may reapply in 10 business years. Weekends do not count.',
  'Do not lick the window. We will know.',
  'This decision was final the moment you walked in.',
  'Refusal fee: non-refundable. Your dignity: also non-refundable.',
  'The officer is not your friend. The officer has enough friends.',
  'Please take your sadness with you. Do not leave it at the window.',
  'Next time, consider being a different person.',
];

export const TICKET_JOKES = [
  'Estimated wait: 3 business years',
  'Estimated wait: until your next birthday',
  'Estimated wait: yes',
  'Estimated wait: please bring a sleeping bag',
];

const ALL_ANSWERS = new Map<string, Answer>();
for (const q of [...VISAS.flatMap((v) => v.questions), ...QUESTIONS]) {
  q.answers.forEach((ans, i) => ALL_ANSWERS.set(`${q.id}:${i}`, ans));
}

/** Index of the refusal ground ticked on the letter, based on the answer that sank you. */
export const groundIndexFor = (
  visa: VisaType,
  culpritKey: string | null
): number => {
  const tag = culpritKey ? ALL_ANSWERS.get(culpritKey)?.tag : undefined;
  const i = tag ? visa.grounds.findIndex((g) => g.tags.includes(tag)) : -1;
  return i >= 0 ? i : 0;
};

export const INTENT_LABEL: Record<VisaType['intent'], string> = {
  single: 'Single intent',
  dual: 'Dual intent',
};

/** Plain-English note on the letter about what intent means for this class. */
export const intentNote = (visa: VisaType, refused = false): string => {
  const base =
    visa.intent === 'single'
      ? `${visa.code} is a single-intent visa: by law you are presumed to be an intending immigrant until you prove you will go home (INA §214(b)).`
      : visa.code === 'H-1B'
        ? 'H-1B is a dual-intent visa: wanting a green card later is not a reason to refuse it (INA §214(h)).'
        : `${visa.code} has no foreign-residence requirement, so wanting to immigrate later is not by itself a reason to refuse it.`;
  return refused && visa.intent === 'dual'
    ? `${base} This refusal is about eligibility or documents.`
    : base;
};

export const sectionLabel = (section: string, visa: VisaType): string =>
  section === '221(g)'
    ? SECTION_LABEL['221(g)']!
    : visa.intent === 'single'
      ? SECTION_LABEL['214(b)']!
      : 'Did not establish eligibility for this visa class';

export const SECTION_LABEL: Record<string, string> = {
  '214(b)':
    'Did not establish eligibility / overcome presumption of immigrant intent',
  '221(g)':
    'Refused for now: more documents or administrative review needed (estimated: 3–5 business centuries)',
};

export { VISAS };
export type { VisaType };
