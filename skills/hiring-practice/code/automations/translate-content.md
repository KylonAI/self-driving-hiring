# Interviews · translate content

**Goal:** For teams that work in two languages, every interview, candidate and rubric version in the Interviews App has its free text in both languages, so the App's language switch shows complete records, also for rows nobody has opened yet. Optional: skip it if the team works in one language.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Cron, hourly (`40 * * * *`) | the hiring agent | nothing | Interviews App `translations` column only, through `POST /api/translations` |

The App already translates on demand: when someone opens a page, it translates the rows on screen that have no current translation (`app/api/translations/run`, `lib/hiring/translate.ts`). This Automation fills in the rest in the background. Both write the same derived `translations` column, keyed by a hash of the source text, so neither overwrites newer text and running both is safe.

## Steps

1. **List what is pending:** `GET /api/translations/pending?limit=40` on the Interviews App. Each item carries `entity` (`interviews`, `candidates` or `rubric_versions`), `id`, the non-empty source fields and their `hash`. Nothing pending: stop.
2. **Translate** in one tool-free model call per batch of up to 10 rows, using the same rules as the `GUIDE` in `lib/hiring/translate.ts`: two versions per field, faithful (no summarising, nothing added or dropped, numbers and currencies unchanged), names, emails, URLs and code kept as written, line breaks and bullets kept, "they" when a person's gender is unclear, and for titles (`<name> · <role>`) only the role part translated. Ask for a JSON array, one object per row, in input order.
3. **Validate** in code: one object per input row, every input field present in both languages, no empty strings. Drop a row that fails rather than saving half of it; it shows up in pending again next run.
4. **Save:** `POST /api/translations` with `items: [{ entity, id, hash, zh: {...}, en: {...} }]` (up to 100). A row whose text changed since it was listed is skipped as stale by the App and is retried next run.
5. **Repeat** steps 1 to 4 while `remaining` is above zero, at most 5 batches per run. Log counts (translated, stale, failed) and exit with an error if a save failed.

## Never

- Write any field except `translations`. The save route writes that derived column directly and never wakes record-change Automations.
- Translate into a language the team did not choose at install. If the team's two languages are not Chinese and English, change the two language keys in the App (`lib/hiring/i18n.ts`, `lib/hiring/translate.ts`) and here together.
- Post in any Room or contact anyone.

## Rehearsal

With `DRY_RUN = true`, list pending rows and show the translation for two of them (one interview, one candidate) without saving. Then run once for real and open those two records in the App with the language switch.

## Process text

> Every hour: lists Interviews App rows whose free text has no current translation, translates them into the team's two languages with the same rules the App uses on demand (faithful, names and numbers unchanged), and saves them through the App's translations route. Only the derived translations column is written; stale rows are skipped and retried. No posts, no emails.
