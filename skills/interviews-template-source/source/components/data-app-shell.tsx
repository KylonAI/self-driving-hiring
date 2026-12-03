"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { UiKey } from "@/lib/hiring/i18n";
import { LangProvider, useLang } from "@/lib/hiring/lang";
import type { Lang } from "@/lib/hiring/types";

type View = "calendar" | "scores" | "interviews" | "candidates" | "rubric";

const navigationItems: { value: View; label: UiKey; path: string }[] = [
  { value: "calendar", label: "calendar", path: "/" },
  { value: "scores", label: "scoreOverview", path: "/scores" },
  { value: "interviews", label: "interviews", path: "/interviews" },
  { value: "candidates", label: "candidates", path: "/candidates" },
  { value: "rubric", label: "rubric", path: "/rubric" },
];

function currentView(pathname: string): View {
  if (pathname.startsWith("/scores")) return "scores";
  if (pathname.startsWith("/interviews")) return "interviews";
  if (pathname.startsWith("/candidates")) return "candidates";
  if (pathname.startsWith("/rubric")) return "rubric";
  return "calendar";
}

export function LanguageSwitch() {
  const { lang, setLang } = useLang();
  return (
    <ToggleGroup
      type="single"
      size="sm"
      value={lang}
      onValueChange={(value) => value && setLang(value as Lang)}
      aria-label="Language / 语言"
    >
      <ToggleGroupItem value="zh" aria-label="中文">中文</ToggleGroupItem>
      <ToggleGroupItem value="en" aria-label="English">EN</ToggleGroupItem>
    </ToggleGroup>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { t, href } = useLang();
  if (pathname === "/present" || pathname.startsWith("/present/")) return children;
  const view = currentView(pathname);

  return (
    <main className="h-screen overflow-hidden bg-background">
      <div className="flex h-full min-h-0 flex-col">
        <header className="shrink-0 border-b border-border bg-background">
          <div className="flex min-w-0 items-center justify-between gap-3 px-4 pt-3 pb-2 lg:px-6">
            <Tabs value={view} className="min-w-0 overflow-x-auto" activationMode="manual">
              <TabsList variant="line" aria-label="Interviews App">
                {navigationItems.map((item) => (
                  <TabsTrigger key={item.value} value={item.value} asChild>
                    <Link href={href(item.path) as never}>{t(item.label)}</Link>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <LanguageSwitch />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
      </div>
    </main>
  );
}

export function DataAppShell({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <LangProvider>
        <Shell>{children}</Shell>
      </LangProvider>
    </Suspense>
  );
}
