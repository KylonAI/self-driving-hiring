"use client";

import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parse,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { LoadError, OptionPill, useLocalized, useMemberName } from "@/components/hiring-ui";
import { Button } from "@/components/ui/button";
import { OPTION_COLORS } from "@/components/ui/field-values/shared";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useInterviews } from "@/lib/hiring/client";
import { locale, optionColor, optionLabel, optionsFor } from "@/lib/hiring/i18n";
import { useLang } from "@/lib/hiring/lang";
import type { Interview } from "@/lib/hiring/types";
import { buildUrlStateHref, readUrlState } from "@/lib/url-state";
import { cn } from "@/lib/utils";

export const CALENDAR_VIEWS = ["week", "day", "month"] as const;
type CalendarMode = (typeof CALENDAR_VIEWS)[number];
const STATUS_FILTERS = ["all", "scheduled", "done", "no_show", "cancelled"] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

const HOUR_HEIGHT = 52;
const MIN_EVENT_MINUTES = 25;
const DEFAULT_DURATION_MINUTES = 30;

function parseDateParam(value: string | null): Date {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = parse(value, "yyyy-MM-dd", new Date());
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return startOfDay(new Date());
}

function visibleRange(mode: CalendarMode, anchor: Date) {
  if (mode === "day") return { start: startOfDay(anchor), end: addDays(startOfDay(anchor), 1) };
  if (mode === "week") {
    const start = startOfWeek(anchor, { weekStartsOn: 1 });
    return { start, end: addDays(start, 7) };
  }
  const start = startOfWeek(startOfMonth(anchor), { weekStartsOn: 1 });
  const end = addDays(endOfWeek(endOfMonth(anchor), { weekStartsOn: 1 }), 1);
  return { start, end };
}

interface Placed {
  interview: Interview;
  start: Date;
  end: Date;
  column: number;
  columns: number;
}

/** Lays out one day's interviews side by side where they overlap. */
function layoutDay(items: { interview: Interview; start: Date; end: Date }[]): Placed[] {
  const sorted = [...items].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime());
  const placed: Placed[] = [];
  let cluster: Placed[] = [];
  let clusterEnd = 0;
  const flush = () => {
    const columns = Math.max(1, ...cluster.map((item) => item.column + 1));
    for (const item of cluster) item.columns = columns;
    placed.push(...cluster);
    cluster = [];
  };
  for (const item of sorted) {
    const visualEnd = Math.max(item.end.getTime(), item.start.getTime() + MIN_EVENT_MINUTES * 60_000);
    if (cluster.length && item.start.getTime() >= clusterEnd) flush();
    const taken = new Set(
      cluster
        .filter((other) => Math.max(other.end.getTime(), other.start.getTime() + MIN_EVENT_MINUTES * 60_000) > item.start.getTime())
        .map((other) => other.column),
    );
    let column = 0;
    while (taken.has(column)) column += 1;
    cluster.push({ ...item, column, columns: 1 });
    clusterEnd = Math.max(clusterEnd, visualEnd);
  }
  if (cluster.length) flush();
  return placed;
}

function eventTimes(interview: Interview) {
  if (!interview.startAt) return null;
  const start = new Date(interview.startAt);
  const end = interview.endAt ? new Date(interview.endAt) : new Date(start.getTime() + DEFAULT_DURATION_MINUTES * 60_000);
  return { start, end: end > start ? end : new Date(start.getTime() + DEFAULT_DURATION_MINUTES * 60_000) };
}

function useTimeFormatters() {
  const { lang } = useLang();
  return useMemo(() => {
    const loc = locale(lang);
    const time = new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    return {
      time: (date: Date) => time.format(date),
      hour: (hour: number) => `${String(hour).padStart(2, "0")}:00`,
      weekday: new Intl.DateTimeFormat(loc, { weekday: "short" }),
      monthDay: new Intl.DateTimeFormat(loc, { month: "short", day: "numeric" }),
      month: new Intl.DateTimeFormat(loc, { year: "numeric", month: "long" }),
      full: new Intl.DateTimeFormat(loc, { year: "numeric", month: "short", day: "numeric" }),
    };
  }, [lang]);
}

function timeZoneLabel(lang: "zh" | "en") {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const short = new Intl.DateTimeFormat(locale(lang), { timeZoneName: "short" })
    .formatToParts(new Date())
    .find((part) => part.type === "timeZoneName")?.value;
  return short && short !== zone ? `${zone} (${short})` : zone;
}

function statusClasses(status: string | null) {
  const color = OPTION_COLORS[optionColor("interviews", "status", status) ?? ""] ?? OPTION_COLORS.blue;
  return color;
}

function EventBlock({
  placed,
  compact,
  href,
}: {
  placed: Placed;
  compact: boolean;
  href: string;
}) {
  const { lang } = useLang();
  const localized = useLocalized();
  const memberName = useMemberName();
  const fmt = useTimeFormatters();
  const { interview, start, end } = placed;
  const dayStart = startOfDay(start);
  const startMinutes = (start.getTime() - dayStart.getTime()) / 60_000;
  const endMinutes = Math.min(24 * 60, (end.getTime() - dayStart.getTime()) / 60_000);
  const height = Math.max(MIN_EVENT_MINUTES, endMinutes - startMinutes) * (HOUR_HEIGHT / 60);
  const color = statusClasses(interview.status);
  const title = localized(interview.translations, "title", interview.title);
  const interviewer = memberName(interview.interviewer);
  const cancelled = interview.status === "cancelled";
  const short = height < 44;

  return (
    <Link
      href={href as never}
      className={cn(
        "absolute overflow-hidden rounded-[6px] border-l-[3px] px-1.5 py-1 text-left text-xs leading-4 shadow-[0_0_0_1px_var(--background)] transition-[filter] hover:brightness-[0.97] focus-visible:outline-2 focus-visible:outline-ring",
        color.bg,
        color.text,
        cancelled && "opacity-60",
      )}
      style={{
        top: startMinutes * (HOUR_HEIGHT / 60),
        height,
        left: `calc(${(placed.column / placed.columns) * 100}% + 2px)`,
        width: `calc(${100 / placed.columns}% - 4px)`,
        borderLeftColor: "currentColor",
      }}
      title={`${fmt.time(start)}-${fmt.time(end)} ${title}${interviewer ? ` · ${interviewer}` : ""}`}
    >
      <div className={cn("flex min-w-0 gap-1", short ? "flex-row items-baseline" : "flex-col")}>
        <span className={cn("shrink-0 font-semibold tabular-nums", cancelled && "line-through")}>
          {fmt.time(start)}
          {!short && !compact ? `-${fmt.time(end)}` : ""}
        </span>
        <span className={cn("min-w-0 truncate font-medium text-foreground", cancelled && "line-through")}>{title}</span>
      </div>
      {!short && interviewer ? <div className="truncate text-[11px] text-muted-foreground">{interviewer}</div> : null}
      {!short && !compact && height >= 72 ? (
        <div className="mt-0.5 truncate text-[11px] text-muted-foreground">
          {[optionLabel(lang, "interviews", "round", interview.round), optionLabel(lang, "interviews", "status", interview.status)]
            .filter(Boolean)
            .join(" · ")}
        </div>
      ) : null}
    </Link>
  );
}

function TimeGrid({
  days,
  interviews,
  detailHref,
}: {
  days: Date[];
  interviews: Interview[];
  detailHref: (id: string) => string;
}) {
  const fmt = useTimeFormatters();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const byDay = useMemo(
    () =>
      days.map((day) => {
        const items = interviews
          .map((interview) => {
            const times = eventTimes(interview);
            return times && isSameDay(times.start, day) ? { interview, ...times } : null;
          })
          .filter((item): item is { interview: Interview; start: Date; end: Date } => item != null);
        return layoutDay(items);
      }),
    [days, interviews],
  );

  // Open on the first interview of the range (or 08:00) so the morning is not empty space.
  const firstHour = useMemo(() => {
    const hours = byDay.flat().map((item) => item.start.getHours());
    return hours.length ? Math.min(...hours) : null;
  }, [byDay]);
  const rangeKey = days[0]?.getTime();
  useEffect(() => {
    const target = Math.max(0, (firstHour ?? 8) - 1) * HOUR_HEIGHT;
    scrollRef.current?.scrollTo({ top: target });
  }, [rangeKey, firstHour]);

  const compact = days.length > 1;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-border bg-background">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        <div className={cn("relative", compact ? "min-w-[760px]" : "min-w-0")}>
          <div
            className="sticky top-0 z-20 grid border-b border-border bg-background"
            style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}
          >
            <div />
            {days.map((day) => {
              const today = isSameDay(day, now);
              return (
                <div key={day.toISOString()} className="flex items-baseline gap-1.5 border-l border-border/70 px-2 py-2">
                  <span className={cn("text-xs", today ? "font-semibold text-primary" : "text-muted-foreground")}>
                    {fmt.weekday.format(day)}
                  </span>
                  <span
                    className={cn(
                      "inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-sm font-semibold tabular-nums",
                      today ? "bg-primary text-primary-foreground" : "text-foreground",
                    )}
                  >
                    {format(day, "d")}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="relative grid" style={{ gridTemplateColumns: `56px repeat(${days.length}, minmax(0, 1fr))` }}>
            <div className="relative" style={{ height: 24 * HOUR_HEIGHT }}>
              {Array.from({ length: 24 }, (_, hour) => (
                <div
                  key={hour}
                  className="absolute right-2 -translate-y-1/2 text-[11px] text-muted-foreground tabular-nums"
                  style={{ top: hour * HOUR_HEIGHT }}
                >
                  {hour === 0 ? "" : fmt.hour(hour)}
                </div>
              ))}
            </div>
            {days.map((day, index) => {
              const today = isSameDay(day, now);
              return (
                <div key={day.toISOString()} className="relative border-l border-border/70" style={{ height: 24 * HOUR_HEIGHT }}>
                  {Array.from({ length: 24 }, (_, hour) => (
                    <div
                      key={hour}
                      className="absolute inset-x-0 border-t border-border/50"
                      style={{ top: hour * HOUR_HEIGHT }}
                      aria-hidden
                    />
                  ))}
                  {byDay[index]?.map((placed) => (
                    <EventBlock key={placed.interview.id} placed={placed} compact={compact} href={detailHref(placed.interview.id)} />
                  ))}
                  {today ? (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-10 h-0 border-t-2 border-destructive"
                      style={{ top: nowMinutes * (HOUR_HEIGHT / 60) }}
                      aria-hidden
                    >
                      <span className="absolute -top-[5px] -left-[5px] size-2 rounded-full bg-destructive" />
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MonthGrid({
  anchor,
  range,
  interviews,
  detailHref,
  dayHref,
}: {
  anchor: Date;
  range: { start: Date; end: Date };
  interviews: Interview[];
  detailHref: (id: string) => string;
  dayHref: (day: Date) => string;
}) {
  const fmt = useTimeFormatters();
  const localized = useLocalized();
  const { t } = useLang();
  const days = useMemo(
    () => Array.from({ length: differenceInCalendarDays(range.end, range.start) }, (_, index) => addDays(range.start, index)),
    [range],
  );
  const today = new Date();
  return (
    <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border bg-background">
      <div className="grid min-w-[700px] grid-cols-7">
        {days.slice(0, 7).map((day) => (
          <div key={`h-${day.toISOString()}`} className="border-b border-border px-2 py-1.5 text-xs text-muted-foreground">
            {fmt.weekday.format(day)}
          </div>
        ))}
        {days.map((day) => {
          const items = interviews
            .map((interview) => ({ interview, times: eventTimes(interview) }))
            .filter((item) => item.times && isSameDay(item.times.start, day))
            .sort((a, b) => a.times!.start.getTime() - b.times!.start.getTime());
          const visible = items.slice(0, 4);
          return (
            <div
              key={day.toISOString()}
              className={cn("min-h-[112px] border-b border-l border-border/70 p-1.5 first:border-l-0 [&:nth-child(7n+8)]:border-l-0", !isSameMonth(day, anchor) && "bg-muted/40")}
            >
              <Link
                href={dayHref(day) as never}
                className={cn(
                  "mb-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-semibold tabular-nums hover:bg-accent",
                  isSameDay(day, today) ? "bg-primary text-primary-foreground hover:bg-primary" : isSameMonth(day, anchor) ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {format(day, "d")}
              </Link>
              <div className="flex flex-col gap-0.5">
                {visible.map(({ interview, times }) => {
                  const color = statusClasses(interview.status);
                  return (
                    <Link
                      key={interview.id}
                      href={detailHref(interview.id) as never}
                      className={cn("flex min-w-0 items-baseline gap-1 rounded-[4px] px-1 py-0.5 text-[11px] leading-4 hover:brightness-[0.97]", color.bg)}
                    >
                      <span className={cn("shrink-0 font-semibold tabular-nums", color.text)}>{fmt.time(times!.start)}</span>
                      <span className={cn("truncate text-foreground", interview.status === "cancelled" && "line-through opacity-60")}>
                        {localized(interview.translations, "title", interview.title)}
                      </span>
                    </Link>
                  );
                })}
                {items.length > visible.length ? (
                  <Link href={dayHref(day) as never} className="px-1 text-[11px] text-muted-foreground hover:text-foreground">
                    {t("more", { n: items.length - visible.length })}
                  </Link>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function InterviewCalendar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { lang, t, href } = useLang();
  const fmt = useTimeFormatters();
  const mode = readUrlState(searchParams, "view", CALENDAR_VIEWS, "week");
  const status = readUrlState(searchParams, "status", STATUS_FILTERS, "all");
  const anchor = parseDateParam(searchParams.get("date"));
  const range = useMemo(() => visibleRange(mode, anchor), [mode, anchor.getTime()]); // eslint-disable-line react-hooks/exhaustive-deps

  const query = useInterviews({
    from: addDays(range.start, -1).toISOString(),
    to: addDays(range.end, 1).toISOString(),
  });
  const interviews = useMemo(
    () => (query.data ?? []).filter((interview) => status === "all" || interview.status === status),
    [query.data, status],
  );

  // Phones open on the day view unless the link asks for another one.
  const hasViewParam = searchParams.has("view");
  useEffect(() => {
    if (!hasViewParam && window.innerWidth < 640) {
      router.replace(buildUrlStateHref({ pathname, search: searchParams, hash: window.location.hash }, { view: "day" }) as never, { scroll: false });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const setState = (patch: Record<string, string | null>) =>
    router.replace(buildUrlStateHref({ pathname, search: searchParams, hash: window.location.hash }, patch) as never, {
      scroll: false,
    });
  const shift = (direction: 1 | -1) => {
    const next =
      mode === "day" ? addDays(anchor, direction) : mode === "week" ? addDays(anchor, 7 * direction) : addMonths(anchor, direction);
    setState({ date: format(next, "yyyy-MM-dd") });
  };

  const days = useMemo(
    () => Array.from({ length: mode === "day" ? 1 : 7 }, (_, index) => addDays(range.start, index)),
    [mode, range.start],
  );
  const label =
    mode === "month"
      ? fmt.month.format(anchor)
      : mode === "day"
        ? `${fmt.full.format(anchor)} ${fmt.weekday.format(anchor)}`
        : lang === "zh"
          ? `${format(range.start, "yyyy")}年 ${fmt.monthDay.format(range.start)} 至 ${fmt.monthDay.format(addDays(range.end, -1))}`
          : `${fmt.monthDay.format(range.start)} to ${fmt.monthDay.format(addDays(range.end, -1))}, ${format(range.start, "yyyy")}`;
  const detailHref = (id: string) => href(`/interviews/${encodeURIComponent(id)}`);
  const dayHref = (day: Date) =>
    buildUrlStateHref({ pathname, search: searchParams }, { view: "day", date: format(day, "yyyy-MM-dd") });
  const inRange = interviews.filter((interview) => {
    const times = eventTimes(interview);
    return times && times.start >= range.start && times.start < range.end;
  });

  return (
    <section aria-label={t("calendar")} className="flex min-h-0 flex-1 flex-col gap-3 px-4 py-3 lg:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1">
          <Button size="icon-sm" variant="ghost" aria-label={t("prev")} onClick={() => shift(-1)}>
            <ChevronLeft />
          </Button>
          <Button size="sm" variant="outline" onClick={() => setState({ date: null })}>
            {t("today")}
          </Button>
          <Button size="icon-sm" variant="ghost" aria-label={t("next")} onClick={() => shift(1)}>
            <ChevronRight />
          </Button>
        </div>
        <h1 className="min-w-0 text-lg font-semibold tracking-tight text-foreground">{label}</h1>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <Select value={status} onValueChange={(value) => setState({ status: value === "all" ? null : value })}>
            <SelectTrigger size="sm" className="w-[132px]" aria-label={t("allStatuses")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allStatuses")}</SelectItem>
              {optionsFor(lang, "interviews", "status").map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ToggleGroup
            type="single"
            size="sm"
            value={mode}
            onValueChange={(value) => value && setState({ view: value === "week" ? null : value })}
            aria-label={t("calendar")}
          >
            <ToggleGroupItem value="day">{t("day")}</ToggleGroupItem>
            <ToggleGroupItem value="week">{t("week")}</ToggleGroupItem>
            <ToggleGroupItem value="month">{t("month")}</ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {query.isError ? (
        <LoadError error={query.error} />
      ) : query.isPending ? (
        <Skeleton className="min-h-[520px] flex-1 rounded-lg" />
      ) : mode === "month" ? (
        <MonthGrid anchor={anchor} range={range} interviews={interviews} detailHref={detailHref} dayHref={dayHref} />
      ) : (
        <TimeGrid days={days} interviews={interviews} detailHref={detailHref} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {t("timeZone")}: {timeZoneLabel(lang)}
        </span>
        {!query.isPending && !query.isError && inRange.length === 0 ? <span>{t("noInterviews")}</span> : null}
        <span className="flex flex-wrap items-center gap-1.5">
          {optionsFor(lang, "interviews", "status").map((option) => (
            <OptionPill key={option.id} entity="interviews" field="status" value={option.id} className="h-5 px-2 text-[11px]" />
          ))}
        </span>
      </div>
    </section>
  );
}
