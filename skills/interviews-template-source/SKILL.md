---
name: interviews-template-source
description: Source code of the Interviews App (a Kylon custom App) and the steps to build it into a new App with an empty database. Candidates (stage, role, source, owner, thread), interviews (booking, interviewer, meeting recap, interviewer scores beside the agent's first-pass review, calibration) and versioned scoring rubrics that only take effect after a person approves them, with a calendar, a scores page and a Chinese/English switch. Use together with install-hiring, after its design is approved. Use when someone asks to install, rebuild or fork the interviews tracker.
human_description: Builds the App that holds every candidate and interview, keeps your interviewers' scores beside the AI's first pass, and versions your rubric.
---

# Interviews template source

The App source is in `source/` next to this file. Build it only after the install-hiring design (its approval step) is approved.

1. Read `source/TEMPLATE_GUIDE.md` and your build-app and deploy-app skills before changing anything.
2. Create a new custom App named "Interviews" in the hiring Room with its first draft, then provision its App database.
3. Copy everything inside `source/` into the draft checkout, keeping the checkout's own `.git`, and rename `gitignore.txt` to `.gitignore`. Run `pnpm install --frozen-lockfile`, then `validate:push` with this App's own id and URL; fix anything it reports without changing the data model. Commit and push, wait for the preview, and fix build errors the same way.
4. The database starts empty: `db/migrations/0000_init.sql` creates candidates, interviews and rubric_versions; `0001_translations.sql` adds the translation column. Never add sample candidates.
5. Set the role and source options to the ones in the approved design (`lib/app-definition/definition.ts` and `lib/hiring/i18n.ts`). Option ids never change once records use them.
6. Add the first rubric version as a draft (start from `hiring-practice/references/rubric.md`), and ask the person who owns hiring decisions to approve it. Only an approved version is used for first-pass reviews.
7. Share the draft link. Publish only after the person confirms; keep the App private to the hiring Room.
8. Return to install-hiring.

## What the App keeps apart

- **Interviewer scores and the AI's first pass sit side by side.** An Automation may write `ai_*` fields; it never writes the interviewer's scores or recommendation.
- **Calibration** fields record what happened when they disagreed: status (consistent, pending, answered, exception), the cause, a note and the thread where it was discussed.
- **Rubric versions** have a status (draft, active, retired), the reason for the change, the calibrations it came from, and who approved it when.
