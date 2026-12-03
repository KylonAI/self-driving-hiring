import { issueCode, RateLimitedError } from "@/lib/screen/auth";
import { findCandidateByEmail, spokenName } from "@/lib/screen/candidates";
import { normalizeEmail } from "@/lib/screen/config";
import { sendCodeEmail } from "@/lib/screen/email";
import { json, readJson, sameOrigin } from "@/lib/screen/http";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "forbidden" }, 403);
  const email = normalizeEmail((await readJson(request)).email);
  if (!email) return json({ error: "invalid_email", message: "Enter a valid email address." }, 400);
  let profile;
  try {
    profile = await findCandidateByEmail(email);
  } catch {
    return json({ error: "unavailable", message: "Sign-in is temporarily unavailable. Please try again in a few minutes." }, 503);
  }
  if (!profile) {
    return json(
      {
        error: "not_found",
        message: "We couldn't find an application with this email. Use the email on the resume you sent us.",
      },
      404,
    );
  }
  try {
    const code = await issueCode(email);
    await sendCodeEmail(email, code, spokenName(profile));
  } catch (error) {
    if (error instanceof RateLimitedError) {
      return json({ error: "rate_limited", message: "Too many codes requested. Please wait an hour and try again." }, 429);
    }
    console.warn(JSON.stringify({ at: "request-code", error: String(error) }));
    return json({ error: "send_failed", message: "We couldn't send the code. Please try again shortly." }, 502);
  }
  return json({ ok: true });
}
