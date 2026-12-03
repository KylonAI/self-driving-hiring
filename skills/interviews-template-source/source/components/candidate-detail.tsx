"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useCandidate, useUpdateCandidate } from "@/lib/hiring/client";
import { fieldLabel, locale, optionLabel, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";

export function CandidateDetail({ candidateId }: { candidateId: string }) {
  const { lang, t, href } = useLang();
  const localized = useLocalized();
  const query = useCandidate(candidateId);
  const update = useUpdateCandidate(candidateId);

  if (query.isPending) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-48" />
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
  const candidate = query.data;
  const when = new Intl.DateTimeFormat(locale(lang), { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
      <Link href={href("/candidates") as never} className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        {t("candidates")}
      </Link>
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <OptionPill entity="candidates" field="stage" value={candidate.stage} />
          {candidate.role ? <span className="text-sm text-muted-foreground">{optionLabel(lang, "candidates", "role", candidate.role)}</span> : null}
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">{candidate.name}</h1>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <DiscussButton entity="candidates" recordId={candidate.id} />
        </div>
      </header>

      <Section title={t("basics")}>
        <dl className="flex flex-col">
          <FieldRow label={fieldLabel(lang, "candidates", "stage")}>
            <Select
              value={candidate.stage ?? "__none"}
              disabled={update.isPending}
              onValueChange={(value) =>
                update.mutate(
                  { stage: value === "__none" ? null : value },
                  { onSuccess: () => toast.success(t("saved")), onError: (error) => toast.error(`${t("saveFailed")}: ${error.message}`) },
                )
              }
            >
              <SelectTrigger size="sm" className="h-7 min-w-28 border-transparent px-2 shadow-none hover:border-input" aria-label={fieldLabel(lang, "candidates", "stage")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">{t("empty")}</SelectItem>
                {optionsFor(lang, "candidates", "stage").map((option) => (
                  <SelectItem key={option.id} value={option.id}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "candidates", "email")}>{candidate.email ?? <span className="text-muted-foreground">{t("empty")}</span>}</FieldRow>
          <FieldRow label={fieldLabel(lang, "candidates", "location")}>
            {localized(candidate.translations, "location", candidate.location) || <span className="text-muted-foreground">{t("empty")}</span>}
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "candidates", "education")}>
            {localized(candidate.translations, "education", candidate.education) || <span className="text-muted-foreground">{t("empty")}</span>}
          </FieldRow>
          <FieldRow label={fieldLabel(lang, "candidates", "source")}>{optionLabel(lang, "candidates", "source", candidate.source) ?? t("empty")}</FieldRow>
          <FieldRow label={fieldLabel(lang, "candidates", "owner")}><MemberName userId={candidate.owner} /></FieldRow>
          {candidate.resumeUrl ? (
            <FieldRow label={t("resume")}><ExternalLink href={candidate.resumeUrl}>{t("open")}</ExternalLink></FieldRow>
          ) : null}
          {candidate.hiringThreadUrl ? (
            <FieldRow label={t("hiringThread")}><ExternalLink href={candidate.hiringThreadUrl}>{t("open")}</ExternalLink></FieldRow>
          ) : null}
        </dl>
      </Section>

      <Section title={fieldLabel(lang, "candidates", "background")}>
        <LocalizedBlock translations={candidate.translations} field="background" original={candidate.background} />
      </Section>

      <Section title={fieldLabel(lang, "candidates", "notes")}>
        <LocalizedBlock translations={candidate.translations} field="notes" original={candidate.notes} emptyText={t("none")} />
      </Section>

      <Section title={t("interviewsOfCandidate")}>
        {candidate.interviews.length ? (
          <ul className="flex flex-col divide-y divide-border/70">
            {candidate.interviews.map((interview) => (
              <li key={interview.id}>
                <Link
                  href={href(`/interviews/${encodeURIComponent(interview.id)}`) as never}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm hover:bg-accent/40"
                >
                  <span className="w-44 text-muted-foreground tabular-nums">{interview.startAt ? when.format(new Date(interview.startAt)) : t("empty")}</span>
                  <span className="min-w-0 flex-1 font-medium">{localized(interview.translations, "title", interview.title)}</span>
                  <OptionPill entity="interviews" field="status" value={interview.status} />
                  {interview.overallScore != null ? (
                    <span className="tabular-nums">{fieldLabel(lang, "interviews", "overall_score")} {formatScore(interview.overallScore)}</span>
                  ) : interview.aiScore != null ? (
                    <span className="text-muted-foreground tabular-nums">First pass {formatScore(interview.aiScore)}</span>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t("none")}</p>
        )}
      </Section>
    </article>
  );
}
