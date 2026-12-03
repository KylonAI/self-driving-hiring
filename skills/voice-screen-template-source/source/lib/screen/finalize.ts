import "server-only";

import { queryRows } from "@/lib/db";
import { interviewerName } from "@/lib/screen/config";
import { postResultCard, uploadRecording } from "@/lib/screen/report";
import { scoreScreen, type ScreenScores } from "@/lib/screen/scoring";
import { claimForScoring, getScreen, saveResult, type ClientLine } from "@/lib/screen/store";
import {
  callDurationSeconds,
  callIsEnded,
  callMessages,
  callRecordingUrl,
  callTranscript,
  getVapiCall,
  type VapiCall,
} from "@/lib/screen/vapi";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MAX_INLINE_AUDIO_BYTES = 18 * 1024 * 1024;

export interface ClientAudio {
  bytes: Buffer;
  mimeType: string;
}

/** Waits briefly until Vapi reports the call as ended. Returns the last state seen. */
async function settledCall(callId: string): Promise<VapiCall | null> {
  let last: VapiCall | null = null;
  for (let i = 0; i < 6; i += 1) {
    try {
      last = await getVapiCall(callId);
    } catch (error) {
      console.warn(JSON.stringify({ at: "settledCall", error: String(error) }));
    }
    if (last && callIsEnded(last)) return last;
    await sleep(4000);
  }
  return last;
}

async function downloadAudio(url: string): Promise<ClientAudio | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) {
      console.warn(JSON.stringify({ at: "downloadAudio", status: res.status }));
      return null;
    }
    const bytes = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    const mimeType = type.startsWith("audio/") ? type.split(";")[0] : url.includes(".mp3") ? "audio/mpeg" : "audio/wav";
    return { bytes, mimeType };
  } catch (error) {
    console.warn(JSON.stringify({ at: "downloadAudio", error: String(error) }));
    return null;
  }
}

function clientTranscriptText(lines: ClientLine[]): string {
  return lines
    .map((l) => {
      const s = Math.max(0, Math.round(l.t));
      const stamp = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
      return `[${stamp}] ${l.role === "user" ? "Candidate" : interviewerName()}: ${l.text}`;
    })
    .join("\n");
}

async function hiringThreadFor(email: string): Promise<string | null> {
  const rows = await queryRows<{ hiring_thread_url: string | null }>(
    "SELECT hiring_thread_url FROM login_sessions WHERE email = ? ORDER BY created_at DESC LIMIT 1",
    [email],
  );
  return rows[0]?.hiring_thread_url ?? null;
}

export type FinalizeOutcome = "done" | "failed" | "busy" | "missing";

/**
 * Idempotent: gathers the transcript and audio (from Vapi when it kept them,
 * otherwise from what the candidate's browser captured), scores the screen,
 * saves everything and posts the result once.
 */
export async function finalizeScreen(screenId: string, clientAudio: ClientAudio | null = null): Promise<FinalizeOutcome> {
  const screen = await getScreen(screenId);
  if (!screen) return "missing";
  if (screen.status === "done") return "done";
  if (screen.status === "failed" || screen.status === "reset") return "failed";
  if (!(await claimForScoring(screen.id))) return "busy";

  const call = screen.vapi_call_id ? await settledCall(screen.vapi_call_id) : null;
  const vapiTranscript = call ? callTranscript(call) : "";
  const clientLines = screen.client_transcript ?? [];
  const transcript = vapiTranscript || clientTranscriptText(clientLines);
  const duration = (call && callDurationSeconds(call)) ?? screen.client_duration_seconds ?? null;
  const candidateTurns = call && callMessages(call).length
    ? callMessages(call).filter((m) => m.role === "user").length
    : clientLines.filter((l) => l.role === "user").length;
  const base = {
    ended_at: call?.endedAt ? new Date(call.endedAt) : new Date(),
    duration_seconds: duration,
    ended_reason: call?.endedReason ?? null,
    transcript,
    recording_url: call ? callRecordingUrl(call) : null,
  };

  // A call where the candidate barely spoke (mic, audio or network trouble) does not use up their attempt.
  if (candidateTurns < 2 && (duration ?? 0) < 90) {
    await saveResult(screen.id, { ...base, status: "failed", error: "Call too short to assess; the candidate may retry." });
    return "failed";
  }

  const vapiRecording = call ? callRecordingUrl(call) : null;
  const audio = clientAudio ?? (vapiRecording ? await downloadAudio(vapiRecording) : null);
  let scores: ScreenScores | null = null;
  let scoringError: string | null = null;
  try {
    scores = await scoreScreen({
      role: screen.role,
      transcript,
      durationSeconds: duration,
      audioIsCandidateOnly: Boolean(clientAudio),
      audio:
        audio && audio.bytes.length <= MAX_INLINE_AUDIO_BYTES
          ? { mimeType: audio.mimeType, base64: audio.bytes.toString("base64") }
          : null,
    });
  } catch (error) {
    scoringError = error instanceof Error ? error.message : String(error);
  }

  let recordingFileId: string | null = screen.recording_file_id;
  if (audio && !recordingFileId) {
    try {
      recordingFileId = await uploadRecording(screen, audio);
    } catch (error) {
      console.warn(JSON.stringify({ at: "finalize.upload", error: String(error) }));
    }
  }

  await saveResult(screen.id, {
    ...base,
    recording_file_id: recordingFileId,
    error: scoringError,
    ...(scores
      ? {
          score_english: scores.english,
          score_clarity: scores.clarity,
          score_responsiveness: scores.responsiveness,
          score_technical: scores.technical,
          score_overall: scores.overall,
          recommendation: scores.recommendation,
          summary: scores.summary,
          strengths: scores.strengths,
          concerns: scores.concerns,
          integrity_notes: scores.integrity_notes || null,
        }
      : {}),
  });

  const fresh = (await getScreen(screen.id)) ?? screen;
  let messageId: string | null = null;
  try {
    messageId = await postResultCard({
      screen: fresh,
      scores,
      hiringThreadUrl: await hiringThreadFor(screen.email),
      recordingFileId,
      durationSeconds: duration,
      scoringError,
    });
  } catch (error) {
    console.warn(JSON.stringify({ at: "finalize.post", error: String(error) }));
  }
  await saveResult(screen.id, { status: "done", hiring_message_id: messageId });
  return "done";
}
