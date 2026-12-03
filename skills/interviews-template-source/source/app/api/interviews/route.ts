import { fail, handle, ok } from "@/lib/hiring/http";
import { listInterviews } from "@/lib/hiring/server";

const isInstant = (value: string | null) => value == null || !Number.isNaN(new Date(value).getTime());

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const from = params.get("from");
  const to = params.get("to");
  if (!isInstant(from) || !isInstant(to)) return fail("from and to must be ISO timestamps.", 400);
  return handle(async () => {
    const interviews = await listInterviews({ from: from ?? undefined, to: to ?? undefined });
    return ok({ entity_id: "interviews", interviews });
  });
}
