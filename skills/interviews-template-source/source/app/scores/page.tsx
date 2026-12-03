"use client";

import { Maximize2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { LoadError, useLocalized } from "@/components/hiring-ui";
import { DataTable, type DataTableTitleAction } from "@/components/ui/data-table";
import type { DataColumn } from "@/components/ui/data-types";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useInterviews } from "@/lib/hiring/client";
import { fieldLabel, locale, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Interview } from "@/lib/hiring/types";
import { buildUrlStateHref, readUrlState } from "@/lib/url-state";

const TABS = ["scores", "calibration"] as const;
type Tab = (typeof TABS)[number];

/** The former Data Viewer views 打分 Review and 校准记录, in the chosen language. */
function ScoreOverview() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang, t, href } = useLang();
  const localized = useLocalized();
  const tab = readUrlState(searchParams, "tab", TABS, "scores");
  const query = useInterviews();

  const rows = useMemo(
    () =>
      (query.data ?? []).filter((interview) =>
        tab === "scores" ? interview.status === "done" : Boolean(interview.calibrationStatus),
      ),
    [query.data, tab],
  );

  const columns = useMemo<DataColumn<Interview>[]>(() => {
    const when = new Intl.DateTimeFormat(locale(lang), { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const label = (field: string) => fieldLabel(lang, "interviews", field);
    const select = (field: string, width: number, attr: keyof Interview): DataColumn<Interview> => ({
      key: field, label: label(field), type: "select", width,
      config: { options: optionsFor(lang, "interviews", field) },
      getValue: (row) => (row[attr] as string | null) ?? null,
    });
    const score = (field: string, attr: keyof Interview, width = 92): DataColumn<Interview> => ({
      key: field, label: label(field), type: "number", width,
      getValue: (row) => (row[attr] as number | null) ?? null,
    });
    const text = (field: string, attr: keyof Interview, width = 320): DataColumn<Interview> => ({
      key: field, label: label(field), type: "text", width,
      getValue: (row) => localized(row.translations, field, row[attr] as string | null) || null,
    });
    const plain = (field: string, attr: keyof Interview, width = 110): DataColumn<Interview> => ({
      key: field, label: label(field), type: "text", width,
      getValue: (row) => (row[attr] as string | null) ?? null,
    });
    const url = (field: string, attr: keyof Interview): DataColumn<Interview> => ({
      key: field, label: label(field), type: "url", width: 140,
      getValue: (row) => (row[attr] as string | null) ?? null,
    });
    const title: DataColumn<Interview> = {
      key: "title", label: label("title"), type: "text", width: 240,
      getValue: (row) => localized(row.translations, "title", row.title),
    };
    const interviewer: DataColumn<Interview> = {
      key: "interviewer", label: label("interviewer"), type: "user", width: 140,
      config: { user_source: "workspace" }, getValue: (row) => row.interviewer,
    };
    if (tab === "calibration") {
      return [
        title,
        interviewer,
        select("calibration_status", 110, "calibrationStatus"),
        score("overall_score", "overallScore"),
        score("ai_score_original", "aiScoreOriginal", 110),
        select("calibration_cause", 220, "calibrationCause"),
        text("calibration_note", "calibrationNote"),
        plain("rubric_version", "rubricVersion"),
        plain("calibration_used_in", "calibrationUsedIn", 120),
        url("calibration_thread_url", "calibrationThreadUrl"),
      ];
    }
    return [
      title,
      { key: "candidate_id", label: label("candidate_id"), type: "text", width: 160, getValue: (row) => row.candidateName },
      {
        key: "start_at", label: label("start_at"), type: "text", width: 130,
        getValue: (row) => (row.startAt ? when.format(new Date(row.startAt)) : null),
        compareValue: (row) => (row.startAt ? new Date(row.startAt).getTime() : 0),
      },
      interviewer,
      score("score_role_fit", "scoreRoleFit"),
      score("score_ai_fluency", "scoreAiFluency", 110),
      score("score_communication", "scoreCommunication"),
      score("score_ownership", "scoreOwnership"),
      score("overall_score", "overallScore"),
      select("recommendation", 110, "recommendation"),
      text("review_notes", "reviewNotes"),
      text("meeting_summary", "meetingSummary"),
      score("ai_score", "aiScore"),
      score("ai_score_original", "aiScoreOriginal", 110),
      score("ai_role_fit", "aiRoleFit", 110),
      score("ai_ai_fluency", "aiAiFluency", 130),
      score("ai_communication", "aiCommunication", 110),
      score("ai_ownership", "aiOwnership", 110),
      text("ai_review", "aiReview"),
      select("calibration_status", 110, "calibrationStatus"),
      plain("rubric_version", "rubricVersion"),
      url("summary_source_url", "summarySourceUrl"),
    ];
  }, [lang, localized, tab]);

  const titleActions = useMemo<DataTableTitleAction<Interview>[]>(
    () => [{
      key: "open", icon: <Maximize2 />, label: t("open"), tooltip: t("open"),
      onClick: (row) => router.push(href(`/interviews/${encodeURIComponent(row.id)}`) as never),
    }],
    [href, router, t],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 pt-3">
      <div className="px-4 lg:px-6">
        <ToggleGroup
          type="single"
          size="sm"
          value={tab}
          onValueChange={(value) =>
            value &&
            router.replace(buildUrlStateHref({ pathname, search: searchParams }, { tab: value === "scores" ? null : value }) as never, { scroll: false })
          }
          aria-label={t("scoreOverview")}
        >
          <ToggleGroupItem value="scores">{t("scoresTab")}</ToggleGroupItem>
          <ToggleGroupItem value="calibration">{t("calibrationTab")}</ToggleGroupItem>
        </ToggleGroup>
      </div>
      {query.isError ? <div className="px-4 lg:px-6"><LoadError error={query.error} /></div> : null}
      <DataTable
        key={`${lang}-${tab}`}
        className="min-h-0 flex-1 px-4 lg:px-6 lg:pb-4"
        columns={columns}
        rows={rows}
        titleColumnKey="title"
        getRowId={(row) => row.id}
        getRowTitle={(row) => localized(row.translations, "title", row.title)}
        defaultSort={tab === "scores" ? { column: "start_at", direction: "desc" } : undefined}
        loading={query.isPending}
        titleActions={titleActions}
        columnWidthStorageKey={`score-overview-${tab}`}
        emptyTitle={tab === "scores" ? t("noScores") : t("noCalibrations")}
      />
    </div>
  );
}

export default function ScoresPage() {
  return (
    <Suspense fallback={null}>
      <ScoreOverview />
    </Suspense>
  );
}
