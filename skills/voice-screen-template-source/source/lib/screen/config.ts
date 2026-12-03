import "server-only";

/** Interviews App that owns candidate records (set INTERVIEWS_APP_ID to its App id). */
export const INTERVIEWS_APP_ID = process.env.INTERVIEWS_APP_ID ?? "";

/** Company name shown to candidates and used in the scoring prompt. */
export function companyName(): string {
  return env("COMPANY_NAME") ?? "Our team";
}

/** The AI interviewer's first name, as set up in the voice assistant. */
export function interviewerName(): string {
  return env("INTERVIEWER_NAME") ?? "Jamie";
}

/** Where candidates can write with questions. */
export function hiringEmail(): string | undefined {
  return env("HIRING_EMAIL");
}

export const CODE_TTL_MINUTES = 10;
export const CODE_MAX_ATTEMPTS = 5;
export const CODES_PER_HOUR = 5;
export const SESSION_TTL_HOURS = 3;
export const MAX_CALL_SECONDS = 600;

export const ROLE_LABELS: Record<string, string> = {
  gtm_intern: "GTM Engineer (intern)",
  fde: "Forward Deployed Engineer",
  fde_intern: "Forward Deployed Engineer (intern)",
  ai_product: "AI Product",
  product_ft: "Product (full-time)",
  sales: "Sales",
  intern_other: "Intern",
};

export function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

export function kylonApi() {
  const base = env("KYLON_API_BASE") ?? env("P2_API_BASE");
  const token = env("KYLON_API_TOKEN");
  const workspaceId = env("KYLON_WORKSPACE_ID");
  const roomId = env("KYLON_ROOM_ID");
  if (!base || !token || !workspaceId || !roomId) {
    throw new Error("Kylon API environment is not configured.");
  }
  return { base: base.replace(/\/+$/, ""), token, workspaceId, roomId };
}

/** Emails that may sign in for testing; they map to a test profile, never a real candidate. */
export function testEmails(): Set<string> {
  return new Set(
    (env("VOICE_TEST_EMAILS") ?? "")
      .split(",")
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean),
  );
}

/** Thread where results of test sessions are posted. */
export function testThreadRootId(): string | undefined {
  return env("VOICE_TEST_THREAD_ROOT");
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}
