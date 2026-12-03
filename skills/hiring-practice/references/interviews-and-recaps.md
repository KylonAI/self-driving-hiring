# Interviews, bookings and recaps

Every interview is one record in the Interviews App. Bookings fill its time and status; the note taker's recap fills its summary; the agent writes a first-pass review from the recap; the interviewer fills their own scores. Nobody copies anything by hand.

Templates: `code/automations/booking-sync.md` (webhook) and `code/automations/recap-review-calibration.md` (every 15 minutes). Prompt: `prompts/first-pass-review.md`, part B.

## Bookings

The candidate books through the link in the interview invite. The scheduler's team webhook sends booked, rescheduled, cancelled and no-show events to the booking sync.

- **Only interview event types.** The team lists them at install (for example a shared round-robin "Interview with <company>" and any personal interview links). Every other event type is ignored, so sales calls or partner meetings never land in the Interviews App, and interviews never land in the CRM or get a customer pre-call reminder.
- **Only team-hosted bookings.** The host is on the team's domains; the guest is not.
- **Keyed by booking uid.** One interview per booking. A reschedule moves the existing interview to the new booking (match by the uid it was rescheduled from); it never creates a second one. A cancellation marks it `cancelled`; never delete.
- **Booking facts only:** `start_at`, `end_at`, `status`, `interviewer` (from the host's email, mapped to a workspace member), `meet_url`, `candidate_id`, `booking_uid`. A new interview gets the title `<candidate name> · <role label>` and round `r1`. An existing title, prep notes, scores, recommendation and review notes are never overwritten.
- **Candidate match:** by the guest's email; else by name only when exactly one candidate matches. An unknown guest becomes a new candidate (source `booking_page`, stage `scheduled`, owner the interviewer). Post one line in the hiring Room when that happens, so the team can link the application by hand.
- **Stage moves forward only:** `scheduled` on booking, `interviewed` once held. Never back, never out of `on_hold` or `not_fit`.
- **No posts, no emails** from the booking sync.

Webhooks get missed. The recap check re-syncs the last 21 days of interview bookings every 15 minutes through the same code.

## Recaps

For each interview that has ended and has no summary yet (ended within the last 7 days, at most 4 per run):

1. **Find the recap** in every note-taker account the interviewers connected: match the meeting link code plus start time within 3 hours; else a guest email among participants plus start time within 2 hours; the nearest start wins. Interviews added by hand (no booking) match by meeting link code, else by the candidate's first name among participants or in the meeting title, within 2 hours, and only when exactly one meeting matches.
2. **If every note-taker connection fails,** skip recap updates this run. Never record "no recap" because the source was down.
3. **Read the full recap** (summary, action items, key questions, chapters). If it cannot be read, skip and retry next run; never invent notes.
4. **One tool-free model call** with `prompts/first-pass-review.md` part B returns the summary, the first-pass review, four dimension ratings and an overall level, against the **active** rubric version. Validate the JSON in code; retry once on invalid JSON.
5. **Write:** `meeting_summary` and `summary_source_url` always (when empty); and, only when the first-pass fields are all empty, `ai_review`, `ai_score`, `ai_score_original` (same number), `ai_role_fit`, `ai_ai_fluency`, `ai_communication`, `ai_ownership` and `rubric_version`.
6. **Never write interviewer fields.**

48 hours after the end with no recap, the interview stays without one; the interviewer can paste notes into the interview thread and ask you to write the summary from them.

### Calibration anchors

The model call includes up to 8 of the most recent interviews where an interviewer filled the overall score: the title, the first-pass review's original number, the interviewer's number and the first line of their reason. People's scores are the reference; this keeps the next review on the team's scale between rubric versions.

### Summary language

Write the summary in the team's working language set at install. The App's language switch translates it for readers who prefer the other one. Fix obvious transcription errors in the team's product and company names (list the usual mis-hearings in the prompt); do not guess other names.

## Attendance

- `done` when the meeting was held and an outside participant joined.
- `no_show` only when the scheduler reports every outside guest missing, or the note taker lists participants, an interviewer joined and no candidate did.
- A no-show sends nothing. One line goes to the interviewer in the interview's thread; rescheduling is their call.

## What the interviewer does

Opens the interview in the App, fills the four ratings, the overall score, a recommendation and a line of notes. That fill is what the calibration step compares (`references/calibration-and-rubric.md`).
