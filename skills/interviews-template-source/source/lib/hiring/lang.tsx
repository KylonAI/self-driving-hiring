"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from "react";
import { buildUrlStateHref, readUrlState } from "@/lib/url-state";
import { t as translate, type UiKey } from "./i18n";
import { LANGS, type Lang } from "./types";

const STORAGE_KEY = "kylon-interviews-lang";

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: UiKey, vars?: Record<string, string | number>) => string;
  /** App-local href that carries the current language. */
  href: (pathname: string, query?: Record<string, string | null | undefined>) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

function storedLang(): Lang | null {
  if (typeof window === "undefined") return null;
  const value = window.localStorage.getItem(STORAGE_KEY);
  return value === "zh" || value === "en" ? value : null;
}

/** The language lives in the `lang` query key so a shared link opens in the same language. */
export function LangProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hasParam = searchParams.has("lang");
  const lang = readUrlState(searchParams, "lang", LANGS, "zh");

  // A link without `lang` falls back to the last language this browser chose.
  useEffect(() => {
    if (hasParam) {
      window.localStorage.setItem(STORAGE_KEY, lang);
      return;
    }
    const saved = storedLang();
    if (saved && saved !== "zh") {
      router.replace(buildUrlStateHref({ pathname, search: searchParams, hash: window.location.hash }, { lang: saved }) as never, {
        scroll: false,
      });
    }
  }, [hasParam, lang, pathname, router, searchParams]);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      window.localStorage.setItem(STORAGE_KEY, next);
      router.replace(
        buildUrlStateHref({ pathname, search: searchParams, hash: window.location.hash }, { lang: next }) as never,
        { scroll: false },
      );
    },
    [pathname, router, searchParams],
  );

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      href: (target, query = {}) =>
        buildUrlStateHref({ pathname: target }, { ...query, lang: lang === "zh" ? null : lang }),
    }),
    [lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider.");
  return value;
}
