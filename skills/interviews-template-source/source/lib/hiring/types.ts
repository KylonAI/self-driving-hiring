export type Lang = "zh" | "en";
export const LANGS = ["zh", "en"] as const satisfies readonly Lang[];

/** Free-text fields that get a machine translation for the other language. */
export const INTERVIEW_TEXT_FIELDS = [
  "title",
  "prep_notes",
  "meeting_summary",
  "review_notes",
  "ai_review",
  "calibration_note",
] as const;
export const CANDIDATE_TEXT_FIELDS = ["location", "education", "background", "notes"] as const;
export const RUBRIC_TEXT_FIELDS = ["rubric", "change_reason"] as const;

export type TranslatedEntity = "interviews" | "candidates" | "rubric_versions";

export type InterviewTextField = (typeof INTERVIEW_TEXT_FIELDS)[number];
export type CandidateTextField = (typeof CANDIDATE_TEXT_FIELDS)[number];

/** Stored in the `translations` JSON column. `hash` is the hash of the source text it was made from. */
export interface Translations {
  hash?: string;
  at?: string;
  /** Set by the server when the text changed after this translation was made. */
  stale?: boolean;
  zh?: Record<string, string>;
  en?: Record<string, string>;
}

export interface Interview {
  id: string;
  title: string;
  candidateId: string | null;
  candidateName: string | null;
  candidateRole: string | null;
  startAt: string | null;
  endAt: string | null;
  status: string | null;
  interviewer: string | null;
  round: string | null;
  meetUrl: string | null;
  calendarUrl: string | null;
  prepNotes: string | null;
  meetingSummary: string | null;
  summarySourceUrl: string | null;
  scoreRoleFit: number | null;
  scoreAiFluency: number | null;
  scoreCommunication: number | null;
  scoreOwnership: number | null;
  overallScore: number | null;
  recommendation: string | null;
  reviewNotes: string | null;
  aiScore: number | null;
  aiReview: string | null;
  aiRoleFit: number | null;
  aiAiFluency: number | null;
  aiCommunication: number | null;
  aiOwnership: number | null;
  aiScoreOriginal: number | null;
  rubricVersion: string | null;
  calibrationStatus: string | null;
  calibrationCause: string | null;
  calibrationNote: string | null;
  calibrationThreadUrl: string | null;
  calibrationUsedIn: string | null;
  bookingUid: string | null;
  translations: Translations | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface Candidate {
  id: string;
  name: string;
  email: string | null;
  role: string | null;
  source: string | null;
  location: string | null;
  education: string | null;
  background: string | null;
  stage: string | null;
  owner: string | null;
  resumeUrl: string | null;
  hiringThreadUrl: string | null;
  notes: string | null;
  translations: Translations | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface RubricVersion {
  id: string;
  version: string;
  status: string | null;
  rubric: string | null;
  changeReason: string | null;
  calibrationsUsed: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  agreement: string | null;
  translations: Translations | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CandidateDetail extends Candidate {
  interviews: Interview[];
}

/** Interviewer-owned fields the App lets people edit. Everything else is written by Automations. */
export const INTERVIEW_EDITABLE = {
  status: "status",
  round: "round",
  interviewer: "interviewer",
  prepNotes: "prep_notes",
  scoreRoleFit: "score_role_fit",
  scoreAiFluency: "score_ai_fluency",
  scoreCommunication: "score_communication",
  scoreOwnership: "score_ownership",
  overallScore: "overall_score",
  recommendation: "recommendation",
  reviewNotes: "review_notes",
} as const;

export const CANDIDATE_EDITABLE = {
  stage: "stage",
  owner: "owner",
  notes: "notes",
} as const;
