export type SlipId = 'A' | 'B' | 'C';
export type Seal = 'gold' | 'silver' | 'cold';
export type Difficulty = 'Standard' | 'Sharp' | 'Tricky';
export type Suspect = {
  id: string;
  name: string;
  role: string;
  monogram: string;
  accentTone: string;
  alibi: string;
};
export type EvidenceSlip = {
  id: SlipId;
  label: string;
  source: string;
  facts: string[];
};
export type PublicCase = {
  id: number;
  code: string;
  title: string;
  location: string;
  incidentTime: string;
  incidentSummary: string;
  difficulty: Difficulty;
  suspects: Suspect[];
  slips: EvidenceSlip[];
};
export type Solution = {
  culpritIndex: number;
  proofSlipId: SlipId;
  contradictionSummary: string;
  proofFact: string;
  deduction: string | null;
  clearanceNotes: string[];
};
export type DailyInfo = { caseId: number; date: string; nextReset: string };
export type UserStats = {
  streak: number;
  bestStreak: number;
  solved: number;
  completed: number;
  lastDailyDate: string | null;
  lastCompletedDate: string | null;
};
export type CommunityStats = {
  plays: number;
  gold: number;
  silver: number;
  cold: number;
  totalSolveTime: number;
  goldRate: number;
  averageSolveSec: number;
  decoyPicks: number[];
};
export type Attempt = {
  stampsUsed: number;
  seal: Seal | null;
  nudge: string | null;
  elapsedSec: number;
  slipsOpened: number;
  streakAtClose: number;
  solution: Solution | null;
};
export type ArchiveEntry = Pick<
  PublicCase,
  'id' | 'code' | 'title' | 'difficulty'
> & { seal: Seal | null };
export type StateRequest = { caseId?: number; cover?: boolean };
export type StateResponse = {
  username: string | null;
  postId: string | null;
  dailyInfo: DailyInfo;
  isDaily: boolean;
  activeCase: PublicCase;
  userAttempt: Attempt;
  userStats: UserStats;
  communityStats: CommunityStats;
  archive: ArchiveEntry[];
  startedAt: number | null;
};
export type SubmitRequest = {
  caseId: number;
  suspectIndex: number;
  proofSlipId: SlipId;
  elapsedSec: number;
  slipsOpened: number;
  isDaily: boolean;
  expectedStamp?: number;
  edition?: string;
};
export type SubmitResponse = {
  userAttempt: Attempt;
  userStats: UserStats;
  communityStats: CommunityStats;
} & (
  | { status: 'retry'; stampsRemaining: 1; nudge: string }
  | { status: Seal; stampsRemaining: 0; solution: Solution }
);
export type LeaderboardRequest = { caseId: number };
export type Leader = {
  username: string;
  elapsedSec: number;
  seal: Seal;
  slipsOpened: number;
};
export type LeaderboardResponse = {
  entries: Leader[];
  rank: number | null;
  percentile: number | null;
  total: number;
  date: string;
};
export type ShareRequest = {
  caseId: number;
  isDaily: boolean;
  edition?: string;
};
export type ShareResponse =
  { ok: true; commentUrl: string } | { ok: false; reason: string };
export type ErrorResponse = { message: string };
