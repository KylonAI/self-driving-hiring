"use client";

import { ArrowLeft, CalendarDays, ExternalLink as ExternalIcon, Video } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import {
  DiscussButton,
  ExternalLink,
  FieldRow,
  formatScore,
  LoadError,
  LocalizedBlock,
  MemberName,
  OptionPill,
  Section,
  useLocalized,
} from "@/components/hiring-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useInterview, useUpdateInterview } from "@/lib/hiring/client";
import { fieldLabel, locale, optionLabel, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Interview } from "@/lib/hiring/types";
import { cn } from "@/lib/utils";

const DIMENSIONS = [
  { field: "score_role_fit", human: "scoreRoleFit", ai: "aiRoleFit" },
  { field: "score_ai_fluency", human: "scoreAiFluency", ai: "aiAiFluency" },
  { field: "score_communication", human: "scoreCommunication", ai: "aiCommunication" },
  { field: "score_ownership", human: "scoreOwnership", ai: "aiOwnership" },
] as const;

function useWhen() {
  const { lang } = useLang();
  return (interview: Interview) => {
    if (!interview.startAt) return null;
    const start = new Date(interview.startAt);
    const end = interview.endAt ? new Date(interview.endAt) : null;
    const loc = locale(lang);
    const day = new Intl.DateTimeFormat(loc, { year: "numeric", month: "short", day: "numeric", weekday: "short" }).format(start);
    const time = new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "short" });
    const startTime = new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(start);
    return `${day} ${startTime}${end ? `-${time.format(end)}` : ""}`;
  };
}

function ScoreCell({ value, muted }: { value: number | null; muted?: boolean }) {
  const formatted = formatScore(value);
  return (
    <span className={cn("tabular-nums", formatted ? (muted ? "text-muted-foreground" : "font-semibold text-foreground") : "text-muted-foreground/60")}>
      {formatted ?? "-"}
    </span>
  );
}

function ScoreForm({ interview, onDone }: { interview: Interview; onDone: () => void }) {
  const { lang, t } = useLang();
  const update = useUpdateInterview(interview.id);
  const [draft, setDraft] = useState(() => ({
    scoreRoleFit: interview.scoreRoleFit?.toString() ?? "",
    scoreAiFluency: interview.scoreAiFluency?.toString() ?? "",
    scoreCommunication: interview.scoreCommunication?.toString() ?? "",
    scoreOwnership: interview.scoreOwnership?.toString() ?? "",
    overallScore: interview.overallScore?.toString() ?? "",
    recommendation: interview.recommendation ?? "",
    reviewNotes: interview.reviewNotes ?? "",
  }));
  const set = (key: keyof typeof draft) => (value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const invalid = (value: string) => value !== "" && (!Number.isFinite(Number(value)) || Number(value) < 1 || Number(value) > 5);
  const numericKeys = ["scoreRoleFit", "scoreAiFluency", "scoreCommunication", "scoreOwnership", "overallScore"] as const;
  const hasInvalid = numericKeys.some((key) => invalid(draft[key]));

  const save = () => {
    const original: Record<string, string> = {
      scoreRoleFit: interview.scoreRoleFit?.toString() ?? "",
      scoreAiFluency: interview.scoreAiFluency?.toString() ?? "",
      scoreCommunication: interview.scoreCommunication?.toString() ?? "",
      scoreOwnership: interview.scoreOwnership?.toString() ?? "",
      overallScore: interview.overallScore?.toString() ?? "",
      recommendation: interview.recommendation ?? "",
      reviewNotes: interview.reviewNotes ?? "",
    };
    const changes = Object.fromEntries(Object.entries(draft).filter(([key, value]) => value !== original[key]));
    if (!Object.keys(changes).length) return onDone();
    update.mutate(changes, {
      onSuccess: () => {
        toast.success(t("saved"));
        onDone();
      },
      onError: (error) => toast.error(`${t("saveFailed")}: ${error.message}`),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[...DIMENSIONS.map((dimension) => ({ key: dimension.human, field: dimension.field })), { key: "overallScore" as const, field: "overall_score" }].map(
          ({ key, field }) => (
            <label key={key} className="flex flex-col gap-1 text-xs text-muted-foreground">
              {fieldLabel(lang, "interviews", field)}
              <Input
                inputMode="decimal"
                type="number"
                min={1}
                max={5}
                step={0.5}
                value={draft[key]}
                aria-invalid={invalid(draft[key])}
                onChange={(event) => set(key)(event.target.value)}
              />
            </label>
          ),
        )}
      </div>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        {fieldLabel(lang, "interviews", "recommendation")}
        <Select value={draft.recommendation || "__none"} onValueChange={(value) => set("recommendation")(value === "__none" ? "" : value)}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__none">{t("empty")}</SelectItem>
            {optionsFor(lang, "interviews", "recommendation").map((option) => (
              <SelectItem key={option.id} value={option.id}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
      <label className="flex flex-col gap-1 text-xs text-muted-foreground">
        {fieldLabel(lang, "interviews", "review_notes")}
        <Textarea rows={4} value={draft.reviewNotes} onChange={(event) => set("reviewNotes")(event.target.value)} />
      </label>
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={update.isPending || hasInvalid}>
          {update.isPending ? t("saving") : t("save")}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone} disabled={update.isPending}>
          {t("cancel")}
        </Button>
      </div>
    </div>
  );
}

function InlineSelect({ interview, field, attr }: { interview: Interview; field: "status" | "round"; attr: "status" | "round" }) {
  const { lang, t } = useLang();
  const update = useUpdateInterview(interview.id);
  return (
    <Select
      value={interview[attr] ?? "__none"}
      onValueChange={(value) =>
        update.mutate(
          { [attr]: value === "__none" ? null : value },
          { onSuccess: () => toast.success(t("saved")), onError: (error) => toast.error(`${t("saveFailed")}: ${error.message}`) },
        )
      }
      disabled={update.isPending}
    >
      <SelectTrigger size="sm" className="h-7 min-w-28 border-transparent px-2 shadow-none hover:border-input" aria-label={fieldLabel(lang, "interviews", field)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__none">{t("empty")}</SelectItem>
        {optionsFor(lang, "interviews", field).map((option) => (
          <SelectItem key={option.id} value={option.id}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function InterviewDetail({ interviewId, presentation = false }: { interviewId: string; presentation?: boolean }) {
  const { lang, t, href } = useLang();
  const localized = useLocalized();
  const when = useWhen();
  const query = useInterview(interviewId);
  const [editing, setEditing] = useState(false);

  if (query.isPending) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40" />
        <Skeleton className="h-64" />
      </div>
    );
  }
  if (query.isError) {
    const notFound = (query.error as { status?: number }).status === 404;
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        {notFound ? <p className="text-sm text-muted-foreground">{t("notFound")}</p> : <LoadError error={query.error} />}
      </div>
    );
  }

  const interview = query.data;
  const title = localized(interview.translations, "title", interview.title);
  const hasAi = interview.aiScore != null || interview.aiReview || DIMENSIONS.some((d) => interview[d.ai] != null);

  return (
    <article className={cn("mx-auto flex w-full max-w-3xl flex-col gap-5 px-4", presentation ? "py-4" : "py-6")}>
      {!presentation ? (
        <Link href={href("/") as never} className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          {t("calendar")}
        </Link>
      ) : null}

      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <OptionPill entity="interviews" field="status" value={interview.status} />
          {interview.round ? <span className="text-sm text-muted-foreground">{optionLabel(lang, "interviews", "round", interview.round)}</span> : null}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground tabular-nums">{when(interview) ?? t("empty")}</p>
        {!presentation ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <DiscussButton entity="interviews" recordId={interview.id} />
            {interview.meetUrl ? (
              <Button asChild size="sm" variant="outline">
                <a href={interview.meetUrl} target="_blank" rel="noreferrer">
                  <Video className="size-3.5" />
                  {t("joinMeet")}
                </a>
              </Button>
            ) : null}
            {interview.calendarUrl ? (
              <Button asChild size="sm" variant="ghost">
                <a href={interview.calendarUrl} target="_blank" rel="noreferrer">
                  <CalendarDays className="size-3.5" />
                  {t("calendarEvent")}
                </a>
              </Button>
            ) : null}
          </div>
        ) : null}
      </header>

      <Section title={t("basics")}>
        <dl className="flex flex-col">
          <FieldRow label={fieldLabel(lang, "interviews", "candidate_id")}>
            {interview.candidateId ? (
              <Link href={href(`/candidates/${encodeURIComponent(interview.candidateId)}`) as never} className="font-medium text-primary hover:underline">
                {interview.candidateName ?? interview.candidateId}
              </Link>
            ) : (
              <span className="text-muted-foreground">{t("unknownCandidate")}</span>
            )}
            {interview.candidateRole ? (
              <span className="ml-2 text-muted-foreground">{optionLabel(lang, "candidates", "role", interview.candidateRole)}</span>
            ) : null}
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "interviews", "interviewer")}>
            <MemberName userId={interview.interviewer} />
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "interviews", "status")}>
            {presentation ? <OptionPill entity="interviews" field="status" value={interview.status} /> : <InlineSelect interview={interview} field="status" attr="status" />}
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "interviews", "round")}>
            {presentation ? optionLabel(lang, "interviews", "round", interview.round) ?? t("empty") : <InlineSelect interview={interview} field="round" attr="round" />}
          </FieldRow>
        </dl>
      </Section>

      <Section title={fieldLabel(lang, "interviews", "prep_notes")}>
        <LocalizedBlock translations={interview.translations} field="prep_notes" original={interview.prepNotes} emptyText={t("none")} />
      </Section>

      <Section
        title={t("interviewerScores")}
        action={!presentation && !editing ? <Button size="xs" variant="outline" onClick={() => setEditing(true)}>{t("edit")}</Button> : null}
      >
        {editing ? (
          <ScoreForm interview={interview} onDone={() => setEditing(false)} />
        ) : (
          <div className="flex flex-col gap-4">
            <table className="w-full max-w-md text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-1 font-medium">{t("dimension")}</th>
                  <th className="w-20 py-1 text-right font-medium">{t("interviewer")}</th>
                  <th className="w-20 py-1 text-right font-medium">{t("ai")}</th>
                </tr>
              </thead>
              <tbody>
                {DIMENSIONS.map((dimension) => (
                  <tr key={dimension.field} className="border-t border-border/60">
                    <td className="py-1.5">{fieldLabel(lang, "interviews", dimension.field)}</td>
                    <td className="py-1.5 text-right"><ScoreCell value={interview[dimension.human]} /></td>
                    <td className="py-1.5 text-right"><ScoreCell value={interview[dimension.ai]} muted /></td>
                  </tr>
                ))}
                <tr className="border-t border-border">
                  <td className="py-1.5 font-semibold">{fieldLabel(lang, "interviews", "overall_score")}</td>
                  <td className="py-1.5 text-right"><ScoreCell value={interview.overallScore} /></td>
                  <td className="py-1.5 text-right"><ScoreCell value={interview.aiScore} muted /></td>
                </tr>
              </tbody>
            </table>
            <dl className="flex flex-col">
              <FieldRow label={fieldLabel(lang, "interviews", "recommendation")}>
                {interview.recommendation ? (
                  <OptionPill entity="interviews" field="recommendation" value={interview.recommendation} />
                ) : (
                  <span className="text-muted-foreground">{t("empty")}</span>
                )}
              </FieldRow>
            </dl>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">{fieldLabel(lang, "interviews", "review_notes")}</span>
              <LocalizedBlock translations={interview.translations} field="review_notes" original={interview.reviewNotes} />
            </div>
          </div>
        )}
      </Section>

      <Section title={t("aiReview")}>
        {hasAi ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
              <span>
                {fieldLabel(lang, "interviews", "ai_score")}: <ScoreCell value={interview.aiScore} />
              </span>
              {interview.aiScoreOriginal != null && interview.aiScoreOriginal !== interview.aiScore ? (
                <span className="text-muted-foreground">
                  {t("aiOriginal")}: <ScoreCell value={interview.aiScoreOriginal} muted />
                </span>
              ) : null}
              {interview.rubricVersion ? (
                <span className="text-muted-foreground">
                  {t("rubricVersionUsed")}: {interview.rubricVersion}
                </span>
              ) : null}
            </div>
            <LocalizedBlock translations={interview.translations} field="ai_review" original={interview.aiReview} />
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t("none")}</p>
        )}
      </Section>

      <Section
        title={fieldLabel(lang, "interviews", "meeting_summary")}
        action={
          interview.summarySourceUrl ? (
            <ExternalLink href={interview.summarySourceUrl}>
              <span className="inline-flex items-center gap-1 text-xs">
                {t("recap")}
                <ExternalIcon className="size-3" />
              </span>
            </ExternalLink>
          ) : null
        }
      >
        <LocalizedBlock translations={interview.translations} field="meeting_summary" original={interview.meetingSummary} emptyText={t("none")} />
      </Section>

      {interview.calibrationStatus || interview.calibrationNote || interview.calibrationCause ? (
        <Section title={t("calibration")}>
          <dl className="flex flex-col">
            <FieldRow label={fieldLabel(lang, "interviews", "calibration_status")}>
              <OptionPill entity="interviews" field="calibration_status" value={interview.calibrationStatus} />
            </FieldRow>
            {interview.calibrationCause ? (
              <FieldRow label={fieldLabel(lang, "interviews", "calibration_cause")}>
                {optionLabel(lang, "interviews", "calibration_cause", interview.calibrationCause)}
              </FieldRow>
            ) : null}
            {interview.calibrationUsedIn ? (
              <FieldRow label={fieldLabel(lang, "interviews", "calibration_used_in")}>{interview.calibrationUsedIn}</FieldRow>
            ) : null}
            {interview.calibrationThreadUrl && !presentation ? (
              <FieldRow label={t("calibrationThread")}>
                <ExternalLink href={interview.calibrationThreadUrl}>{t("open")}</ExternalLink>
              </FieldRow>
            ) : null}
          </dl>
          <LocalizedBlock translations={interview.translations} field="calibration_note" original={interview.calibrationNote} emptyText={t("none")} />
        </Section>
      ) : null}
    </article>
  );
}
