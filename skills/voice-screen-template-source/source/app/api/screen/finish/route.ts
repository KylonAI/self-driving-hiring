import { after } from "next/server";
import { sessionFromRequest } from "@/lib/screen/auth";
import { finalizeScreen, type ClientAudio } from "@/lib/screen/finalize";
import { json, sameOrigin } from "@/lib/screen/http";
import { uploadRecording } from "@/lib/screen/report";
import { getScreen, saveResult, type ClientLine } from "@/lib/screen/store";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

function parseLines(raw: unknown): ClientLine[] {
  if (typeof raw !== "string") return [];
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return [];
    return value
      .slice(0, 400)
      .map((x) => x as Record<string, unknown>)
      .filter((x) => (x.role === "user" || x.role === "assistant") && typeof x.text === "string")
      .map((x) => ({ role: x.role as ClientLine["role"], text: String(x.text).slice(0, 4000), t: Number(x.t) || 0 }));
  } catch {
    return [];
  }
}

/**
 * Called by the candidate's page when the call ends, with the live transcript
 * and the candidate's microphone recording (multipart form).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const session = await sessionFromRequest(request);
  if (!session) return json({ error: "signed_out" }, 401);
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  const screenId = String(form.get("screenId") ?? "");
  const screen = screenId ? await getScreen(screenId) : null;
  if (!screen || screen.email !== session.email) return json({ error: "not_found" }, 404);

  const lines = parseLines(form.get("transcript"));
  const seconds = Math.min(3600, Math.max(0, Math.round(Number(form.get("durationSeconds")) || 0)));
  if (screen.status === "started" || screen.status === "in_call") {
    await saveResult(screen.id, { client_transcript: lines, client_duration_seconds: seconds || null });
  }

  let audio: ClientAudio | null = null;
  const file = form.get("audio");
  if (file instanceof Blob && file.size > 0 && file.size <= MAX_AUDIO_BYTES) {
    const mimeType = (file.type || "audio/webm").split(";")[0];
    if (mimeType.startsWith("audio/")) audio = { bytes: Buffer.from(await file.arrayBuffer()), mimeType };
  }
  // Keep the recording safe before answering, then score after the response so the candidate is not kept waiting.
  if (audio && !screen.recording_file_id) {
    try {
      const fileId = await uploadRecording(screen, audio);
      if (fileId) await saveResult(screen.id, { recording_file_id: fileId });
    } catch (error) {
      console.warn(JSON.stringify({ at: "finish.upload", error: String(error) }));
    }
  }
  after(async () => {
    try {
      await finalizeScreen(screen.id, audio);
    } catch (error) {
      console.warn(JSON.stringify({ at: "finish.finalize", error: String(error) }));
    }
  });
  return json({ ok: true });
}
