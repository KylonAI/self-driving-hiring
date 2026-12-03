import { fail, handle, ok, readJsonObject } from "@/lib/hiring/http";
import { getInterview, updateRecord } from "@/lib/hiring/server";

type Context = { params: Promise<{ interviewId: string }> };

export async function GET(_request: Request, context: Context) {
  const { interviewId } = await context.params;
  return handle(async () => {
    const interview = await getInterview(interviewId);
    return interview ? ok({ entity_id: "interviews", record_id: interviewId, interview }) : fail("Interview not found.", 404);
  });
}

export async function PATCH(request: Request, context: Context) {
  const { interviewId } = await context.params;
  const body = await readJsonObject(request);
  if (!body || !body.data || typeof body.data !== "object" || Array.isArray(body.data)) {
    return fail("Expected a JSON body with an object `data`.", 400);
  }
  return handle(async () => {
    if (!(await getInterview(interviewId))) return fail("Interview not found.", 404);
    const interview = await updateRecord("interviews", interviewId, body.data as Record<string, unknown>);
    return ok({ entity_id: "interviews", record_id: interviewId, interview });
  });
}
