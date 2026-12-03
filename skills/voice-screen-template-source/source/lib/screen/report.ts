import "server-only";

import { kylonApi, testThreadRootId } from "@/lib/screen/config";
import type { ScreenScores } from "@/lib/screen/scoring";
import type { ScreenRow } from "@/lib/screen/store";

const REC_LABEL: Record<string, { label: string; tone: "success" | "warning" | "danger" }> = {
  strong: { label: "Strong match", tone: "success" },
  possible: { label: "Possible match", tone: "warning" },
  weak: { label: "Weak match", tone: "danger" },
};

function slug(s: string) {
  return (
    s
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "candidate"
  );
}

/** Copies the recording into #hiring files so it outlives the voice provider's retention window. */
export async function uploadRecording(
  screen: ScreenRow,
  audio: { bytes: Buffer; mimeType: string },
): Promise<string | null> {
  const { base, token, workspaceId, roomId } = kylonApi();
  const ext = audio.mimeType.includes("webm")
    ? "webm"
    : audio.mimeType.includes("mp4") || audio.mimeType.includes("aac")
      ? "m4a"
      : audio.mimeType.includes("mpeg")
        ? "mp3"
        : audio.mimeType.includes("ogg")
          ? "ogg"
          : "wav";
  const date = (screen.started_at ?? new Date()).toISOString().slice(0, 10);
  const name = `voice-screens/${date}-${slug(screen.candidate_name)}-${screen.id.slice(0, 8)}.${ext}`;
  const headers = { "x-api-key": token, "content-type": "application/json" };
  const step1 = await fetch(`${base}/workspaces/${workspaceId}/files/upload-url`, {
    method: "POST",
    headers,
    body: JSON.stringify({ path: `rooms/${roomId}/${name}`, contentType: audio.mimeType, contentLength: audio.bytes.length }),
  });
  if (!step1.ok) {
    console.warn(JSON.stringify({ at: "uploadRecording.url", status: step1.status, body: (await step1.text()).slice(0, 200) }));
    return null;
  }
  const { uploadUrl, gcsKey } = (await step1.json()) as { uploadUrl: string; gcsKey: string };
  const put = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "content-type": audio.mimeType },
    body: new Uint8Array(audio.bytes),
  });
  if (!put.ok) {
    console.warn(JSON.stringify({ at: "uploadRecording.put", status: put.status }));
    return null;
  }
  const confirm = await fetch(`${base}/workspaces/${workspaceId}/files/confirm`, {
    method: "POST",
    headers,
    body: JSON.stringify({ name, mime_type: audio.mimeType, size_bytes: audio.bytes.length, gcs_key: gcsKey, room_id: roomId }),
  });
  if (!confirm.ok) {
    console.warn(JSON.stringify({ at: "uploadRecording.confirm", status: confirm.status, body: (await confirm.text()).slice(0, 200) }));
    return null;
  }
  const json = (await confirm.json()) as { file?: { id?: string } };
  return json.file?.id ?? null;
}

function threadTarget(hiringThreadUrl: string | null, isTest: boolean, defaultRoom: string) {
  if (isTest) {
    const root = testThreadRootId();
    return { roomId: defaultRoom, parentId: root ?? null };
  }
  const m = (hiringThreadUrl ?? "").match(/\/rooms\/([A-Za-z0-9]+)\/threads\/([A-Za-z0-9]+)/);
  return m ? { roomId: m[1], parentId: m[2] } : { roomId: defaultRoom, parentId: null };
}

function mmss(seconds: number | null) {
  if (seconds == null) return "unknown length";
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Posts the result card into the candidate's #hiring thread (no agent is woken). */
export async function postResultCard(input: {
  screen: ScreenRow;
  scores: ScreenScores | null;
  hiringThreadUrl: string | null;
  recordingFileId: string | null;
  durationSeconds: number | null;
  scoringError: string | null;
}): Promise<string | null> {
  const { base, token, workspaceId, roomId } = kylonApi();
  const appId = process.env.KYLON_APP_ID ?? "";
  const { screen, scores } = input;
  const target = threadTarget(input.hiringThreadUrl, screen.is_test, roomId);
  const rec = scores ? REC_LABEL[scores.recommendation] : null;
  const name = screen.candidate_name || screen.email;
  const recordLink = `/workspaces/${workspaceId}/rooms/${roomId}/threads/pending/app_record/${encodeURIComponent(
    `${appId}/screens/${screen.id}`,
  )}`;

  const blocks: unknown[] = [
    {
      type: "item",
      title: `Voice screen: ${name}${screen.is_test ? " (test)" : ""}`,
      subtitle: `${screen.role} · ${mmss(input.durationSeconds)}`,
      ...(rec ? { status: { label: rec.label, tone: rec.tone } } : { status: { label: "Not scored", tone: "muted" } }),
    },
  ];
  if (scores) {
    blocks.push({
      type: "stats",
      items: [
        { label: "English", value: `${scores.english}/5` },
        { label: "Clarity", value: `${scores.clarity}/5`, hint: "how easily the team understands them" },
        { label: "Responsiveness", value: `${scores.responsiveness}/5` },
        { label: "Technical", value: `${scores.technical}/5` },
      ],
    });
    const lines = [`**Overall ${scores.overall}/5.** ${scores.summary}`];
    if (scores.strengths.length) lines.push("", "Strengths:", ...scores.strengths.map((s) => `- ${s}`));
    if (scores.concerns.length) lines.push("", "Concerns:", ...scores.concerns.map((s) => `- ${s}`));
    if (scores.integrity_notes) lines.push("", `Integrity: ${scores.integrity_notes}`);
    blocks.push({ type: "markdown", content: lines.join("\n") });
  } else {
    blocks.push({
      type: "alert",
      tone: "warning",
      text: `Scoring failed (${input.scoringError ?? "unknown error"}). The transcript and recording are saved.`,
    });
  }
  if (input.recordingFileId) {
    blocks.push({
      type: "audio",
      src: `/preview/workspaces/${workspaceId}/files/${input.recordingFileId}?room=${roomId}`,
      caption: `Recording · ${mmss(input.durationSeconds)}`,
    });
  }
  blocks.push({
    type: "stack",
    direction: "horizontal",
    blocks: [{ type: "item", title: "Transcript and scores", link: recordLink, media: { type: "icon", name: "file-text" } }],
  });

  const fallback = scores
    ? `Voice screen for ${name}: ${rec?.label}. English ${scores.english}/5, clarity ${scores.clarity}/5, responsiveness ${scores.responsiveness}/5, technical ${scores.technical}/5, overall ${scores.overall}/5. ${scores.summary}`
    : `Voice screen for ${name} finished; scoring failed, transcript and recording saved.`;
  const res = await fetch(`${base}/workspaces/${workspaceId}/rooms/${target.roomId}/messages/ui`, {
    method: "POST",
    headers: { "x-api-key": token, "content-type": "application/json" },
    body: JSON.stringify({ fallback_text: fallback, blocks, ...(target.parentId ? { parent_id: target.parentId } : {}) }),
  });
  if (!res.ok) {
    console.warn(JSON.stringify({ at: "postResultCard", status: res.status, body: (await res.text()).slice(0, 300) }));
    return null;
  }
  const json = (await res.json()) as { message?: { id?: string }; id?: string; warnings?: unknown };
  if (json.warnings) console.warn(JSON.stringify({ at: "postResultCard.warnings", warnings: json.warnings }));
  return json.message?.id ?? json.id ?? null;
}
