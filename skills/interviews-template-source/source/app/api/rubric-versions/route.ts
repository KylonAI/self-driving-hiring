import { handle, ok } from "@/lib/hiring/http";
import { listRubricVersions } from "@/lib/hiring/server";

export async function GET() {
  return handle(async () => ok({ entity_id: "rubric_versions", rubric_versions: await listRubricVersions() }));
}
