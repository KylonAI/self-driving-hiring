import "server-only";

import { executeQuery, hasDatabaseConnection, queryRows, type DbRow } from "@/lib/db";
import {
  CANDIDATE_EDITABLE,
  CANDIDATE_TEXT_FIELDS,
  INTERVIEW_EDITABLE,
  INTERVIEW_TEXT_FIELDS,
  RUBRIC_TEXT_FIELDS,
  type Candidate,
  type CandidateDetail,
  type Interview,
  type RubricVersion,
  type TranslatedEntity,
  type Translations,
} from "./types";

const iso = (value: unknown): string | null => {
  if (value == null) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
};
const str = (value: unknown): string | null =>
  value == null || value === "" ? null : String(value);
const num = (value: unknown): number | null => {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};
const json = (value: unknown): Translations | null => {
  if (value == null) return null;
  if (typeof value === "object") return value as Translations;
  try {
    return JSON.parse(String(value)) as Translations;
  } catch {
    return null;
  }
};

/** Marks a translation stale when the text changed after it was made. */
function freshness(row: DbRow, fields: readonly string[]): Translations | null {
  const value = json(row.translations);
  if (!value) return null;
  return value.hash === sourceHash(sourceFields(row, fields)) ? value : { ...value, stale: true };
}

function toInterview(row: DbRow): Interview {
  return {
    id: String(row.id),
    title: str(row.title) ?? "",
    candidateId: str(row.candidate_id),
    candidateName: str(row.candidate_name),
    candidateRole: str(row.candidate_role),
    startAt: iso(row.start_at),
    endAt: iso(row.end_at),
    status: str(row.status),
    interviewer: str(row.interviewer),
    round: str(row.round),
    meetUrl: str(row.meet_url),
    calendarUrl: str(row.calendar_url),
    prepNotes: str(row.prep_notes),
    meetingSummary: str(row.meeting_summary),
    summarySourceUrl: str(row.summary_source_url),
    scoreRoleFit: num(row.score_role_fit),
    scoreAiFluency: num(row.score_ai_fluency),
    scoreCommunication: num(row.score_communication),
    scoreOwnership: num(row.score_ownership),
    overallScore: num(row.overall_score),
    recommendation: str(row.recommendation),
    reviewNotes: str(row.review_notes),
    aiScore: num(row.ai_score),
    aiReview: str(row.ai_review),
    aiRoleFit: num(row.ai_role_fit),
    aiAiFluency: num(row.ai_ai_fluency),
    aiCommunication: num(row.ai_communication),
    aiOwnership: num(row.ai_ownership),
    aiScoreOriginal: num(row.ai_score_original),
    rubricVersion: str(row.rubric_version),
    calibrationStatus: str(row.calibration_status),
    calibrationCause: str(row.calibration_cause),
    calibrationNote: str(row.calibration_note),
    calibrationThreadUrl: str(row.calibration_thread_url),
    calibrationUsedIn: str(row.calibration_used_in),
    bookingUid: str(row.booking_uid),
    translations: freshness(row, INTERVIEW_TEXT_FIELDS),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function toCandidate(row: DbRow): Candidate {
  return {
    id: String(row.id),
    name: str(row.name) ?? "",
    email: str(row.email),
    role: str(row.role),
    source: str(row.source),
    location: str(row.location),
    education: str(row.education),
    background: str(row.background),
    stage: str(row.stage),
    owner: str(row.owner),
    resumeUrl: str(row.resume_url),
    hiringThreadUrl: str(row.hiring_thread_url),
    notes: str(row.notes),
    translations: freshness(row, CANDIDATE_TEXT_FIELDS),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

function toRubric(row: DbRow): RubricVersion {
  return {
    id: String(row.id),
    version: str(row.version) ?? "",
    status: str(row.status),
    rubric: str(row.rubric),
    changeReason: str(row.change_reason),
    calibrationsUsed: str(row.calibrations_used),
    approvedBy: str(row.approved_by),
    approvedAt: iso(row.approved_at),
    agreement: str(row.agreement),
    translations: freshness(row, RUBRIC_TEXT_FIELDS),
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  };
}

const INTERVIEW_SELECT = `SELECT i.*, c.name AS candidate_name, c.role AS candidate_role
  FROM interviews i LEFT JOIN candidates c ON c.id = i.candidate_id`;

export function databaseReady() {
  return hasDatabaseConnection();
}

export async function listInterviews(range?: { from?: string; to?: string }): Promise<Interview[]> {
  const where: string[] = [];
  const params: string[] = [];
  if (range?.from) {
    where.push("(i.end_at IS NULL OR i.end_at >= ?::timestamptz OR i.start_at >= ?::timestamptz)");
    params.push(range.from, range.from);
  }
  if (range?.to) {
    where.push("(i.start_at IS NULL OR i.start_at < ?::timestamptz)");
    params.push(range.to);
  }
  const rows = await queryRows(
    `${INTERVIEW_SELECT}${where.length ? ` WHERE ${where.join(" AND ")}` : ""}
     ORDER BY i.start_at DESC NULLS LAST, i.id LIMIT 2000`,
    params,
  );
  return rows.map(toInterview);
}

export async function getInterview(id: string): Promise<Interview | null> {
  const rows = await queryRows(`${INTERVIEW_SELECT} WHERE i.id = ? LIMIT 1`, [id]);
  return rows[0] ? toInterview(rows[0]) : null;
}

export async function listCandidates(): Promise<Candidate[]> {
  const rows = await queryRows(`SELECT * FROM candidates ORDER BY created_at DESC NULLS LAST, id LIMIT 2000`);
  return rows.map(toCandidate);
}

export async function getCandidate(id: string): Promise<CandidateDetail | null> {
  const rows = await queryRows(`SELECT * FROM candidates WHERE id = ? LIMIT 1`, [id]);
  if (!rows[0]) return null;
  const interviews = await queryRows(
    `${INTERVIEW_SELECT} WHERE i.candidate_id = ? ORDER BY i.start_at DESC NULLS LAST`,
    [id],
  );
  return { ...toCandidate(rows[0]), interviews: interviews.map(toInterview) };
}

export async function listRubricVersions(): Promise<RubricVersion[]> {
  const rows = await queryRows(
    `SELECT * FROM rubric_versions ORDER BY CASE status WHEN 'active' THEN 0 WHEN 'draft' THEN 1 ELSE 2 END, created_at DESC NULLS LAST`,
  );
  return rows.map(toRubric);
}

// ---------------------------------------------------------------------------
// Edits go through Kylon's record API, so record-change Automations and the
// record history see them exactly as if they were made in Data Viewer.

type EntityId = "interviews" | "candidates";

const EDITABLE: Record<EntityId, Record<string, string>> = {
  interviews: INTERVIEW_EDITABLE,
  candidates: CANDIDATE_EDITABLE,
};
const NUMERIC = new Set([
  "score_role_fit",
  "score_ai_fluency",
  "score_communication",
  "score_ownership",
  "overall_score",
]);

export class RecordWriteError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** Map a camelCase or field-id patch onto editable field ids; reject anything else. */
export function normalizePatch(entity: EntityId, patch: Record<string, unknown>) {
  const allowed = EDITABLE[entity];
  const fieldIds = new Set(Object.values(allowed));
  const data: Record<string, string | number | null> = {};
  for (const [key, raw] of Object.entries(patch)) {
    const fieldId = allowed[key] ?? (fieldIds.has(key) ? key : null);
    if (!fieldId) throw new RecordWriteError(`Field ${key} cannot be edited here.`, 400);
    if (raw == null || raw === "") {
      data[fieldId] = null;
    } else if (NUMERIC.has(fieldId)) {
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 1 || value > 5) {
        throw new RecordWriteError(`${fieldId} must be a number from 1 to 5.`, 400);
      }
      data[fieldId] = value;
    } else {
      data[fieldId] = String(raw);
    }
  }
  if (!Object.keys(data).length) throw new RecordWriteError("Nothing to update.", 400);
  return data;
}

export async function updateRecord(entity: EntityId, id: string, patch: Record<string, unknown>) {
  const data = normalizePatch(entity, patch);
  const base = (process.env.KYLON_API_BASE ?? process.env.P2_API_BASE ?? "").replace(/\/+$/, "");
  const workspaceId = process.env.KYLON_WORKSPACE_ID ?? process.env.WORKSPACE_ID;
  const appId = process.env.KYLON_APP_ID ?? process.env.NEXT_PUBLIC_KYLON_APP_ID;
  const token = process.env.KYLON_API_TOKEN;
  if (!base || !workspaceId || !appId || !token) {
    throw new RecordWriteError("Record service is not configured for this App.", 503);
  }
  const response = await fetch(
    `${base}/workspaces/${encodeURIComponent(workspaceId)}/apps/${encodeURIComponent(appId)}/api`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        method: "PATCH",
        path: `/api/kylon/entities/${entity}/records/${encodeURIComponent(id)}`,
        body: { data },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    },
  );
  const payload = (await response.json().catch(() => null)) as
    | { result?: { response?: { ok?: boolean; status?: number; body?: unknown } } }
    | null;
  const inner = payload?.result?.response;
  if (!response.ok || !inner?.ok) {
    const status = Number(inner?.status ?? response.status) || 502;
    throw new RecordWriteError(
      `Record update failed (${status}): ${JSON.stringify(inner?.body ?? payload).slice(0, 300)}`,
      status === 404 ? 404 : 502,
    );
  }
  return entity === "interviews" ? getInterview(id) : getCandidate(id);
}

// ---------------------------------------------------------------------------
// Translations. When someone opens a page, /api/translations/run translates the
// rows on screen that have no current translation (lib/hiring/translate.ts). Source text is
// hashed so a row is only translated again after its text changes.

export function sourceHash(fields: Record<string, string | null>) {
  const text = JSON.stringify(Object.keys(fields).sort().map((key) => [key, fields[key] ?? ""]));
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `v1-${hash.toString(16).padStart(8, "0")}-${text.length}`;
}

function sourceFields(row: DbRow, fields: readonly string[]) {
  const out: Record<string, string | null> = {};
  for (const field of fields) out[field] = str(row[field]);
  return out;
}

const TEXT_FIELDS: Record<TranslatedEntity, readonly string[]> = {
  interviews: INTERVIEW_TEXT_FIELDS,
  candidates: CANDIDATE_TEXT_FIELDS,
  rubric_versions: RUBRIC_TEXT_FIELDS,
};

export function isTranslatedEntity(value: unknown): value is TranslatedEntity {
  return typeof value === "string" && value in TEXT_FIELDS;
}

export interface PendingTranslation {
  entity: TranslatedEntity;
  id: string;
  hash: string;
  fields: Record<string, string>;
}

export async function listPendingTranslations(limit: number): Promise<{ items: PendingTranslation[]; remaining: number }> {
  const pending: PendingTranslation[] = [];
  for (const [entity, fields] of Object.entries(TEXT_FIELDS) as [TranslatedEntity, readonly string[]][]) {
    const rows = await queryRows(
      `SELECT id, translations, ${fields.join(", ")} FROM ${entity} ORDER BY updated_at DESC NULLS LAST, id`,
    );
    for (const row of rows) {
      const source = sourceFields(row, fields);
      const hash = sourceHash(source);
      if (json(row.translations)?.hash === hash) continue;
      const nonEmpty = Object.fromEntries(
        Object.entries(source).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim())),
      );
      pending.push({ entity, id: String(row.id), hash, fields: nonEmpty });
    }
  }
  return { items: pending.slice(0, limit), remaining: Math.max(0, pending.length - limit) };
}

/** The named rows whose text changed since their last translation (empty-text rows included, with no fields). */
export async function pendingTranslationsFor(refs: { entity: TranslatedEntity; id: string }[]): Promise<PendingTranslation[]> {
  const pending: PendingTranslation[] = [];
  for (const [entity, fields] of Object.entries(TEXT_FIELDS) as [TranslatedEntity, readonly string[]][]) {
    const ids = [...new Set(refs.filter((ref) => ref.entity === entity).map((ref) => ref.id))];
    if (!ids.length) continue;
    const rows = await queryRows(
      `SELECT id, translations, ${fields.join(", ")} FROM ${entity} WHERE id IN (${ids.map(() => "?").join(", ")})`,
      ids,
    );
    for (const row of rows) {
      const source = sourceFields(row, fields);
      const hash = sourceHash(source);
      if (json(row.translations)?.hash === hash) continue;
      const nonEmpty = Object.fromEntries(
        Object.entries(source).filter((entry): entry is [string, string] => Boolean(entry[1]?.trim())),
      );
      pending.push({ entity, id: String(row.id), hash, fields: nonEmpty });
    }
  }
  return pending;
}

export interface TranslationWrite {
  entity: TranslatedEntity;
  id: string;
  hash: string;
  zh: Record<string, string>;
  en: Record<string, string>;
}

/** Writes only when the row's text still matches the hash the translation was made from. */
export async function writeTranslations(items: TranslationWrite[]) {
  const results: { entity: string; id: string; status: "written" | "stale" | "not_found" }[] = [];
  for (const item of items) {
    const fields = TEXT_FIELDS[item.entity];
    const rows = await queryRows(`SELECT id, ${fields.join(", ")} FROM ${item.entity} WHERE id = ? LIMIT 1`, [item.id]);
    if (!rows[0]) {
      results.push({ entity: item.entity, id: item.id, status: "not_found" });
      continue;
    }
    if (sourceHash(sourceFields(rows[0], fields)) !== item.hash) {
      results.push({ entity: item.entity, id: item.id, status: "stale" });
      continue;
    }
    const pick = (map: Record<string, string>) =>
      Object.fromEntries(
        Object.entries(map ?? {}).filter(
          ([key, value]) => (fields as readonly string[]).includes(key) && typeof value === "string",
        ),
      );
    const value: Translations = { hash: item.hash, at: new Date().toISOString(), zh: pick(item.zh), en: pick(item.en) };
    // Direct write on purpose: translations are derived data and must not wake record-change Automations.
    await executeQuery(`UPDATE ${item.entity} SET translations = ?::jsonb WHERE id = ?`, [JSON.stringify(value), item.id]);
    results.push({ entity: item.entity, id: item.id, status: "written" });
  }
  return results;
}
