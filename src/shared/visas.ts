// Real U.S. nonimmigrant visa classes with interview questions modelled on
// the ones consular officers actually ask, and parody answers.
import type { Question, Tag, Answer } from './content';

export type VisaType = {
  code: string;
  name: string;
  /** One line shown on the intro: what this visa is really for. */
  real: string;
  /** Refusal section used for this class (H-1B is dual intent, so 221(g)). */
  section: '214(b)' | '221(g)';
  /**
   * single: applicant is presumed to be an intending immigrant until they show
   * otherwise (INA 214(b)). dual: wanting a green card later is not by itself
   * a reason to refuse (H-1B by statute, INA 214(h); O-1 has no foreign
   * residence requirement).
   */
  intent: 'single' | 'dual';
  /** Refusal grounds printed as checkboxes; the one matching the culprit answer's tag is ticked. */
  grounds: Ground[];
  questions: Question[];
};

export type Ground = { text: string; tags: Tag[] };

const DOCS: Ground = {
  text: 'Application incomplete. More documents needed (INA §221(g)).',
  tags: ['vague'],
};
const TIES: Ground = {
  text: 'You did not show ties that will make you return home (INA §214(b)).',
  tags: ['boring', 'family', 'nervous', 'flattery'],
};

const a = (text: string, sus: number, tag: Tag, reason: string): Answer => ({
  text,
  sus,
  tag,
  reason,
});

export const VISAS: VisaType[] = [
  {
    code: 'B-1/B-2',
    name: 'Visitor Visa',
    real: 'For tourism, visiting family, or short business trips.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'Your plans do not match a visit for tourism or business.',
        tags: ['food', 'pets', 'tech'],
      },
      {
        text: 'You did not show enough money to pay for the trip.',
        tags: ['money'],
      },
      DOCS,
    ],
    questions: [
      {
        id: 'b2-ties',
        prompt: 'What ties do you have to your home country?',
        answers: [
          a(
            'An apartment, a family and a job.',
            1,
            'boring',
            'Applicant listed their home ties in alphabetical order. Rehearsed.'
          ),
          a(
            'My goldfish, Kevin. He would die without me.',
            2,
            'pets',
            "Applicant's strongest tie to home: a goldfish named Kevin."
          ),
          a(
            "Ties? Like, emotionally? I'm not ready for that conversation.",
            3,
            'nervous',
            'Applicant is not emotionally ready for ties.'
          ),
        ],
      },
      {
        id: 'b2-sponsor',
        prompt: 'Who is paying for this trip?',
        answers: [
          a(
            'I am. Here are my bank statements.',
            1,
            'money',
            "Applicant's bank statement shows exactly enough money. Too exact."
          ),
          a(
            'My uncle. He owns a very successful pizza place.',
            1,
            'food',
            "Applicant's trip is sponsored by a pizza empire. Officer now wants pizza."
          ),
          a(
            'The universe will provide. It always has.',
            3,
            'vague',
            'Applicant listed "the universe" as sponsor. Universe did not file Form I-134.'
          ),
        ],
      },
      {
        id: 'b2-itinerary',
        prompt: 'Can you walk me through your itinerary?',
        answers: [
          a(
            'Day 1 New York, Day 4 Washington, Day 8 fly home.',
            1,
            'boring',
            "Applicant's itinerary is color-coded. Suspiciously organized."
          ),
          a(
            "Day 1: theme park. Days 2 to 14: we'll see. Probably theme park.",
            2,
            'vague',
            'Applicant\'s itinerary ends on day 1. The rest says "we\'ll see".'
          ),
          a(
            "It's more of a vision board. With glitter.",
            3,
            'vague',
            'Applicant submitted a glitter vision board as an itinerary.'
          ),
        ],
      },
      {
        id: 'b2-wedding',
        prompt: "You say you're attending a wedding. Whose?",
        answers: [
          a(
            "My cousin Maria's. Here is the invitation.",
            1,
            'family',
            "Applicant's wedding invitation uses a suspiciously fancy font."
          ),
          a(
            "Not invited yet. Want to be my plus-one, officer? You'd look great.",
            3,
            'flattery',
            'Applicant invited the officer to a wedding applicant is not invited to.'
          ),
          a(
            "Mine! To... someone. We'll figure that part out there.",
            3,
            'nervous',
            'Applicant is attending their own wedding. Spouse to be determined.'
          ),
        ],
      },
      {
        id: 'b2-business',
        prompt: 'What business meetings do you have planned?',
        answers: [
          a(
            'A trade fair in Chicago. Here is my badge.',
            1,
            'boring',
            'Applicant\'s trade fair badge says "VISITOR". Officer agrees.'
          ),
          a(
            "A big deal. Huge. I can't say more. NDA.",
            2,
            'vague',
            'Applicant has signed an NDA with themselves.'
          ),
          a(
            'Meeting a crypto guy from the internet. He seems legit.',
            3,
            'tech',
            'Applicant\'s business partner is "a crypto guy from the internet".'
          ),
        ],
      },
      {
        id: 'b2-before',
        prompt: 'Have you ever stayed longer than your visa allowed?',
        answers: [
          a(
            'Never.',
            1,
            'boring',
            'Applicant has never overstayed. Probably overstays at parties.'
          ),
          a(
            "Only at my grandma's house. She kept feeding me.",
            1,
            'family',
            "Applicant overstayed at grandma's for three months. Pattern detected."
          ),
          a(
            'Define "overstay".',
            3,
            'vague',
            'Applicant asked the officer to define "overstay". Bad sign.'
          ),
        ],
      },
    ],
  },
  {
    code: 'F-1',
    name: 'Student Visa',
    real: 'For full-time academic study at a U.S. school.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'You did not show you are a real full-time student with a clear study plan.',
        tags: ['food', 'pets', 'tech'],
      },
      {
        text: 'You did not show funding for tuition and living costs.',
        tags: ['money'],
      },
      DOCS,
    ],
    questions: [
      {
        id: 'f1-why-uni',
        prompt: 'Why did you choose this university?',
        answers: [
          a(
            'Its program fits my research goals.',
            1,
            'boring',
            'Applicant memorized the university brochure. Word for word.'
          ),
          a(
            "The dining hall has a waffle machine. I've seen the photos.",
            2,
            'food',
            'Applicant chose a university for its waffle machine.'
          ),
          a(
            'It accepted me. Nobody else did. Please. Please.',
            3,
            'nervous',
            'Applicant was rejected by 31 other universities and is now begging.'
          ),
        ],
      },
      {
        id: 'f1-sponsor',
        prompt: 'Who is sponsoring your education?',
        answers: [
          a(
            'My parents. Here are their bank statements.',
            1,
            'family',
            "Applicant's parents made one big deposit. Yesterday."
          ),
          a(
            'A scholarship. And my dad sold his motorcycle. He cried.',
            1,
            'money',
            "Applicant's tuition is dad's motorcycle. Dad is still crying."
          ),
          a(
            'Student loans. And hope. Mostly hope.',
            3,
            'vague',
            'Applicant\'s financial support is "mostly hope".'
          ),
        ],
      },
      {
        id: 'f1-major',
        prompt: 'What will you study?',
        answers: [
          a(
            "Master's in Computer Science.",
            1,
            'boring',
            'Applicant is the 4,000th Computer Science student today.'
          ),
          a(
            "Philosophy. To find out why I'm here. At this window.",
            2,
            'vague',
            'Applicant wants a philosophy degree to understand this window.'
          ),
          a(
            'Whatever makes the most money, honestly.',
            2,
            'money',
            'Applicant\'s intended major: "whatever makes the most money".'
          ),
        ],
      },
      {
        id: 'f1-after',
        prompt: 'What will you do after graduation?',
        answers: [
          a(
            'Return home and work at my family company.',
            1,
            'family',
            "Applicant's family company is a lemonade stand. Officer checked."
          ),
          a(
            'Go back home, obviously. Haha. Obviously.',
            3,
            'nervous',
            'Applicant said "obviously" twice. It is not obvious.'
          ),
          a(
            'Build a startup. Become a billionaire. Buy this consulate.',
            3,
            'money',
            'Applicant plans to purchase the consulate. Consulate is not for sale.'
          ),
        ],
      },
      {
        id: 'f1-scores',
        prompt: 'What were your test scores?',
        answers: [
          a(
            'Top 5% on both of my entrance exams.',
            1,
            'boring',
            "Applicant's test scores are too good. Probably a robot."
          ),
          a(
            "Officer, you're too smart to judge me by numbers.",
            3,
            'flattery',
            'Applicant answered a test-score question with a compliment.'
          ),
          a(
            "I don't remember. My mom knows. Should I call her?",
            2,
            'family',
            'Applicant offered to call their mom mid-interview. Mom picked up.'
          ),
        ],
      },
      {
        id: 'f1-home',
        prompt: 'Why not study in your home country?',
        answers: [
          a(
            'This program is not available at home.',
            1,
            'boring',
            "Applicant's program also exists at home. Officer looked."
          ),
          a(
            "I've seen American college movies. I want the 2 a.m. pizza.",
            2,
            'food',
            "Applicant's academic motivation: 2 a.m. pizza."
          ),
          a(
            'My ex is at every university back home. Somehow.',
            3,
            'nervous',
            'Applicant is fleeing an ex, not seeking an education.'
          ),
        ],
      },
    ],
  },
  {
    code: 'J-1',
    name: 'Exchange Visitor',
    real: 'For exchange programs: au pairs, researchers, interns, Work & Travel.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'Your exchange program or sponsor details are unclear.',
        tags: ['food', 'pets', 'tech'],
      },
      { text: 'You did not show funding for the program.', tags: ['money'] },
      DOCS,
    ],
    questions: [
      {
        id: 'j1-program',
        prompt: 'Which exchange program are you joining?',
        answers: [
          a(
            'Summer Work and Travel. Here is my DS-2019.',
            1,
            'boring',
            "Applicant's DS-2019 arrived in a glitter folder. Unprofessional."
          ),
          a(
            "Au pair! I love kids. Kids love snacks. We'll be fine.",
            1,
            'food',
            "Applicant's entire childcare plan: snacks."
          ),
          a(
            'The exchange is... me. For a better version of me.',
            3,
            'vague',
            'Applicant is exchanging themselves for a better version.'
          ),
        ],
      },
      {
        id: 'j1-job',
        prompt: 'What will your summer job be?',
        answers: [
          a(
            'Lifeguard at a beach resort.',
            1,
            'boring',
            'Applicant is a lifeguard who cannot swim. Officer asked.'
          ),
          a(
            'Ice cream scooper. I will eat maybe 10% of the inventory.',
            2,
            'food',
            'Applicant plans to eat 10% of the ice cream. Honest. Too honest.'
          ),
          a(
            'Bear watcher. Professional. Unpaid. Self-employed.',
            3,
            'pets',
            'Applicant\'s job is "watching bears". That is not a job.'
          ),
        ],
      },
      {
        id: 'j1-kids',
        prompt: 'Au pair: how much childcare experience do you have?',
        answers: [
          a(
            'Five years babysitting my nieces.',
            1,
            'family',
            "Applicant's nieces left a one-star review."
          ),
          a(
            'I raised three puppies. Kids are basically puppies.',
            2,
            'pets',
            'Applicant believes children are basically puppies.'
          ),
          a(
            "Honestly? I'm basically a child myself. We'll relate.",
            3,
            'nervous',
            'Applicant is basically a child. Cannot supervise children.'
          ),
        ],
      },
      {
        id: 'j1-home-rule',
        prompt: 'Do you know about the two-year home residency rule?',
        answers: [
          a(
            'Yes, I will return home after the program.',
            1,
            'boring',
            'Applicant answered correctly. Officer is disappointed.'
          ),
          a(
            'Two years? I thought it was a suggestion.',
            3,
            'nervous',
            'Applicant treats federal regulations as suggestions.'
          ),
          a(
            "I'll call my mom. She reads the fine print.",
            1,
            'family',
            "Applicant's mom is their legal counsel."
          ),
        ],
      },
      {
        id: 'j1-research',
        prompt: 'What is your research about?',
        answers: [
          a(
            'Soil microbiology. Very specific bacteria.',
            1,
            'boring',
            'Applicant said "microbiology". Officer fell asleep. Twice.'
          ),
          a(
            'Why cats push things off tables. Groundbreaking.',
            2,
            'pets',
            "Applicant's research: why cats push things off tables. Peer review pending."
          ),
          a(
            "Classified. Even I don't know.",
            3,
            'vague',
            "Applicant's research is so classified even applicant doesn't know it."
          ),
        ],
      },
      {
        id: 'j1-host',
        prompt: 'Who is hosting you in the U.S.?',
        answers: [
          a(
            'A host family, the Johnsons, in Ohio.',
            1,
            'family',
            "Applicant's host family could not be verified. Neither could Ohio."
          ),
          a(
            'A summer camp in Maine. Their page has 40k followers.',
            2,
            'tech',
            "Applicant's host was verified by follower count only."
          ),
          a(
            "I'll pick one when I land. Very flexible.",
            3,
            'vague',
            'Applicant will "pick a host when they land". Host unaware.'
          ),
        ],
      },
    ],
  },
  {
    code: 'H-1B',
    name: 'Specialty Worker',
    real: 'For jobs that need a specialized degree, sponsored by a U.S. employer.',
    section: '221(g)',
    intent: 'dual',
    grounds: [
      {
        text: 'The job was not shown to be a specialty occupation.',
        tags: ['food', 'pets', 'tech', 'flattery'],
      },
      {
        text: 'Your degree or experience for the role was not shown.',
        tags: ['boring', 'nervous', 'family'],
      },
      {
        text: 'Employer, wage or petition details could not be verified.',
        tags: ['money'],
      },
      DOCS,
    ],
    questions: [
      {
        id: 'h1b-company',
        prompt: 'What does your company do?',
        answers: [
          a(
            'Enterprise software for logistics.',
            1,
            'boring',
            'Applicant explained B2B SaaS. Officer has questions about life.'
          ),
          a(
            'AI. Blockchain. Synergy. Cloud. All of it.',
            3,
            'tech',
            'Applicant\'s company does "AI, blockchain, synergy". Pending proof of anything.'
          ),
          a(
            'Honestly? Not sure. But they pay on time.',
            2,
            'money',
            'Applicant does not know what their company does. Neither does the company.'
          ),
        ],
      },
      {
        id: 'h1b-role',
        prompt: 'What is your job title?',
        answers: [
          a(
            'Senior Software Engineer.',
            1,
            'boring',
            'Applicant is the 9,000th Senior Software Engineer this week.'
          ),
          a(
            'Chief Vibe Officer.',
            3,
            'vague',
            'Applicant\'s title "Chief Vibe Officer" requires additional processing.'
          ),
          a(
            'Data Scientist. I make spreadsheets look scary.',
            1,
            'tech',
            'Applicant admitted to making spreadsheets look scary. Under review.'
          ),
        ],
      },
      {
        id: 'h1b-salary',
        prompt: 'What is your annual salary?',
        answers: [
          a(
            '$120,000, as listed on my petition.',
            1,
            'money',
            "Applicant's salary matches the petition exactly. Still checking. Forever."
          ),
          a(
            'Enough to buy you lunch, officer.',
            3,
            'flattery',
            'Applicant offered the officer lunch. Bribery (lunch-based).'
          ),
          a(
            'Stock options and free kombucha on tap.',
            2,
            'food',
            'Applicant is paid in stock options and kombucha. Pending documents.'
          ),
        ],
      },
      {
        id: 'h1b-project',
        prompt: 'Describe your current project.',
        answers: [
          a(
            'Migrating a database to the cloud.',
            1,
            'boring',
            "Applicant's database migration began in 2019. So did this processing."
          ),
          a(
            'Teaching an AI to write visa interview answers.',
            3,
            'tech',
            'Applicant is building an AI to beat this interview. Under review.'
          ),
          a(
            'Fixing a bug I made. So I get promoted. Wait, scratch that.',
            2,
            'nervous',
            'Applicant creates bugs to fix them. Please submit additional documents.'
          ),
        ],
      },
      {
        id: 'h1b-degree',
        prompt: 'Is your degree related to the job?',
        answers: [
          a(
            "Yes. Bachelor's in Computer Science.",
            1,
            'boring',
            "Applicant's diploma was laminated twice. Sent for verification."
          ),
          a(
            'Marine Biology. But code is basically fish.',
            3,
            'pets',
            'Applicant claims "code is basically fish". Administrative processing.'
          ),
          a(
            'My degree is in Life Experience. Self-awarded.',
            3,
            'vague',
            "Applicant's degree is self-awarded. Please submit Form DS-LOL."
          ),
        ],
      },
      {
        id: 'h1b-lottery',
        prompt: 'How did you feel when your petition was selected?',
        answers: [
          a(
            'Relieved and grateful.',
            1,
            'boring',
            'Applicant felt "relieved". Feelings pending verification.'
          ),
          a(
            'I cried. My mom cried. The neighbors cried.',
            1,
            'family',
            "Applicant's entire neighborhood cried. Pending emotional processing."
          ),
          a(
            "Like I'm finally the main character, officer.",
            2,
            'flattery',
            'Applicant believes they are the main character. Under review.'
          ),
        ],
      },
    ],
  },
  {
    code: 'O-1',
    name: 'Extraordinary Ability',
    real: 'For people with extraordinary ability in sciences, arts, business or athletics.',
    section: '214(b)',
    intent: 'dual',
    grounds: [
      {
        text: 'Extraordinary ability was not shown.',
        tags: ['boring', 'nervous', 'flattery'],
      },
      {
        text: 'Your events, itinerary or employer were not shown.',
        tags: ['food', 'pets', 'tech', 'family'],
      },
      { text: 'Your contract or pay terms are unclear.', tags: ['money'] },
      DOCS,
    ],
    questions: [
      {
        id: 'o1-extra',
        prompt: 'What makes you extraordinary?',
        answers: [
          a(
            'Three international awards and 40 publications.',
            1,
            'boring',
            'Applicant is extraordinary on paper. Extremely ordinary in person.'
          ),
          a(
            'I can eat 42 dumplings in one sitting.',
            2,
            'food',
            "Applicant's extraordinary ability: 42 dumplings. Verified. Still denied."
          ),
          a(
            "My mom says I'm special.",
            3,
            'family',
            "Applicant's sole evidence of extraordinary ability: their mom."
          ),
        ],
      },
      {
        id: 'o1-awards',
        prompt: 'List your major awards.',
        answers: [
          a(
            'A national prize for scientific research.',
            1,
            'boring',
            "Applicant's award appears to be a repainted bowling trophy."
          ),
          a(
            'Employee of the Month. Twice. Same month. $20 bonus.',
            2,
            'money',
            'Applicant won Employee of the Month twice. In the same month.'
          ),
          a(
            'A participation trophy. I participated SO hard.',
            3,
            'nervous',
            'Applicant participated extraordinarily hard. Still a participation trophy.'
          ),
        ],
      },
      {
        id: 'o1-press',
        prompt: 'Has the media written about you?',
        answers: [
          a(
            'Yes, three newspaper profiles.',
            1,
            'boring',
            "Applicant's newspaper profiles were all written by their cousin."
          ),
          a(
            'I went viral once. 3 million views. A cat sat on me.',
            2,
            'pets',
            "Applicant's press was about the cat. The cat is extraordinary. You are not."
          ),
          a(
            'My video channel has 900 followers. All real. Mostly.',
            3,
            'tech',
            'Applicant has 900 followers, "mostly" real.'
          ),
        ],
      },
      {
        id: 'o1-field',
        prompt: 'What is your field?',
        answers: [
          a(
            'Quantum physics.',
            1,
            'boring',
            'Applicant explained quantum physics. Officer is now in two places at once.'
          ),
          a(
            "It's hard to explain. It's more of a feeling.",
            3,
            'vague',
            'Applicant\'s field is "more of a feeling". Not a recognized field.'
          ),
          a(
            'Charm. Watch. Officer, that tie is extraordinary.',
            3,
            'flattery',
            "Applicant's extraordinary ability is complimenting ties. Tie was ordinary."
          ),
        ],
      },
      {
        id: 'o1-letters',
        prompt: 'Who wrote your recommendation letters?',
        answers: [
          a(
            'Leading professors in my field.',
            1,
            'boring',
            "Applicant's recommendation letters all share the same typo."
          ),
          a(
            "My dog. He's very respected in our neighborhood.",
            3,
            'pets',
            "Applicant's recommendation letter was signed with a paw print."
          ),
          a(
            'Me. In different fonts.',
            3,
            'nervous',
            'Applicant wrote own recommendation letters in 4 fonts.'
          ),
        ],
      },
      {
        id: 'o1-plans',
        prompt: 'What will you do in the U.S.?',
        answers: [
          a(
            'A research residency for 18 months.',
            1,
            'boring',
            "Applicant's residency is confirmed. Extraordinariness is not."
          ),
          a(
            'Be extraordinary. Loudly. In public.',
            3,
            'vague',
            'Applicant intends to "be extraordinary, loudly, in public".'
          ),
          a(
            'Open the most extraordinary food truck.',
            2,
            'food',
            'Applicant plans an extraordinary food truck. Menu was very ordinary.'
          ),
        ],
      },
    ],
  },
  {
    code: 'P-1',
    name: 'Athlete / Entertainer',
    real: 'For internationally recognized athletes and entertainment groups.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'International recognition of you or your team was not shown.',
        tags: ['food', 'pets', 'tech'],
      },
      { text: 'Your contract or event pay is unclear.', tags: ['money'] },
      DOCS,
    ],
    questions: [
      {
        id: 'p1-team',
        prompt: 'What team or group are you with?',
        answers: [
          a(
            'A national volleyball team. Here is our roster.',
            1,
            'boring',
            "Applicant's team roster lists applicant six times."
          ),
          a(
            "A boy band. You'd make a great fifth member, officer.",
            2,
            'flattery',
            'Applicant tried to recruit the officer into a boy band. Officer declined. Barely.'
          ),
          a(
            'My cat and I. We do a show. She is the star.',
            3,
            'pets',
            "Applicant's act is mostly the cat. The cat may enter. You may not."
          ),
        ],
      },
      {
        id: 'p1-events',
        prompt: 'Where will you perform or compete?',
        answers: [
          a(
            'A tournament in Texas, then home.',
            1,
            'boring',
            "Applicant's tournament checks out. Applicant's cowboy hat does not."
          ),
          a(
            'Wherever there is a crowd. I bring my own speaker.',
            3,
            'vague',
            'Applicant plans to perform "wherever there is a crowd". With a speaker.'
          ),
          a(
            "At my aunt's barbecue. It's a BIG barbecue.",
            2,
            'food',
            "Applicant's venue is an aunt's barbecue. Not internationally recognized."
          ),
        ],
      },
      {
        id: 'p1-sport',
        prompt: 'What is your sport?',
        answers: [
          a(
            'Professional table tennis.',
            1,
            'boring',
            "Applicant returned the officer's pen with topspin. Rude."
          ),
          a(
            'Esports. Fourteen hours a day. My mom brings me food.',
            2,
            'tech',
            'Applicant has not seen sunlight since 2023.'
          ),
          a(
            "Extreme ironing. On mountains. It's a real thing.",
            3,
            'vague',
            "Applicant's sport is extreme ironing. Officer checked. Still denied."
          ),
        ],
      },
      {
        id: 'p1-fans',
        prompt: 'Are you internationally recognized?',
        answers: [
          a(
            "Yes, we've competed in 12 countries.",
            1,
            'boring',
            'Applicant has been recognized in 12 countries. Not this one.'
          ),
          a(
            'People recognize me at my local bakery.',
            2,
            'food',
            "Applicant's international recognition is limited to one bakery."
          ),
          a(
            'You recognize me, right? Officer? Look closer.',
            3,
            'flattery',
            'Applicant was not recognized. Officer looked closer. Still no.'
          ),
        ],
      },
      {
        id: 'p1-prize',
        prompt: 'What is the prize money?',
        answers: [
          a(
            '$5,000, split across the team.',
            1,
            'money',
            'Applicant split the prize 11 ways out loud. The math was wrong.'
          ),
          a(
            'A trophy shaped like a chicken. Priceless.',
            2,
            'pets',
            'Applicant is competing for a chicken-shaped trophy. Ineligible.'
          ),
          a(
            'Glory. And snacks in the green room.',
            2,
            'food',
            'Applicant competing for "glory and green-room snacks".'
          ),
        ],
      },
      {
        id: 'p1-band-rider',
        prompt: "What's on your tour rider?",
        answers: [
          a(
            'Water and towels.',
            1,
            'boring',
            "Applicant's tour rider is too humble. Clearly hiding something."
          ),
          a(
            '400 green candies and a live parrot.',
            3,
            'pets',
            "Applicant's tour rider requests a live parrot. Parrot has its own rider."
          ),
          a(
            'Towels. And a framed photo of you, officer.',
            3,
            'flattery',
            "Applicant's tour rider requests a framed photo of the officer."
          ),
        ],
      },
    ],
  },
  {
    code: 'I',
    name: 'Journalist',
    real: 'For foreign media representatives working on news reporting.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'You did not show you work for a real foreign news outlet.',
        tags: ['food', 'pets', 'tech'],
      },
      { text: 'Your employer or pay could not be verified.', tags: ['money'] },
      DOCS,
    ],
    questions: [
      {
        id: 'i-outlet',
        prompt: 'Which outlet do you work for?',
        answers: [
          a(
            'A national newspaper back home.',
            1,
            'boring',
            "Applicant's newspaper checks out. Applicant's byline photo is smiling."
          ),
          a(
            'My group chat. 47 members. Very influential.',
            3,
            'tech',
            "Applicant's media outlet is a group chat with 47 members."
          ),
          a(
            'A food blog. Very serious journalism. About noodles.',
            2,
            'food',
            'Applicant covers the noodle beat. Hard-hitting.'
          ),
        ],
      },
      {
        id: 'i-story',
        prompt: 'What story are you covering?',
        answers: [
          a(
            'An international climate summit.',
            1,
            'boring',
            "Applicant's summit coverage is fine. Applicant's tie is not."
          ),
          a(
            'Whether American squirrels are bigger. They are.',
            2,
            'pets',
            'Applicant is investigating American squirrel size. Story has no legs.'
          ),
          a(
            "It's undercover. I can't tell you. Or can I? No.",
            3,
            'nervous',
            'Applicant is "undercover" and told the officer. Bad undercover.'
          ),
        ],
      },
      {
        id: 'i-press',
        prompt: 'Do you have press credentials?',
        answers: [
          a(
            'Yes, my press card and assignment letter.',
            1,
            'boring',
            "Applicant's press card was laminated at home. Bubbles visible."
          ),
          a(
            'I have a lanyard. It says PRESS. I made it.',
            3,
            'vague',
            "Applicant's press credentials: a homemade lanyard."
          ),
          a(
            'I have a really good microphone.',
            2,
            'tech',
            "Applicant's credentials: one (1) good microphone."
          ),
        ],
      },
      {
        id: 'i-interview',
        prompt: 'Who will you interview in the U.S.?',
        answers: [
          a(
            'Climate scientists and policy experts.',
            1,
            'boring',
            "Applicant's interview list is too reasonable. Suspicious."
          ),
          a(
            'You, officer. Would you like to be famous?',
            3,
            'flattery',
            'Applicant tried to interview the interviewer.'
          ),
          a(
            'Whoever runs the hot dog stands. Big story.',
            2,
            'food',
            'Applicant is chasing the hot dog stand story. Officer wants a hot dog.'
          ),
        ],
      },
      {
        id: 'i-length',
        prompt: 'How long is your assignment?',
        answers: [
          a(
            'Ten days.',
            1,
            'boring',
            "Applicant's assignment is exactly 10 days. Too precise."
          ),
          a(
            'Until the story ends. Stories never really end.',
            3,
            'vague',
            'Applicant believes stories never end. Neither would the stay.'
          ),
          a(
            'Until my editor stops yelling. So, forever.',
            2,
            'nervous',
            'Applicant\'s assignment lasts "until my editor stops yelling".'
          ),
        ],
      },
      {
        id: 'i-camera',
        prompt: 'Is that camera recording right now?',
        answers: [
          a(
            "No, it's off.",
            1,
            'boring',
            "Applicant's camera was off. Officer saw a red light anyway."
          ),
          a(
            'Only for my followers. Say hi!',
            3,
            'tech',
            'Applicant livestreamed the visa interview.'
          ),
          a(
            "Don't worry, I'll edit you to look great, officer.",
            3,
            'flattery',
            'Applicant offered the officer a glow-up edit.'
          ),
        ],
      },
    ],
  },
  {
    code: 'C-1/D',
    name: 'Crew Member',
    real: 'For airline and ship crew passing through or working on U.S. routes.',
    section: '214(b)',
    intent: 'single',
    grounds: [
      TIES,
      {
        text: 'You did not show you are crew on a ship or airline.',
        tags: ['food', 'pets', 'tech'],
      },
      {
        text: 'Your employment or pay could not be verified.',
        tags: ['money'],
      },
      DOCS,
    ],
    questions: [
      {
        id: 'cd-ship',
        prompt: 'Which ship or airline do you work for?',
        answers: [
          a(
            "A cruise line. Here is my seaman's book.",
            1,
            'boring',
            "Applicant's seaman's book has a coffee stain shaped like Florida."
          ),
          a(
            'A pirate ship. Small. But very friendly pirates. Ex-pirates.',
            3,
            'nervous',
            'Applicant works on a "very friendly" pirate ship.'
          ),
          a(
            'A banana boat. I am in charge of the bananas.',
            2,
            'food',
            'Applicant is the Banana Officer. The bananas lacked paperwork.'
          ),
        ],
      },
      {
        id: 'cd-role',
        prompt: 'What is your role on board?',
        answers: [
          a(
            'Flight attendant.',
            1,
            'boring',
            'Applicant performed the safety demo at the window. Unprompted.'
          ),
          a(
            'Ship cat caretaker. The cat is the real captain.',
            2,
            'pets',
            'Applicant reports to a cat. The cat has a visa. You do not.'
          ),
          a(
            'Vibes. I keep morale up. Unofficially.',
            3,
            'vague',
            'Applicant\'s crew role is "vibes". Not an approved maritime position.'
          ),
        ],
      },
      {
        id: 'cd-shore',
        prompt: 'What will you do on shore leave?',
        answers: [
          a(
            'Buy toiletries and return to the ship.',
            1,
            'boring',
            "Applicant's shore leave is too responsible. Nobody buys toiletries."
          ),
          a(
            'Find the biggest steak in Miami.',
            1,
            'food',
            "Applicant's shore leave mission: the largest steak in Miami."
          ),
          a(
            'Miss the ship. Accidentally. On purpose.',
            3,
            'nervous',
            'Applicant plans to "accidentally on purpose" miss the ship.'
          ),
        ],
      },
      {
        id: 'cd-transit',
        prompt: 'How long will you be in the U.S. in transit?',
        answers: [
          a(
            'Six hours. Connecting flight.',
            1,
            'boring',
            'Applicant has a six-hour transit. Applicant packed for six months.'
          ),
          a(
            'As long as the airport cinnamon roll stand is open.',
            2,
            'food',
            "Applicant's transit is tied to the cinnamon roll stand's hours."
          ),
          a(
            'Transit? Oh, I thought this was the destination.',
            3,
            'vague',
            'Applicant confused transit with destination.'
          ),
        ],
      },
      {
        id: 'cd-seasick',
        prompt: 'How long have you worked at sea?',
        answers: [
          a(
            'Eight years.',
            1,
            'boring',
            'Applicant has eight years at sea. Officer got seasick listening.'
          ),
          a(
            'Eight years. Still paying off the boat shoes.',
            2,
            'money',
            "Applicant's boat shoes are still on a payment plan."
          ),
          a(
            'Two weeks. I get seasick. But I love the sea. From afar.',
            3,
            'nervous',
            'Applicant is a sailor who gets seasick. Career choice questioned.'
          ),
        ],
      },
      {
        id: 'cd-crew',
        prompt: 'How long have you known your crew?',
        answers: [
          a(
            'Three years on the same vessel.',
            1,
            'boring',
            'Applicant named all 340 crew members. It took 40 minutes.'
          ),
          a(
            "They're my family now. My mom is jealous.",
            2,
            'family',
            "Applicant's mother filed a complaint about the crew."
          ),
          a(
            'We met yesterday at the bar. Good guys.',
            3,
            'vague',
            "Applicant's crew was assembled yesterday at a bar."
          ),
        ],
      },
    ],
  },
];
