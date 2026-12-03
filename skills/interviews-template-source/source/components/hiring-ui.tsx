"use client";

import { ListTree } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useKylonWorkspaceContext, useWorkspaceMemberProfiles } from "@/components/providers/kylon-workspace-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { OPTION_COLORS } from "@/components/ui/field-values/shared";
import { localizedText } from "@/lib/hiring/client";
import { optionColor, optionLabel } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Translations } from "@/lib/hiring/types";
import { appRecordThreadHref, openKylonUrl } from "@/lib/kylon/bridge";
import { cn } from "@/lib/utils";

export function OptionPill({ entity, field, value, className }: { entity: string; field: string; value: string | null | undefined; className?: string }) {
  const { lang } = useLang();
  const label = optionLabel(lang, entity, field, value);
  if (!label) return null;
  const color = OPTION_COLORS[optionColor(entity, field, value) ?? ""] ?? { bg: "bg-muted", text: "text-muted-foreground" };
  return (
    <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap", color.bg, color.text, className)}>
      {label}
    </span>
  );
}

export function useMemberName() {
  const members = useWorkspaceMemberProfiles();
  return (userId: string | null | undefined) => (userId ? members.get(userId)?.name ?? null : null);
}

export function MemberName({ userId }: { userId: string | null | undefined }) {
  const name = useMemberName()(userId);
  const members = useWorkspaceMemberProfiles();
  const avatar = userId ? members.get(userId)?.avatarUrl : undefined;
  const { t } = useLang();
  if (!userId) return <span className="text-muted-foreground">{t("empty")}</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      {avatar ? <img src={avatar} alt="" className="size-5 rounded-full object-cover" /> : null}
      <span>{name ?? userId}</span>
    </span>
  );
}

/** Long text in the chosen language, with a way back to the original when it is a translation. */
export function LocalizedBlock({
  translations,
  field,
  original,
  emptyText,
}: {
  translations: Translations | null | undefined;
  field: string;
  original: string | null | undefined;
  emptyText?: string;
}) {
  const { lang, t } = useLang();
  const [showOriginal, setShowOriginal] = useState(false);
  const localized = localizedText(lang, translations, field, original);
  if (!localized.text) return <p className="text-sm text-muted-foreground">{emptyText ?? t("empty")}</p>;
  const text = showOriginal ? original : localized.text;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm leading-6 whitespace-pre-wrap text-foreground">{text}</p>
      {localized.translated ? (
        <button
          type="button"
          className="w-fit text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          onClick={() => setShowOriginal((value) => !value)}
        >
          {showOriginal ? t("showTranslation") : t("showOriginal")}
        </button>
      ) : localized.pending ? (
        <span className="text-xs text-muted-foreground">{t("translatingNote")}</span>
      ) : null}
    </div>
  );
}

/** Short text (titles, locations) in the chosen language, falling back to the original. */
export function useLocalized() {
  const { lang } = useLang();
  return (translations: Translations | null | undefined, field: string, original: string | null | undefined) =>
    localizedText(lang, translations, field, original).text ?? original ?? "";
}

export function DiscussButton({ entity, recordId }: { entity: string; recordId: string }) {
  const workspace = useKylonWorkspaceContext();
  const { t } = useLang();
  if (!workspace) return null;
  const href = appRecordThreadHref(workspace, entity, recordId);
  return (
    <Button asChild size="sm" variant="secondary">
      <a
        href={href}
        onClick={(event) => {
          if (openKylonUrl(href)) event.preventDefault();
        }}
      >
        <ListTree className="size-3.5" />
        {t("discuss")}
      </a>
    </Button>
  );
}

export function Section({ title, action, children, className }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 border-t border-border pt-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function FieldRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(96px,140px)_1fr] items-baseline gap-3 py-1 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-foreground">{children}</dd>
    </div>
  );
}

export function ExternalLink({ href, children }: { href: string | null | undefined; children: ReactNode }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-2 hover:underline">
      {children}
    </a>
  );
}

export function LoadError({ error }: { error: unknown }) {
  const { t } = useLang();
  return (
    <Alert variant="danger">
      <AlertTitle>{t("loadError")}</AlertTitle>
      <AlertDescription>{error instanceof Error ? error.message : String(error)}</AlertDescription>
    </Alert>
  );
}

export function formatScore(value: number | null | undefined) {
  if (value == null) return null;
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
}
