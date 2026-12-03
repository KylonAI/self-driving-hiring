import "server-only";

import {
  pendingTranslationsFor,
  writeTranslations,
  type PendingTranslation,
  type TranslationWrite,
} from "./server";
import type { TranslatedEntity } from "./types";

// Translation on demand: when someone opens a page, the browser names the rows
// on screen whose text has no current translation, and this translates just
// those with Claude and saves them. Nothing runs on a schedule.

const MODEL = "claude-sonnet-5-5";
const MAX_FIELD_CHARS = 12000;
const CONCURRENCY = 6;

const GUIDE = `You translate internal hiring records for a small hiring team. Each input row has text fields that may be in Chinese, English or mixed.
For every field return two versions:
- "zh": Simplified Chinese. If the field is already Chinese, return it unchanged.
- "en": English. If the field is already English, return it unchanged.
Rules:
- Translate faithfully. Do not summarise, add, soften or drop anything, including scores, numbers, dates, currencies (keep ₹, $, Cr, L) and percentages.
- Keep personal names, company, school and product names, emails, URLs, handles and code as written. In English, write Chinese personal names in pinyin (李峥嵘 -> Li Zhengrong); in Chinese, keep Latin names as written.
- Keep line breaks, "- " bullets and numbering exactly as in the source.
- Use plain, professional recruiting language. Common terms: 一面 Round 1, 二面 Round 2, 终面 final round, 面试官 interviewer, 初评 first-pass review, 校准 calibration, 岗位匹配 role fit, 实习 internship, 纪要 recap.
- If a person's gender is unclear, use "they" in English, never "he/she" or "her/his".
- The title field looks like "<name> · <role>"; translate only the role part.
Return ONLY a JSON array, one object per input row, in input order: [{"entity":"...","id":"...","zh":{"<field>":"..."},"en":{"<field>":"..."}}]. Every input field must appear in both zh and en.`;

/** First complete JSON array in the text, respecting strings. */
function extractJsonArray(text: string): unknown {
  const start = text.indexOf("[");
  if (start < 0) throw new Error(`model returned no JSON array: ${text.slice(0, 160)}`);
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let index = start; index < text.length; index += 1) {
    const ch = text[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') inString = true;
    else if (ch === "[" || ch === "{") depth += 1;
    else if (ch === "]" || ch === "}") {
      depth -= 1;
      if (depth === 0) return JSON.parse(text.slice(start, index + 1));
    }
  }
  throw new Error("model JSON array was cut off");
}

async function translateRow(row: PendingTranslation): Promise<TranslationWrite | null> {
  const proxy = (process.env.PROXY_API_BASE ?? "").replace(/\/$/, "");
  const token = process.env.KYLON_API_TOKEN ?? "";
  if (!proxy || !token) throw new Error("model proxy is not configured for this App");
  const input = [{
    entity: row.entity,
    id: row.id,
    fields: Object.fromEntries(Object.entries(row.fields).map(([key, value]) => [key, value.slice(0, MAX_FIELD_CHARS)])),
  }];
  const response = await fetch(`${proxy}/proxy/anthropic-vertex/v1/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "x-api-key": token, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 16000,
      messages: [{ role: "user", content: `${GUIDE}\n\nInput rows:\n${JSON.stringify(input)}` }],
    }),
  });
  if (!response.ok) throw new Error(`model ${response.status}: ${(await response.text()).slice(0, 200)}`);
  const body = (await response.json()) as { content?: { type: string; text?: string }[] };
  const text = (body.content ?? []).filter((part) => part.type === "text").map((part) => part.text ?? "").join("");
  const parsed = extractJsonArray(text);
  const got = (Array.isArray(parsed) ? parsed : []).find(
    (item: { entity?: string; id?: string }) => item?.entity === row.entity && item?.id === row.id,
  ) as { zh?: Record<string, unknown>; en?: Record<string, unknown> } | undefined;
  if (!got) return null;
  const zh: Record<string, string> = {};
  const en: Record<string, string> = {};
  for (const field of Object.keys(row.fields)) {
    const z = got.zh?.[field];
    const e = got.en?.[field];
    if (typeof z !== "string" || typeof e !== "string" || !z.trim() || !e.trim()) return null;
    zh[field] = z;
    en[field] = e;
  }
  return { entity: row.entity, id: row.id, hash: row.hash, zh, en };
}

export async function translateNow(refs: { entity: TranslatedEntity; id: string }[]) {
  const pending = await pendingTranslationsFor(refs);
  const writes: TranslationWrite[] = pending
    .filter((row) => Object.keys(row.fields).length === 0)
    .map((row) => ({ entity: row.entity, id: row.id, hash: row.hash, zh: {}, en: {} }));
  const work = pending.filter((row) => Object.keys(row.fields).length > 0);
  const failed: string[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, work.length) }, async () => {
      while (next < work.length) {
        const row = work[next];
        next += 1;
        try {
          const done = await translateRow(row);
          if (done) writes.push(done);
          else failed.push(`${row.entity}/${row.id}`);
        } catch (error) {
          console.error("[interviews-app] translate", row.entity, row.id, error);
          failed.push(`${row.entity}/${row.id}`);
        }
      }
    }),
  );
  const results = writes.length ? await writeTranslations(writes) : [];
  return {
    pending: pending.length,
    written: results.filter((result) => result.status === "written").length,
    failed,
  };
}
