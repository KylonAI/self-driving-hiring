import "server-only";

import { createHash, randomBytes, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { executeQuery, queryRows } from "@/lib/db";
import type { CandidateProfile } from "@/lib/screen/candidates";
import {
  CODE_MAX_ATTEMPTS,
  CODE_TTL_MINUTES,
  CODES_PER_HOUR,
  SESSION_TTL_HOURS,
} from "@/lib/screen/config";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export class RateLimitedError extends Error {}

/** Creates a 6-digit code for the email and returns it (caller emails it). */
export async function issueCode(email: string): Promise<string> {
  const recent = await queryRows<{ n: string }>(
    "SELECT count(*)::text AS n FROM login_codes WHERE email = ? AND created_at > now() - interval '1 hour'",
    [email],
  );
  if (Number(recent[0]?.n ?? 0) >= CODES_PER_HOUR) throw new RateLimitedError("Too many codes requested.");
  const id = randomUUID();
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await executeQuery(
    `INSERT INTO login_codes (id, email, code_hash, expires_at)
     VALUES (?, ?, ?, now() + interval '${CODE_TTL_MINUTES} minutes')`,
    [id, email, sha256(`${id}:${code}`)],
  );
  return code;
}

/** Checks the latest unused code for the email. Returns true once, then the code is spent. */
export async function verifyCode(email: string, code: string): Promise<"ok" | "invalid" | "expired" | "locked"> {
  const rows = await queryRows<{ id: string; code_hash: string; attempts: number; expired: boolean }>(
    `SELECT id, code_hash, attempts, (expires_at < now()) AS expired
       FROM login_codes WHERE email = ? AND used_at IS NULL
      ORDER BY created_at DESC LIMIT 1`,
    [email],
  );
  const row = rows[0];
  if (!row) return "invalid";
  if (row.expired) return "expired";
  if (row.attempts >= CODE_MAX_ATTEMPTS) return "locked";
  const given = Buffer.from(sha256(`${row.id}:${code.trim()}`));
  const expected = Buffer.from(row.code_hash);
  const ok = given.length === expected.length && timingSafeEqual(given, expected);
  if (!ok) {
    await executeQuery("UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?", [row.id]);
    return row.attempts + 1 >= CODE_MAX_ATTEMPTS ? "locked" : "invalid";
  }
  await executeQuery("UPDATE login_codes SET used_at = now() WHERE id = ?", [row.id]);
  return "ok";
}

export interface ScreenSession {
  email: string;
  candidateId: string | null;
  candidateName: string;
  role: string;
  hiringThreadUrl: string | null;
  isTest: boolean;
}

export async function createSession(email: string, profile: CandidateProfile): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await executeQuery(
    `INSERT INTO login_sessions (token_hash, email, candidate_id, candidate_name, role, hiring_thread_url, is_test, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, now() + interval '${SESSION_TTL_HOURS} hours')`,
    [sha256(token), email, profile.candidateId, profile.name, profile.role, profile.hiringThreadUrl, profile.isTest],
  );
  return token;
}

/** Sessions travel in the x-screen-session header (works inside the Kylon frame, where cookies may be blocked). */
export async function sessionFromRequest(request: Request): Promise<ScreenSession | null> {
  const token = request.headers.get("x-screen-session")?.trim();
  if (!token || token.length > 200) return null;
  const rows = await queryRows<{
    email: string;
    candidate_id: string | null;
    candidate_name: string;
    role: string;
    hiring_thread_url: string | null;
    is_test: boolean;
  }>(
    `SELECT email, candidate_id, candidate_name, role, hiring_thread_url, is_test
       FROM login_sessions WHERE token_hash = ? AND expires_at > now()`,
    [sha256(token)],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    email: row.email,
    candidateId: row.candidate_id,
    candidateName: row.candidate_name,
    role: row.role,
    hiringThreadUrl: row.hiring_thread_url,
    isTest: row.is_test,
  };
}
