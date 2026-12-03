import { sessionFromRequest } from "@/lib/screen/auth";
import { spokenName } from "@/lib/screen/candidates";
import { env, MAX_CALL_SECONDS } from "@/lib/screen/config";
import { json, sameOrigin } from "@/lib/screen/http";
import { activeScreenFor, createScreen } from "@/lib/screen/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const session = await sessionFromRequest(request);
  if (!session) return json({ error: "signed_out" }, 401);
  const publicKey = env("VAPI_PUBLIC_KEY");
  const assistantId = env("VAPI_ASSISTANT_ID");
  if (!publicKey || !assistantId) return json({ error: "unavailable", message: "The voice screen is not available right now." }, 503);

  const existing = await activeScreenFor(session.email);
  // One screen per candidate. A screen that never connected can be resumed.
  if (existing && !(existing.status === "started" && !existing.vapi_call_id)) {
    return json({ error: "already_done", message: "You have already completed the voice screen. Thank you!" }, 409);
  }
  const screen = existing ?? (await createScreen(session));
  return json({
    screenId: screen.id,
    publicKey,
    assistantId,
    overrides: {
      variableValues: {
        candidateName: spokenName({ candidateId: null, name: session.candidateName, role: session.role, hiringThreadUrl: null, isTest: session.isTest }),
        role: session.role,
      },
      metadata: { screenId: screen.id },
      maxDurationSeconds: MAX_CALL_SECONDS,
    },
  });
}
