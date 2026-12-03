import { fail, handle, ok, readJsonObject } from "@/lib/hiring/http";
import { isTranslatedEntity } from "@/lib/hiring/server";
import { translateNow } from "@/lib/hiring/translate";

export const maxDuration = 300;

/** Translates the named rows now if their text has no current translation. Called by the page when someone opens it. */
export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > 60) {
    return fail("Expected `items`: 1 to 60 rows as { entity, id }.", 400);
  }
  for (const item of items as { entity?: unknown; id?: unknown }[]) {
    if (!item || !isTranslatedEntity(item.entity) || typeof item.id !== "string" || !item.id) {
      return fail("Each item needs entity (interviews|candidates|rubric_versions) and id.", 400);
    }
  }
  return handle(async () => ok(await translateNow(items as { entity: "interviews" | "candidates" | "rubric_versions"; id: string }[])));
}
