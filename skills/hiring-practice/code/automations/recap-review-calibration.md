# Recap, first-pass review and calibration

**Goal:** Every held interview in the Interviews App gets its recap summary and recap link once the note taker publishes it, and a first-pass review against the active rubric version; interview bookings missed by the webhook are caught within 15 minutes; and when an interviewer's score and the first-pass review disagree, one calibration card goes to that interviewer in the interview's record thread.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Cron `5-59/15 * * * *` | the note-taker owner's own delegation (the person who creates this Automation) | the interview's record thread (calibration only) | Interviews App `interviews`, `candidates` |

Guides: `references/interviews-and-recaps.md`, `references/calibration-and-rubric.md`. Prompts: `prompts/first-pass-review.md` (part B), `prompts/calibration-card.md`.

## Setup

1. Nobody grants a note taker to an App or to the agent. Instead, the person who owns the note-taker account (Read AI, Fireflies, Otter, Fathom, tl;dv, Zoom, Google Meet notes) creates this Automation in their own turn, so it runs on that person's own delegation and Kylon re-checks their access at every run. If the team shares one note-taker account, its owner creates one copy. If each interviewer has their own, each creates their own copy that reads only their own meetings; the calibration step (2) then runs in one copy only (set `RUN_CALIBRATION = true` in exactly one). List the creator's own connection id in `__NOTE_TAKER_CONNECTIONS__`. Find exact tool names with `connection tool search --toolkit <toolkit> --query "list meetings transcript"` (Read AI: `list_meetings` with `limit`, `start_datetime_gte`, `cursor`; `get_meeting_by_id` with `expand: ["summary", "action_items", "key_questions"]`).
2. The scheduler read for the safety net: the scheduler's connection or API key, owned by the account owner.
3. Without a note taker, skip steps 3 to 5; the interviewer pastes notes in the interview thread and asks for the summary.

## Steps

### 1. Safety net for bookings

List interview bookings (event types in `__INTERVIEW_EVENT_SLUGS__`) from the last 21 days and the next 14, and run each through the booking sync's code path (`booking-sync.md`, steps 2 to 8). It repairs anything the webhook missed.

### 2. Calibration

Only in the copy with `RUN_CALIBRATION = true`. Load all interviews and candidates (record API, paged). For each interview with an interviewer `overall_score` or a `recommendation`:

1. Skip `answered` and `exception`.
2. `pending` with no `calibration_thread_url`: post the card (step 2.6) and continue.
3. `orig` = `ai_score_original`, else `ai_score`. None: skip (no first-pass review yet).
4. **Agreement** means the scores differ by less than 1 point and the conclusion points the same way. So it is a **disagreement** if `|orig - overall_score| >= 1`, or the recommendation is `yes` or `strong_yes` with `orig <= 2`, or `no` with `orig >= 4`.
5. No disagreement: write `calibration_status: "consistent"` (and `ai_score_original: orig` if it is still empty). Continue.
6. Disagreement: write `calibration_status: "pending"` (and `ai_score_original: orig` if it is still empty). Never change `ai_score` or `ai_review`: the first pass and the interviewer's scores stay side by side, and the gap lives only in the `calibration_*` fields. Then, if `interviewer` is set: open the interview's record thread (`openRecordThread`, target `<interviews app>/interviews/<id>`, one line mentioning the interviewer), post the card from `prompts/calibration-card.md` in it, scoped to the interviewer, and write the thread URL to `calibration_thread_url`. Read back every write.

### 3. Which interviews need a recap

Interviews with `status: "done"`, no `meeting_summary`, ended within 7 days; at most 4 per run. Booked ones first.

### 4. Find and read the recap

List meetings since the earliest start minus 4 hours from every connection in `__NOTE_TAKER_CONNECTIONS__`, de-duplicated by meeting id. If every connection fails, skip steps 4 and 5 this run and say so in the log.

Match: meeting link code plus start within 3 hours; else a guest email among participants plus start within 2 hours; nearest start wins. Interviews without a booking: link code, else the candidate's first name (two letters or more) among participant names or in the meeting title, within 2 hours, exactly one match.

Read the matched meeting in full. Empty or unreadable: skip it and retry next run.

### 5. Summary and first-pass review

1. Load the **active** rubric version (record API, `status = active`, newest `approved_at`). None: write the recap summary only, skip the first-pass review, and post one line in the rubric thread (once) that reviews are waiting for an approved rubric version.
2. Build anchors: up to 8 most recent interviews with an interviewer `overall_score`: `- <title>: first-pass <orig>, interviewer <h>, reason: <first 120 characters of review notes>`.
3. One `modelJson` call with `prompts/first-pass-review.md` part B (candidate name, role label, known background, the recap JSON capped at 14,000 characters, the rubric text and version, the anchors, `__TEAM_LANGUAGE__`, the team's usual name mis-hearings).
4. Validate: non-empty `summary`; `ai_score` an integer 1 to 5; each dimension an integer 1 to 5 or dropped; `ai_review` starts with `First-pass <ai_score>/5`.
5. Write: `meeting_summary` (cleaned), `summary_source_url` if empty; and only if `ai_review` and `ai_score` are both empty: `ai_score`, `ai_score_original` (same), `ai_review`, `ai_role_fit`, `ai_ai_fluency`, `ai_communication`, `ai_ownership`, `rubric_version`. Read back.

### 6. Finish

Save state (cursor, per-interview attempts), log counts (re-synced, consistent, pending, cards posted, summaries, reviews, unreadable), and exit with an error if any item failed.

## Never

- Write `score_*`, `overall_score`, `recommendation` or `review_notes`.
- Change `ai_score`, `ai_review` or any `ai_*` field once written, or `ai_score_original` once set.
- Post a calibration card twice for one interview, or post anywhere but the interview's own record thread.
- Change the rubric. Drafting versions is `rubric-proposal.md`; activating them is the approver's click.
- Write "no recap" because a note-taker connection was down.
- Email or message candidates.

## Rehearsal

With `DRY_RUN = true`, run against the last two weeks: show which bookings it would repair, which recaps it matched, the summary and first-pass review it would write for one interview, and which interviews would get a calibration card. For the card, post one for real to a test interview whose interviewer is you.

## Process text

> Every 15 minutes, under the note-taker owner's own access. (1) Re-syncs the last 21 days of interview bookings into the Interviews App, so a missed webhook is caught. (2) Compares each interview's interviewer score and recommendation with the first-pass review: a difference of 1 or more, or a recommendation pointing the other way, sets calibration to pending, leaves the first-pass review and the interviewer's scores untouched, and posts one calibration card to that interviewer in the interview's record thread (never twice). (3) For held interviews whose recap the note taker has published (ended within 7 days, up to 4 per run), writes the recap summary and link, and, only when empty, a first-pass review with four dimension ratings and an overall level against the active rubric version, with the version recorded. Interviewer scores, recommendation and notes are never written. If every note-taker connection fails, recap updates are skipped. No emails.
