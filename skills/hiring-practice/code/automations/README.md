# Automation templates

One markdown file per Automation in this practice. Each describes the trigger, what it reads, the steps, what it writes and posts, what it never does, how to rehearse it, and the goal and process text to paste into the Automation. Write the saved code from these with the `@kylon/workflow-sdk` (`ctx`, `state`, `app`); keep the shared helpers below identical across Automations so a fix in one is easy to copy to the rest.

They came from Automations a small team runs today. Their names, rooms, ids and links were removed, and the non-hiring parts (sales meetings, partner calls, CRM writes) were cut. None of these files has run as written against a fresh install, so the rehearsal step in each one matters.

## Files

| File | What it does | Trigger | Guide |
|---|---|---|---|
| `careers-intake.md` | Careers form application: one card at the top of the hiring Room, the candidate record, one screening email draft for the screening sender, repeat applicant handling | webhook | `references/intake.md` |
| `inbox-applications.md` | Applications and usage report replies that arrive by email, under the inbox owner's access; one screening email draft per new applicant | every 15 min, per mailbox | `references/intake.md`, `references/decisions-and-drafts.md` |
| `booking-sync.md` | Interview bookings from the scheduler into the Interviews App | webhook | `references/interviews-and-recaps.md` |
| `recap-review-calibration.md` | Booking safety net, recap summary and first-pass interview review, calibration cards; created by the note-taker owner | every 15 min | `references/interviews-and-recaps.md`, `references/calibration-and-rubric.md` |
| `rubric-proposal.md` | Drafts the next rubric version when a calibration cause repeats; asks the approver | hourly | `references/calibration-and-rubric.md` |
| `voice-screen-relay.md` | Checks each voice screen result landed in the candidate's thread, notes it on the record, follows up on failed calls | every 15 min | `references/voice-screen.md` |
| `translate-content.md` | Optional, for teams working in two languages: fills in translations of interview, candidate and rubric text that nobody has opened yet (the App translates on-screen rows on demand) | hourly | `interviews-template-source` (`lib/hiring/translate.ts`) |

Card clicks (Invite to interview, Not a fit, the calibration answer, the rubric approval) are not Automations. A click wakes the agent that runs the Automation in the thread where the card sits, under the person who clicked, and that turn follows the reference for it.

## Placeholders

Fill every `__PLACEHOLDER__` before saving:

- `__WORKSPACE_ID__`, `__HIRING_ROOM_ID__`: the workspace and the hiring Room.
- `__INTERVIEWS_APP_ID__`, `__VOICE_SCREEN_APP_ID__`: the installed Apps.
- `__RUBRIC_THREAD_ID__`: the thread in the hiring Room where rubric versions are proposed and approved.
- `__APPROVER_USER_ID__`: the one person who approves rubric versions.
- `__SCREENING_SENDER__`: the person whose mailbox (their own, or a shared hiring inbox they own) drafts the screening email for careers form and other non-email applicants. Email applicants get their reply from the inbox they wrote to.
- `__TEAM_DOMAINS__`: a JSON array of the team's own email domains, lowercase.
- `__INTERVIEW_EVENT_SLUGS__`: the scheduler event types that are interviews.
- `__INTERVIEWER_USERS__`: a map from each interviewer's scheduler email to their workspace user id.
- `__ROLE_LABELS__`: a map from role id (as in the Interviews App) to the label used in titles and cards.
- `__NOTE_TAKER_CONNECTIONS__`: the note-taker connection id of the person creating that copy of the recap check. Nobody grants a note taker to an App or the agent: the note-taker owner creates the recap check Automation themselves, so it runs on their own delegation (see `recap-review-calibration.md`, Setup).
- `__VOICE_APP_OWNER__`: the person who maintains the Voice Screen App and gets processing problems.
- `__RUNTIME_CREDENTIAL_ENV__`: the variable name the Automation runtime uses for its own credential (see `workflow help`). A name, never a value.
- `__MODEL__`: a fast model for summaries; a stronger one for first-pass reviews and rubric drafts.
- `__CANDIDATE_LANGUAGE__`, `__TEAM_LANGUAGE__`: the language of candidate email, and of summaries for the team.

Connection ids come from the owner's own `connection list`. Never reuse an id from another person or another workspace.

## Shared helpers

Every Automation starts with the same block:

- **`appApi(appId, method, path, query, body)`**: calls an App through the workspace App API and returns `{ ok, status, body }` from `result.response`. Treats the App's 404 as "not found", not as an error.
- **`listRecords(appId, entity, filters)`**: pages through `GET /api/kylon/entities/<entity>/records` with `limit: 200` and `pagination.next_cursor`, returning `{ id: record_id, ...data }` rows.
- **`writeRecord(appId, entity, id | null, data)`**: `POST` or `PATCH` through the record API, then reads the record back and throws if any written field differs (dates compared as instants, relations by id).
- **`postCard(roomId, card)`**: `POST /workspaces/<ws>/rooms/<room>/messages/ui` with `fallback_text`, `blocks`, optional `actions`, `interaction_mode`, `target_user_ids` and `parent_id`. Never retried; the caller checks its key first.
- **`openRecordThread(roomId, appId, entity, recordId, text, mentions)`**: `POST /workspaces/<ws>/rooms/<room>/agent/threads` with `target_type: "app_record"` and `target_id: "<app>/<entity>/<record>"`; returns the root message id.
- **`tool(connectionId, toolName, args)`**: runs a Connection tool (for example the note taker's `list_meetings`) and parses its JSON text.
- **`modelJson(prompt, model)`**: one tool-free model call that must return a JSON object; the code extracts the first balanced object, validates it, retries once with a strict reminder, then fails closed.
- **`clean(text)`**: strips control characters, replaces em and en dashes with commas and arrows with "to", and escapes Markdown and `@` mentions in anything a candidate typed.
- **`DRY_RUN`**: when `true`, read everything and log each write, post and state save instead of making it. Use it for every rehearsal.

## Rules that apply to every template

1. **Rehearse before saving.** Run once with `DRY_RUN = true` on real data, or with a test applicant (`@example.com`), and show the result. Log one raw item from each provider and adjust the field mapping: providers rename fields.
2. **Save paused.** A person resumes it from the Room.
3. **Cursors move only after a clean run.** A failed run repeats in full; keys make that safe.
4. **Nothing is posted twice.** Every card has a key in state or in its fallback text, checked before posting.
5. **Model calls are tool-free** and judge only the material the code supplied.
6. **Nothing reaches a candidate.** No template sends email or messages. Drafts are made in agent turns, in the candidate's thread, from a person's own mailbox, and that person presses Send.
7. **Interviewer fields are never written.** `score_*`, `overall_score`, `recommendation`, `review_notes`.
8. **Fail visibly.** A run with failed items exits with an error listing them.
