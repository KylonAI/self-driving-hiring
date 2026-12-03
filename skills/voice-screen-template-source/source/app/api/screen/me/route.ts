import { sessionFromRequest } from "@/lib/screen/auth";
import { json } from "@/lib/screen/http";
import { activeScreenFor } from "@/lib/screen/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = await sessionFromRequest(request);
  if (!session) return json({ error: "signed_out" }, 401);
  const screen = await activeScreenFor(session.email);
  return json({
    name: session.candidateName,
    role: session.role,
    screen: screen ? { id: screen.id, status: screen.status } : null,
  });
}
