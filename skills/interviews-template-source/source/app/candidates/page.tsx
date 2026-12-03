"use client";

import { Maximize2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { LoadError, useLocalized } from "@/components/hiring-ui";
import { DataTable, type DataTableTitleAction } from "@/components/ui/data-table";
import type { DataColumn } from "@/components/ui/data-types";
import { useCandidates } from "@/lib/hiring/client";
import { fieldLabel, locale, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Candidate } from "@/lib/hiring/types";

export default function CandidatesPage() {
  const router = useRouter();
  const { lang, t, href } = useLang();
  const localized = useLocalized();
  const query = useCandidates();

  const columns = useMemo<DataColumn<Candidate>[]>(() => {
    const date = new Intl.DateTimeFormat(locale(lang), { year: "numeric", month: "short", day: "numeric" });
    const select = (field: string, width: number, attr: keyof Candidate): DataColumn<Candidate> => ({
      key: field,
      label: fieldLabel(lang, "candidates", field),
      type: "select",
      width,
      config: { options: optionsFor(lang, "candidates", field) },
      getValue: (row) => (row[attr] as string | null) ?? null,
    });
    const text = (field: string, width: number, attr: keyof Candidate): DataColumn<Candidate> => ({
      key: field,
      label: fieldLabel(lang, "candidates", field),
      type: "text",
      width,
      getValue: (row) => localized(row.translations, field, row[attr] as string | null) || null,
    });
    return [
      { key: "name", label: fieldLabel(lang, "candidates", "name"), type: "text", width: 200, getValue: (row) => row.name },
      select("stage", 110, "stage"),
      select("role", 180, "role"),
      text("location", 150, "location"),
      text("background", 320, "background"),
      select("source", 150, "source"),
      {
        key: "owner",
        label: fieldLabel(lang, "candidates", "owner"),
        type: "user",
        width: 140,
        config: { user_source: "workspace" },
        getValue: (row) => row.owner,
      },
      {
        key: "created_at",
        label: fieldLabel(lang, "candidates", "created_at"),
        type: "text",
        width: 130,
        getValue: (row) => (row.createdAt ? date.format(new Date(row.createdAt)) : null),
        compareValue: (row) => (row.createdAt ? new Date(row.createdAt).getTime() : 0),
      },
    ];
  }, [lang, localized]);

  const titleActions = useMemo<DataTableTitleAction<Candidate>[]>(
    () => [
      {
        key: "open",
        icon: <Maximize2 />,
        label: t("open"),
        tooltip: t("open"),
        onClick: (row) => router.push(href(`/candidates/${encodeURIComponent(row.id)}`) as never),
      },
    ],
    [href, router, t],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 pt-4">
      {query.isError ? (
        <div className="px-4 lg:px-6">
          <LoadError error={query.error} />
        </div>
      ) : null}
      <DataTable
        key={lang}
        className="min-h-0 flex-1 px-4 lg:px-6 lg:pb-4"
        columns={columns}
        rows={query.data ?? []}
        titleColumnKey="name"
        getRowId={(row) => row.id}
        getRowTitle={(row) => row.name}
        defaultSort={{ column: "created_at", direction: "desc" }}
        loading={query.isPending}
        titleActions={titleActions}
        columnWidthStorageKey="candidates-list"
        emptyTitle={t("none")}
      />
    </div>
  );
}
