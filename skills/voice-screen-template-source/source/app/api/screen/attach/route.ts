import { sessionFromRequest } from "@/lib/screen/auth";
import { json, readJson, sameOrigin } from "@/lib/screen/http";
import { attachCall, getScreen } from "@/lib/screen/store";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const session = await sessionFromRequest(request);
  if (!session) return json({ error: "signed_out" }, 401);
  const body = await readJson(request);
  const screenId = typeof body.screenId === "string" ? body.screenId : "";
  const callId = typeof body.callId === "string" ? body.callId : "";
  const screen = screenId ? await getScreen(screenId) : null;
  if (!screen || screen.email !== session.email || !/^[A-Za-z0-9-]{8,64}$/.test(callId)) {
    return json({ error: "not_found" }, 404);
  }
  await attachCall(screen.id, callId);
  return json({ ok: true });
}
