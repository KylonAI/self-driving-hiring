import "server-only";

import { INTERVIEWS_APP_ID, ROLE_LABELS, kylonApi, testEmails } from "@/lib/screen/config";

export interface CandidateProfile {
  candidateId: string | null;
  name: string;
  role: string; // English role label for the interviewer
  hiringThreadUrl: string | null;
  isTest: boolean;
}

interface InterviewsCandidate {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
  hiringThreadUrl?: string;
}

/** Reads candidates through the Interviews App's own API (it owns these records). */
async function listCandidates(): Promise<InterviewsCandidate[]> {
  const { base, token, workspaceId } = kylonApi();
  const path = `/workspaces/${workspaceId}/apps/${INTERVIEWS_APP_ID}/api`;
  const res = await fetch(`${base}${path}`, {
    method: "POST",
    headers: { "x-api-key": token, "content-type": "application/json" },
    body: JSON.stringify({ method: "GET", path: "/api/candidates" }),
    cache: "no-store",
  });
  if (!res.ok) {
    console.warn(JSON.stringify({ at: "listCandidates", path, status: res.status }));
    throw new Error(`Interviews API returned ${res.status}`);
  }
  const json = (await res.json()) as {
    result?: { response?: { ok?: boolean; status?: number; body?: unknown } };
  };
  const out = json.result?.response;
  if (!out?.ok) {
    console.warn(JSON.stringify({ at: "listCandidates", path, appStatus: out?.status }));
    throw new Error(`Interviews API call failed (${out?.status ?? "unknown"})`);
  }
  const body = out.body as { candidates?: InterviewsCandidate[] } | InterviewsCandidate[];
  return Array.isArray(body) ? body : (body.candidates ?? []);
}

function firstName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "there";
  // Latin names: first word; CJK names: keep as written.
  return /^[\x00-\x7F]+$/.test(trimmed) ? trimmed.split(/\s+/)[0] : trimmed;
}

export function spokenName(profile: CandidateProfile): string {
  return firstName(profile.name);
}

export async function findCandidateByEmail(email: string): Promise<CandidateProfile | null> {
  if (testEmails().has(email)) {
    return { candidateId: null, name: "Test Candidate", role: ROLE_LABELS.fde, hiringThreadUrl: null, isTest: true };
  }
  const candidates = await listCandidates();
  const match = candidates.find((c) => (c.email ?? "").trim().toLowerCase() === email);
  if (!match) return null;
  return {
    candidateId: match.id ?? null,
    name: (match.name ?? "").trim(),
    role: ROLE_LABELS[match.role ?? ""] ?? "the role you applied for",
    hiringThreadUrl: match.hiringThreadUrl ?? null,
    isTest: false,
  };
}
