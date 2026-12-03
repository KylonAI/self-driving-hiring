import "server-only";

import { randomUUID } from "node:crypto";
import { executeQuery, queryRows } from "@/lib/db";
import type { ScreenSession } from "@/lib/screen/auth";

export interface ClientLine {
  role: "user" | "assistant";
  text: string;
  t: number;
}

export type ScreenRow = {
  id: string;
  email: string;
  candidate_id: string | null;
  candidate_name: string;
  role: string;
  status: string;
  vapi_call_id: string | null;
  started_at: Date | null;
  ended_at: Date | null;
  duration_seconds: number | null;
  ended_reason: string | null;
  score_english: number | null;
  score_clarity: number | null;
  score_responsiveness: number | null;
  score_technical: number | null;
  score_overall: number | null;
  recommendation: string | null;
  summary: string | null;
  strengths: string[] | null;
  concerns: string[] | null;
  integrity_notes: string | null;
  transcript: string | null;
  recording_url: string | null;
  recording_file_id: string | null;
  hiring_message_id: string | null;
  is_test: boolean;
  error: string | null;
  client_transcript: ClientLine[] | null;
  client_duration_seconds: number | null;
  created_at: Date;
  updated_at: Date;
};

/** A completed or running screen blocks a new one; "reset" and "failed" rows do not. */
export async function activeScreenFor(email: string): Promise<ScreenRow | null> {
  const rows = await queryRows<ScreenRow>(
    `SELECT * FROM screens WHERE email = ? AND status NOT IN ('reset', 'failed')
      ORDER BY created_at DESC LIMIT 1`,
    [email],
  );
  return rows[0] ?? null;
}

export async function createScreen(session: ScreenSession): Promise<ScreenRow> {
  const id = randomUUID();
  await executeQuery(
    `INSERT INTO screens (id, email, candidate_id, candidate_name, role, status, started_at, is_test)
     VALUES (?, ?, ?, ?, ?, 'started', now(), ?)`,
    [id, session.email, session.candidateId, session.candidateName, session.role, session.isTest],
  );
  return (await getScreen(id))!;
}

export async function getScreen(id: string): Promise<ScreenRow | null> {
  const rows = await queryRows<ScreenRow>("SELECT * FROM screens WHERE id = ?", [id]);
  return rows[0] ?? null;
}

export async function getScreenByCall(callId: string): Promise<ScreenRow | null> {
  const rows = await queryRows<ScreenRow>("SELECT * FROM screens WHERE vapi_call_id = ?", [callId]);
  return rows[0] ?? null;
}

export async function attachCall(id: string, callId: string): Promise<void> {
  await executeQuery(
    "UPDATE screens SET vapi_call_id = ?, status = 'in_call', updated_at = now() WHERE id = ? AND vapi_call_id IS NULL",
    [callId, id],
  );
}

/** Moves a screen into scoring exactly once; returns false when another worker already claimed it. */
export async function claimForScoring(id: string): Promise<boolean> {
  const rows = await queryRows<{ id: string }>(
    `UPDATE screens SET status = 'scoring', updated_at = now()
      WHERE id = ? AND status IN ('started', 'in_call')
         OR (id = ? AND status = 'scoring' AND updated_at < now() - interval '5 minutes')
      RETURNING id`,
    [id, id],
  );
  return rows.length > 0;
}

export async function saveResult(id: string, fields: Record<string, unknown>): Promise<void> {
  const keys = Object.keys(fields);
  if (!keys.length) return;
  const set = keys.map((k) => {
    if (!/^[a-z_]+$/.test(k)) throw new Error(`Bad column ${k}`);
    return `${k} = ?`;
  });
  const values = keys.map((k) => {
    const v = fields[k];
    if (v === undefined) return null;
    if (v === null || v instanceof Date || typeof v !== "object") return v as string | number | boolean | Date | null;
    return JSON.stringify(v);
  });
  await executeQuery(`UPDATE screens SET ${set.join(", ")}, updated_at = now() WHERE id = ?`, [...values, id]);
}
