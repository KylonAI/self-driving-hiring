"use client";

import { LoadError, LocalizedBlock, MemberName, OptionPill, Section } from "@/components/hiring-ui";
import { Skeleton } from "@/components/ui/skeleton";
import { useRubricVersions } from "@/lib/hiring/client";
import { fieldLabel, locale } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";

export default function RubricPage() {
  const { lang, t } = useLang();
  const query = useRubricVersions();
  const date = new Intl.DateTimeFormat(locale(lang), { year: "numeric", month: "short", day: "numeric" });
  const label = (field: string) => fieldLabel(lang, "rubric_versions", field);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6">
        {query.isPending ? (
          <Skeleton className="h-64" />
        ) : query.isError ? (
          <LoadError error={query.error} />
        ) : query.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("none")}</p>
        ) : (
          query.data.map((version) => (
            <article key={version.id} className="flex flex-col gap-3">
              <header className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight">{version.version}</h2>
                <OptionPill entity="rubric_versions" field="status" value={version.status} />
                {version.approvedBy ? (
                  <span className="text-sm text-muted-foreground">
                    {label("approved_by")}: <MemberName userId={version.approvedBy} />
                    {version.approvedAt ? ` · ${date.format(new Date(version.approvedAt))}` : ""}
                  </span>
                ) : null}
              </header>
              {version.agreement ? (
                <p className="text-sm text-muted-foreground">
                  {label("agreement")}: {version.agreement}
                </p>
              ) : null}
              <Section title={label("rubric")}>
                <LocalizedBlock translations={version.translations} field="rubric" original={version.rubric} />
              </Section>
              {version.changeReason ? (
                <Section title={label("change_reason")}>
                  <LocalizedBlock translations={version.translations} field="change_reason" original={version.changeReason} />
                </Section>
              ) : null}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
