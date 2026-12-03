import { fail, handle, ok, readJsonObject } from "@/lib/hiring/http";
import { getCandidate, updateRecord } from "@/lib/hiring/server";

type Context = { params: Promise<{ candidateId: string }> };

export async function GET(_request: Request, context: Context) {
  const { candidateId } = await context.params;
  return handle(async () => {
    const candidate = await getCandidate(candidateId);
    return candidate ? ok({ entity_id: "candidates", record_id: candidateId, candidate }) : fail("Candidate not found.", 404);
  });
}

export async function PATCH(request: Request, context: Context) {
  const { candidateId } = await context.params;
  const body = await readJsonObject(request);
  if (!body || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return fail("Expected a JSON body with an object `data`.", 400);
  }
  return handle(async () => {
    if (!(await getCandidate(candidateId))) return fail("Candidate not found.", 404);
    const candidate = await updateRecord("candidates", candidateId, body.data as Record<string, unknown>);
    return ok({ entity_id: "candidates", record_id: candidateId, candidate });
  });
}
