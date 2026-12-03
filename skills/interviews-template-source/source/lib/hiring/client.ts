"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { Candidate, CandidateDetail, Interview, Lang, RubricVersion, Translations } from "./types";

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { headers: { accept: "application/json" }, credentials: "same-origin", cache: "no-store", signal });
  const body = (await response.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!response.ok || !body) {
    const error = new Error(body?.error ?? `Request failed (${response.status})`) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return body;
}

export function useInterviews(range: { from?: string; to?: string } = {}) {
  const query = useQuery({
    queryKey: queryKeys.interviews.list(range),
    queryFn: ({ signal }) => {
      const params = new URLSearchParams();
      if (range.from) params.set("from", range.from);
      if (range.to) params.set("to", range.to);
      const query = params.toString();
      return getJson<{ interviews: Interview[] }>(`/api/interviews${query ? `?${query}` : ""}`, signal).then((body) => body.interviews);
    },
    staleTime: 30_000,
    placeholderData: (previous) => previous,
  });
  useTranslateOnView("interviews", query.data);
  return query;
}

export function useInterview(id: string) {
  const query = useQuery({
    queryKey: queryKeys.interviews.detail(id),
    queryFn: ({ signal }) =>
      getJson<{ interview: Interview }>(`/api/interviews/${encodeURIComponent(id)}`, signal).then((body) => body.interview),
    staleTime: 15_000,
    retry: (count, error) => (error as { status?: number }).status !== 404 && count < 2,
  });
  useTranslateOnView("interviews", query.data ? [query.data] : null);
  return query;
}

export function useCandidates() {
  const query = useQuery({
    queryKey: queryKeys.candidates.list(),
    queryFn: ({ signal }) => getJson<{ candidates: Candidate[] }>("/api/candidates", signal).then((body) => body.candidates),
    staleTime: 30_000,
  });
  useTranslateOnView("candidates", query.data);
  return query;
}

export function useCandidate(id: string) {
  const query = useQuery({
    queryKey: queryKeys.candidates.detail(id),
    queryFn: ({ signal }) =>
      getJson<{ candidate: CandidateDetail }>(`/api/candidates/${encodeURIComponent(id)}`, signal).then((body) => body.candidate),
    staleTime: 15_000,
    retry: (count, error) => (error as { status?: number }).status !== 404 && count < 2,
  });
  useTranslateOnView("candidates", query.data ? [query.data] : null);
  useTranslateOnView("interviews", query.data?.interviews);
  return query;
}

export function useRubricVersions() {
  const query = useQuery({
    queryKey: queryKeys.rubricVersions(),
    queryFn: ({ signal }) =>
      getJson<{ rubric_versions: RubricVersion[] }>("/api/rubric-versions", signal).then((body) => body.rubric_versions),
    staleTime: 60_000,
  });
  useTranslateOnView("rubric_versions", query.data);
  return query;
}

async function patchJson(url: string, data: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", accept: "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ data }),
  });
  const body = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) throw new Error(body?.error ?? `Save failed (${response.status})`);
  return body;
}

export function useUpdateInterview(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => patchJson(`/api/interviews/${encodeURIComponent(id)}`, data),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.interviews.all() });
      void client.invalidateQueries({ queryKey: queryKeys.candidates.all() });
    },
  });
}

export function useUpdateCandidate(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) => patchJson(`/api/candidates/${encodeURIComponent(id)}`, data),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.candidates.all() });
      void client.invalidateQueries({ queryKey: queryKeys.interviews.all() });
    },
  });
}

/**
 * Text for the chosen language. A translation counts only when it was made
 * from the text currently stored; otherwise the original is shown.
 */
export function localizedText(
  lang: Lang,
  translations: Translations | null | undefined,
  field: string,
  original: string | null | undefined,
): { text: string | null; translated: boolean; pending: boolean } {
  if (!original) return { text: null, translated: false, pending: false };
  const candidate = translations && !translations.stale ? translations[lang]?.[field] : undefined;
  if (candidate && candidate.trim()) {
    return { text: candidate, translated: candidate.trim() !== original.trim(), pending: false };
  }
  return { text: original, translated: false, pending: !translations || Boolean(translations.stale) };
}

// ---------------------------------------------------------------------------
// Translation on demand. When rows are on screen and their text has no current
// translation, ask the App to translate them now, then refresh. Each row is
// asked for at most once a minute per open page, so a failure does not loop.

type TranslatableRow = { id: string; translations: Translations | null | undefined };
type TranslatableEntity = "interviews" | "candidates" | "rubric_versions";

const translateAskedAt = new Map<string, number>();
const RETRY_MS = 60_000;
const CHUNK = 20;

export function useTranslateOnView(entity: TranslatableEntity, rows: readonly TranslatableRow[] | null | undefined) {
  const client = useQueryClient();
  const needed = (rows ?? [])
    .filter((row) => row && (!row.translations || row.translations.stale))
    .map((row) => row.id);
  const signature = needed.join(",");
  useEffect(() => {
    if (!signature) return;
    const now = Date.now();
    const ids = signature.split(",").filter((id) => {
      const key = `${entity}/${id}`;
      const asked = translateAskedAt.get(key);
      if (asked && now - asked < RETRY_MS) return false;
      translateAskedAt.set(key, now);
      return true;
    });
    if (!ids.length) return;
    let cancelled = false;
    void (async () => {
      let written = 0;
      for (let start = 0; start < ids.length; start += CHUNK) {
        const items = ids.slice(start, start + CHUNK).map((id) => ({ entity, id }));
        try {
          const response = await fetch("/api/translations/run", {
            method: "POST",
            headers: { "Content-Type": "application/json", accept: "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ items }),
          });
          const body = (await response.json().catch(() => null)) as { written?: number } | null;
          written += body?.written ?? 0;
          if (written && !cancelled) {
            void client.invalidateQueries({ queryKey: queryKeys.interviews.all() });
            void client.invalidateQueries({ queryKey: queryKeys.candidates.all() });
            void client.invalidateQueries({ queryKey: queryKeys.rubricVersions() });
            written = 0;
          }
        } catch {
          // Leave the original text on screen; the next visit after a minute asks again.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [client, entity, signature]);
}
