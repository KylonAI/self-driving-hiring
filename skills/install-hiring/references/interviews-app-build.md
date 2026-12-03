# Building the Interviews App

Follow `interviews-template-source/SKILL.md` and its `source/TEMPLATE_GUIDE.md`. This page lists what to change in **your copy** of the source for this team. Never edit the files under `skills/interviews-template-source/source/` themselves; change the draft checkout you copied them into.

## 1. Create and copy

1. Create a custom App named "Interviews" in the hiring Room with its first draft; provision its App database.
2. Copy everything inside `source/` into the draft checkout, keep the checkout's own `.git`, rename `gitignore.txt` to `.gitignore`.
3. `pnpm install --frozen-lockfile`.

## 2. Make it this team's

A few details in the source still belong to the team it came from. Replace them in your copy:

| Where | What is there | Change it to |
|---|---|---|
| `lib/app-definition/definition.ts` and `lib/hiring/i18n.ts`, role options | The original team's role ids and labels | The role ids and labels from the approved design |
| `lib/app-definition/definition.ts`, field labels | Chinese labels | Labels in the team's language if it is not Chinese |

Keep the source options `careers_form`, `email_team`, `email_hr`, `referral`, `booking_page` and `other` (the Automation templates use the first four); add or rename the others to match the design. Leave `app.id` as the placeholder `replace_with_real_kylon_app_id`: the build takes this App's id from the environment.

Option ids are lower_snake_case and never change once records use them. Roles and sources are plain text columns, so changing the options needs no migration. Any real schema change goes in a new numbered migration; never edit `db/migrations/0000_init.sql`.

After each change to `definition.ts`: `pnpm generate:contracts`.

## 3. Validate and preview

1. `KYLON_APP_ID=<interviews app id> KYLON_APP_BASE_URL=<app url> pnpm validate:push`. Fix what it reports without changing the data model.
2. Commit, push, wait for the preview build; fix build errors the same way.
3. Check in the preview: the calendar, the candidates list, the scores page and the rubric page open; Data Viewer shows the three entities (candidates, interviews, rubric_versions); the language switch works or is hidden.
4. Through the App API, create one test candidate (`TEST Maya Chen`, `maya@example.com`), read it back, delete it.

## 4. Environment

The platform sets most of these. Check they are present:

| Variable | What it is |
|---|---|
| `DATABASE_URL` | The App database |
| `KYLON_API_BASE` | Workspace API base |
| `KYLON_WORKSPACE_ID` | This workspace |
| `KYLON_APP_ID` | This App |
| `KYLON_API_TOKEN` | The App's own credential for the record API |
| `PROXY_API_BASE` | Model proxy, used by translations |
| `NEXT_PUBLIC_KYLON_*` | Set by the platform for the in-workspace frame |

Secrets go in as App secrets, never in source or chat.

## 5. Publish

Share the preview link. Publish only after the person confirms, private to the hiring Room. Note the App id for `__INTERVIEWS_APP_ID__` and for the Voice Screen App's `INTERVIEWS_APP_ID`.

The database starts empty. Never add sample candidates. If the design includes an import of existing candidates, do it after publish: a 20-row trial through the record API, a check with the person, then the rest, each row keeping its old id in `notes`.
