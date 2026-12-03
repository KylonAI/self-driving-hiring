# Interviews App: entities, fields and API

The Interviews App (source: `interviews-template-source`) holds three entities: `candidates`, `interviews` and `rubric_versions`. The database starts empty. The App has a Chinese and English switch; field labels below are the English ones. Read the live contract with `app docs <interviews app id>` before writing anything; this page is a map, not the contract.

## How to call it

From an Automation, call the App through the workspace App API (in saved code, `app.call(<interviews app id>, { method, path, query, body })` from `@kylon/workflow-sdk`, or `POST /workspaces/<workspace id>/apps/<interviews app id>/api` with `{ method, path, query, body }`). The App's answer is in `result.response` (`ok`, `status`, `body`). A 404 from the App means "not found", not a failure.

Two kinds of path:

1. **The App's own API** (what people and agents use):
   - `GET /api/candidates`: all candidates, newest first.
   - `GET /api/candidates/{candidateId}`: one candidate with their interviews.
   - `PATCH /api/candidates/{candidateId}` with `{ "data": { ... } }`: only `stage`, `owner`, `notes`.
   - `GET /api/interviews?from=&to=`: interviews overlapping a window, joined with candidate name and role.
   - `GET /api/interviews/{interviewId}`: one interview with scores, review, recap and calibration.
   - `PATCH /api/interviews/{interviewId}`: only interviewer-owned fields (below). Goes through Kylon's record API, so record-change Automations fire. Anything else is rejected with 400.
   - `GET /api/rubric-versions`: active first, then drafts, then retired.
   - `GET /api/translations/pending`, `POST /api/translations`, `POST /api/translations/run`: machine translations for the language switch.
2. **The platform record API** (what Automations use for the fields they own): `GET /api/kylon/entities/<entity>/records` (with `limit`, `cursor`, and `filters` as a JSON array such as `[{"field_id":"status","operator":"eq","value":"active"}]`), `POST /api/kylon/entities/<entity>/records` with `{ "data": { ... } }`, `GET` and `PATCH /api/kylon/entities/<entity>/records/<id>`. Records come back as `{ record_id, data }`; follow `pagination.next_cursor`. Read back after every write and fail the run on a mismatch.

## Candidates (`candidates`)

| Field | Type | Who writes it |
|---|---|---|
| `name` | text, required | intake |
| `email` | text | intake; must be the address the candidate applied with (the Voice Screen App signs in by it) |
| `role` | select, one id per open role | intake, from the form or the team |
| `source` | select: careers form, email (team member), email (hiring inbox), referral, booking, other | intake |
| `stage` | select (below) | people; Automations only move it forward |
| `owner` | user | people, or the interviewer on a first booking |
| `location`, `education`, `background` | text | intake (self-reported) |
| `resume_url` | url | intake |
| `hiring_thread_url` | url | intake; the candidate's thread in the hiring Room |
| `notes` | text | people, plus one dated line per event from Automations (applied again, voice screen result, screening review) |

Stages, in order: `new` (New), `invited` (Invite sent), `scheduled` (Interview booked), `interviewed`, `next_round`, `offer`, plus `on_hold` and `not_fit`. Automations move a stage forward only, never back, and never out of `on_hold` or `not_fit`. Moving to `invited` happens only when a person sends the interview invite (the screening email leaves the stage at `new`); moving to `not_fit` happens when a person clicks Not a fit.

The role options and the source options in the template are one team's. Replace them with the team's own at install (`install-hiring`, Interviews App build).

Thread URL format: `<workspace origin>/workspaces/<workspace id>/rooms/<room id>/threads/<root message id>`. The Voice Screen App reads the room and root ids from `/rooms/<id>/threads/<id>`, so keep that shape.

## Interviews (`interviews`)

| Group | Fields | Who writes it |
|---|---|---|
| Booking facts | `title`, `candidate_id` (relation), `start_at`, `end_at`, `status` (`scheduled`, `done`, `no_show`, `cancelled`), `interviewer` (user), `round` (`r1`, `r2`, `r3`), `meet_url`, `calendar_url`, `booking_uid` (unique) | booking sync; people may edit status, round and interviewer |
| Before | `prep_notes` (questions to ask) | people; Automations fill it only when empty, and only if the team asked |
| Recap | `meeting_summary`, `summary_source_url` | recap check |
| Interviewer | `score_role_fit`, `score_ai_fluency`, `score_communication`, `score_ownership`, `overall_score` (1 to 5), `recommendation` (`strong_yes`, `yes`, `hold`, `no`), `review_notes` | the interviewer only. Never written by an Automation |
| First-pass review | `ai_review`, `ai_score`, `ai_score_original`, `ai_role_fit`, `ai_ai_fluency`, `ai_communication`, `ai_ownership`, `rubric_version` | recap check; filled only when empty |
| Calibration | `calibration_status` (`consistent`, `pending`, `answered`, `exception`), `calibration_cause` (below), `calibration_note`, `calibration_thread_url`, `calibration_used_in` | recap check (status, thread); the agent turn that handles the answer (cause, note); rubric proposal (used in) |

Calibration causes (`calibration_cause`):

- `self_report`: took a self-reported claim as a verified result.
- `junior_or_dated`: missed that the experience was junior or dated.
- `blocker`: missed a blocker such as location, working hours or visa.
- `missed_highlight`: missed a highlight and rated too low.
- `exception`: an exception; do not change the rubric.
- `other`: anything else, with a note.

`ai_score_original` is a write-once copy of the first-pass number. No `ai_*` field is changed after it is written, also not after a disagreement; the gap lives only in the `calibration_*` fields. `calibration_thread_url` is the receipt that a card was posted; a card is never posted twice for one interview.

## Rubric versions (`rubric_versions`)

| Field | Meaning |
|---|---|
| `version` | `v1`, `v2`, ... |
| `status` | `draft` (awaiting approval), `active`, `retired` |
| `rubric` | the full rubric text the first-pass review reads |
| `change_reason` | why this version exists, in two or three sentences |
| `calibrations_used` | which answered calibrations it came from (interview titles or ids, with causes) |
| `approved_by` | user; the named approver |
| `approved_at` | when they approved |
| `agreement` | how often interviewer and first-pass conclusions agreed on past interviews, under the old and the new version |

Exactly one version is `active` at a time. The App's own API reads rubric versions; Automations write them through the record API.

## What is not in the App

- The application itself (answers, links) stays on the card in the candidate's thread.
- The voice screen lives in the Voice Screen App (`references/voice-screen.md`); the candidate record gets one dated line in `notes` pointing at it.
- The usage report HTML stays as an attachment in the candidate's email thread and Room thread.
