import { after } from "next/server";
import { finalizeScreen } from "@/lib/screen/finalize";
import { json, readJson } from "@/lib/screen/http";
import { getScreenByCall } from "@/lib/screen/store";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Vapi server events. Only the call id is taken from the payload; everything
 * else is re-read from Vapi with our own key, so a forged event can do no harm.
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  const message = (body.message ?? {}) as { type?: string; call?: { id?: string } };
  if (message.type !== "end-of-call-report" || typeof message.call?.id !== "string") return json({ ok: true });
  const screen = await getScreenByCall(message.call.id);
  if (!screen) return json({ ok: true });
  after(async () => {
    try {
      // Give the candidate's page time to upload its recording first; finalize is a no-op if that already happened.
      await new Promise((r) => setTimeout(r, 120_000));
      await finalizeScreen(screen.id);
    } catch (error) {
      console.warn(JSON.stringify({ at: "vapi-events", error: String(error) }));
    }
  });
  return json({ ok: true });
}
