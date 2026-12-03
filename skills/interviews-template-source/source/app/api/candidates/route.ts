import { handle, ok } from "@/lib/hiring/http";
import { listCandidates } from "@/lib/hiring/server";

export async function GET() {
  return handle(async () => ok({ entity_id: "candidates", candidates: await listCandidates() }));
}
