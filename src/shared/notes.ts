// The officer's private notes, "declassified" after the decision.
// One note per answer, picked by how the officer felt about it.
// Bureaucracy and the officer only: no nationality, religion, politics or real people.

export type NoteBucket = 'like' | '0' | '1' | '2' | '4';

export const NOTES: Record<NoteBucket, string[]> = {
  like: [
    'Oh, I LIKE them.',
    'Drew a small heart. Erased it. Professionalism.',
    'Finally, someone with taste.',
    'Briefly considered adopting the applicant.',
    'Told my coworker about this answer. Coworker did not care. I do.',
    'Smiled. Checked that nobody saw.',
  ],
  '0': [
    'Fine. Boring, but fine.',
    'Started thinking about lunch here.',
    'Answer was so normal I forgot it while writing it down.',
    'Neutral. Like beige. Like me.',
    'Okay. Moving on. Hungry.',
    'Yawned. Pretended it was a sneeze.',
  ],
  '1': [
    'Hmm.',
    'Clicked pen 11 times. Felt powerful.',
    'Wrote “hmm” and underlined it.',
    'Mildly suspicious. Like a cat near a glass of water.',
    'Did they blink weird? Writing “blinked weird”.',
    'Squinted. Squinting helps. It does not help.',
  ],
  '2': [
    'Who says this out loud?',
    'Called a coworker over to look.',
    'Wrote this on a sticky note to laugh at later.',
    'Eyebrow left the building. Still looking for it.',
    'Started a new page just for this answer.',
    'Took a photo of the applicant “for training purposes”.',
  ],
  '4': [
    'Reached for the stamp. Not the green one.',
    'Will be telling my family about this at dinner.',
    'This answer will be framed and hung in the break room.',
    'Opened the stamp drawer. The drawer was happy.',
    'Said “why” out loud. Twice.',
    'Wrote DENIED before they finished the sentence.',
  ],
};

export const OPENING_NOTES = [
  'Applicant walked in. Already have a feeling.',
  'Applicant said “good morning”. It is 2pm. Noted.',
  'Applicant chose chair 2. Interesting choice. Not a good one.',
  'Applicant is holding their folder like a shield.',
  'Applicant smiled at me. Smiled back by accident. Need to be stronger.',
];

export const CLOSING_NOTES = {
  approved: [
    'Could not find a reason. Will look harder tomorrow.',
    'Approved. Going to need a moment.',
    'Stamped APPROVED. Hand is shaking. Never again.',
  ],
  twist: [
    'Perfect interview. Very annoying. Need a reason. Checking horoscope.',
    'Was going to approve. Then remembered I do not want to.',
    'Flawless. Suspicious. Flawlessly suspicious.',
  ],
  denied: [
    'Decided at question {q}. Kept asking questions for fun.',
    'Real decision made at question {q}. The rest was a performance.',
    'Knew at question {q}. Let them keep talking. It is my favourite part.',
  ],
};

/** After the decision: what the customer-satisfaction survey says back. Index = stars - 1. */
export const SURVEY_REPLIES = [
  'Feedback received. Feedback stamped. Feedback DENIED. Officer is now crying in the break room.',
  'Officer has been notified. Officer is hurt. Feedback DENIED.',
  'Three stars. Average. Like your answers. Feedback DENIED.',
  'Four stars? What was wrong with the fifth star? You are now under review.',
  'Five stars. Too positive. Suspicious. Feedback DENIED.',
];

/** Waiting room: what happens when you try to skip the line. */
export const SKIP_LINES = [
  'Line-skipping detected. You have been moved to the back.',
  'Again? Moved further back.',
  'You are now behind people who have not been born yet.',
];
