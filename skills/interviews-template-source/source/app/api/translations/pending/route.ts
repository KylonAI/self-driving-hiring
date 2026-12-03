import { fail, handle, ok } from "@/lib/hiring/http";
import { listPendingTranslations } from "@/lib/hiring/server";

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("limit");
  const limit = raw == null ? 20 : Number(raw);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) return fail("limit must be an integer from 1 to 100.", 400);
  return handle(async () => ok(await listPendingTranslations(limit)));
}
