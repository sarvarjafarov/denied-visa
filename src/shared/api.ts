export type PlayerResult = {
  day: number;
  approved: boolean;
  section: string | null;
  sus: number;
  reason: string;
  culpritKey: string | null;
  keys: string[];
  /** Visa class the player chose (missing on old results: the day's featured class). */
  visa?: string;
  /** Perfect interview, refused anyway. */
  twist?: boolean;
  /** Rare gold-sealed twist refusal. */
  legendary?: boolean;
};

export type DayStats = {
  plays: number;
  approved: number;
  /** Perfect interviews today (approved + refused anyway). */
  perfect: number;
  /** Perfect interviews refused anyway. */
  robbed: number;
  /** For each question index: how many players picked each answer key. */
  picks: Record<string, number>[];
  approvers: string[];
};

export type PlayerProfile = {
  streak: number;
  bestStreak: number;
  denied: number;
  approvedCount: number;
  stamps: string[];
  /** Passport photo from the photo booth (encoded Look), if taken. */
  photo?: string | null;
  /** Player opted in to showing their record as user flair. */
  flair?: boolean;
};

export type CommunityReason = {
  text: string;
  author: string;
  fromDay: number;
};

export type InitResponse = {
  type: 'init';
  day: number;
  today: number;
  username: string | null;
  result: PlayerResult | null;
  stats: DayStats;
  profile: PlayerProfile;
  community: CommunityReason | null;
  /** Appeals this player filed today. */
  appeals: number;
};

export type SubmitRequest = { day: number; keys: string[]; visa?: string };
export type SubmitResponse = {
  type: 'submit';
  result: PlayerResult;
  stats: DayStats;
  profile: PlayerProfile;
  /** New stamp unlocked by this play (practice included). */
  newStamp: boolean;
};

export type PracticeRequest = { day: number; keys: string[]; visa?: string };

export type CommentRequest = { day: number; note?: string };
export type FlairRequest = { on: boolean };
export type ProposeRequest = { text: string };
export type OkResponse =
  { ok: true; message: string } | { ok: false; message: string };

export type PhotoRequest = { photo: string };

export type AppealRequest = { day: number; visa?: string };
export type AppealResponse = {
  /** 0-based number of this appeal today (picks the reason). */
  n: number;
  reason: string;
  newStamp: boolean;
  profile: PlayerProfile;
};
