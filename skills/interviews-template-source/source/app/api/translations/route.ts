import { fail, handle, ok, readJsonObject } from "@/lib/hiring/http";
import { isTranslatedEntity, writeTranslations, type TranslationWrite } from "@/lib/hiring/server";

const isStringMap = (value: unknown): value is Record<string, string> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value) &&
  Object.values(value as Record<string, unknown>).every((item) => typeof item === "string");

export async function POST(request: Request) {
  const body = await readJsonObject(request);
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return fail("Expected `items`: 1 to 100 translations.", 400);
  }
  for (const item of items as TranslationWrite[]) {
    if (!item || !isTranslatedEntity(item.entity) || typeof item.id !== "string" ||
      typeof item.hash !== "string" || !isStringMap(item.zh) || !isStringMap(item.en)) {
      return fail("Each item needs entity (interviews|candidates|rubric_versions), id, hash, zh and en string maps.", 400);
    }
  }
  return handle(async () => {
    const results = await writeTranslations(items as TranslationWrite[]);
    return ok({ results, written: results.filter((result) => result.status === "written").length });
  });
}
