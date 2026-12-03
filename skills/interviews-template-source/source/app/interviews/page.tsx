"use client";

import { Maximize2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { LoadError, useLocalized } from "@/components/hiring-ui";
import { DataTable, type DataTableTitleAction } from "@/components/ui/data-table";
import type { DataColumn } from "@/components/ui/data-types";
import { useInterviews } from "@/lib/hiring/client";
import { fieldLabel, locale, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Interview } from "@/lib/hiring/types";

export default function InterviewsPage() {
  const router = useRouter();
  const { lang, t, href } = useLang();
  const localized = useLocalized();
  const query = useInterviews();

  const columns = useMemo<DataColumn<Interview>[]>(() => {
    const when = new Intl.DateTimeFormat(locale(lang), {
      month: "short",
      day: "numeric",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    const select = (field: string, width: number, attr: keyof Interview): DataColumn<Interview> => ({
      key: field,
      label: fieldLabel(lang, "interviews", field),
      type: "select",
      width,
      config: { options: optionsFor(lang, "interviews", field) },
      getValue: (row) => (row[attr] as string | null) ?? null,
    });
    const score = (field: string, attr: keyof Interview): DataColumn<Interview> => ({
      key: field,
      label: fieldLabel(lang, "interviews", field),
      type: "number",
      width: 96,
      getValue: (row) => (row[attr] as number | null) ?? null,
    });
    return [
      {
        key: "title",
        label: fieldLabel(lang, "interviews", "title"),
        type: "text",
        width: 260,
        getValue: (row) => localized(row.translations, "title", row.title),
      },
      {
        key: "start_at",
        label: fieldLabel(lang, "interviews", "start_at"),
        type: "text",
        width: 170,
        getValue: (row) => (row.startAt ? when.format(new Date(row.startAt)) : null),
        compareValue: (row) => (row.startAt ? new Date(row.startAt).getTime() : 0),
      },
      select("status", 110, "status"),
      select("round", 96, "round"),
      {
        key: "interviewer",
        label: fieldLabel(lang, "interviews", "interviewer"),
        type: "user",
        width: 150,
        config: { user_source: "workspace" },
        getValue: (row) => row.interviewer,
      },
      score("overall_score", "overallScore"),
      score("ai_score", "aiScore"),
      select("recommendation", 120, "recommendation"),
      select("calibration_status", 110, "calibrationStatus"),
    ];
  }, [lang, localized]);

  const titleActions = useMemo<DataTableTitleAction<Interview>[]>(
    () => [
      {
        key: "open",
        icon: <Maximize2 />,
        label: t("open"),
        tooltip: t("open"),
        onClick: (row) => router.push(href(`/interviews/${encodeURIComponent(row.id)}`) as never),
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
        titleColumnKey="title"
        getRowId={(row) => row.id}
        getRowTitle={(row) => localized(row.translations, "title", row.title)}
        defaultSort={{ column: "start_at", direction: "desc" }}
        loading={query.isPending}
        titleActions={titleActions}
        columnWidthStorageKey="interviews-list"
        emptyTitle={t("noInterviews")}
        emptyDescription={t("noInterviewsHint")}
      />
    </div>
  );
}
