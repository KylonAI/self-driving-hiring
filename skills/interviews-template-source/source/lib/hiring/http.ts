import "server-only";

import { NextResponse } from "next/server";
import { databaseReady, RecordWriteError } from "./server";

const noStore = { "Cache-Control": "private, no-store" };

export function ok(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: noStore });
}

export function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: noStore });
}

/** Runs a handler with the shared database guard and error mapping. */
export async function handle(run: () => Promise<Response>) {
  if (!databaseReady()) return fail("The App database is not connected.", 503);
  try {
    return await run();
  } catch (error) {
    if (error instanceof RecordWriteError) return fail(error.message, error.status);
    console.error("[interviews-app]", error);
    return fail("Unexpected server error.", 500);
  }
}

export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  const body = (await request.json().catch(() => null)) as unknown;
  return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
}
