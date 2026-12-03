import { createSession, verifyCode } from "@/lib/screen/auth";
import { findCandidateByEmail } from "@/lib/screen/candidates";
import { normalizeEmail } from "@/lib/screen/config";
import { json, readJson, sameOrigin } from "@/lib/screen/http";

export const dynamic = "force-dynamic";

const MESSAGES = {
  invalid: "That code is not right. Check the latest email from us.",
  expired: "That code has expired. Request a new one.",
  locked: "Too many wrong attempts. Request a new code.",
} as const;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const body = await readJson(request);
  const email = normalizeEmail(body.email);
  const code = typeof body.code === "string" ? body.code.replace(/\D/g, "") : "";
  if (!email || code.length !== 6) return json({ error: "invalid", message: "Enter the 6-digit code." }, 400);
  const result = await verifyCode(email, code);
  if (result !== "ok") return json({ error: result, message: MESSAGES[result] }, 401);
  const profile = await findCandidateByEmail(email);
  if (!profile) return json({ error: "not_found", message: "We couldn't find your application." }, 404);
  const token = await createSession(email, profile);
  return json({ token, name: profile.name, role: profile.role });
}
