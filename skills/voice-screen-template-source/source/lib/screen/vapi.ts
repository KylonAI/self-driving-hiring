import "server-only";

import { env, interviewerName } from "@/lib/screen/config";

export interface VapiMessage {
  role?: string;
  message?: string;
  secondsFromStart?: number;
}

export interface VapiCall {
  id: string;
  status?: string;
  endedReason?: string;
  startedAt?: string;
  endedAt?: string;
  assistantId?: string;
  metadata?: Record<string, unknown>;
  assistantOverrides?: { metadata?: Record<string, unknown> };
  recordingUrl?: string;
  transcript?: string;
  messages?: VapiMessage[];
  artifact?: {
    recordingUrl?: string;
    transcript?: string;
    messages?: VapiMessage[];
    recording?: { mono?: { combinedUrl?: string } };
  };
}

export async function getVapiCall(callId: string): Promise<VapiCall | null> {
  const key = env("VAPI_API_KEY");
  if (!key) throw new Error("Vapi is not configured.");
  if (!/^[A-Za-z0-9-]{8,64}$/.test(callId)) return null;
  const res = await fetch(`https://api.vapi.ai/call/${callId}`, {
    headers: { authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    console.warn(JSON.stringify({ at: "getVapiCall", status: res.status }));
    throw new Error(`Vapi returned ${res.status}`);
  }
  return (await res.json()) as VapiCall;
}

export function callScreenId(call: VapiCall): string | null {
  const meta = call.metadata ?? call.assistantOverrides?.metadata ?? {};
  const id = (meta as Record<string, unknown>).screenId;
  return typeof id === "string" ? id : null;
}

export function callRecordingUrl(call: VapiCall): string | null {
  return call.artifact?.recording?.mono?.combinedUrl ?? call.artifact?.recordingUrl ?? call.recordingUrl ?? null;
}

export function callMessages(call: VapiCall): VapiMessage[] {
  return (call.artifact?.messages ?? call.messages ?? []).filter(
    (m) => (m.role === "user" || m.role === "bot" || m.role === "assistant") && (m.message ?? "").trim(),
  );
}

/** Readable transcript with mm:ss stamps; the interviewer's name for its lines. */
export function callTranscript(call: VapiCall): string {
  const msgs = callMessages(call);
  if (!msgs.length) return (call.artifact?.transcript ?? call.transcript ?? "").trim();
  return msgs
    .map((m) => {
      const s = Math.max(0, Math.round(m.secondsFromStart ?? 0));
      const stamp = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      const who = m.role === "user" ? "Candidate" : interviewerName();
      return `[${stamp}] ${who}: ${(m.message ?? "").trim()}`;
    })
    .join("\n");
}

export function callDurationSeconds(call: VapiCall): number | null {
  if (!call.startedAt || !call.endedAt) return null;
  const ms = Date.parse(call.endedAt) - Date.parse(call.startedAt);
  return Number.isFinite(ms) && ms >= 0 ? Math.round(ms / 1000) : null;
}

export function callIsEnded(call: VapiCall): boolean {
  return call.status === "ended";
}
