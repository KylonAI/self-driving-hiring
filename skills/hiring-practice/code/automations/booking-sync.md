# Booking sync

**Goal:** Every interview booked through the team's scheduler appears on the interview record in the Interviews App within seconds of being booked, rescheduled or cancelled.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Webhook from the scheduler's team account | the hiring agent | nothing | Interviews App `interviews`, `candidates` |

The 15-minute safety net is in `recap-review-calibration.md` (step 1) and uses the same code path. Guide: `references/interviews-and-recaps.md`.

## Setup

1. Ask the scheduler account owner to add the webhook URL for booked, rescheduled, cancelled, no-show and meeting-ended events (Cal.com: `BOOKING_CREATED`, `BOOKING_RESCHEDULED`, `BOOKING_CANCELLED`, `BOOKING_NO_SHOW_UPDATED`, `AFTER_GUESTS_CAL_VIDEO_NO_SHOW`, `MEETING_ENDED`; Calendly: `invitee.created`, `invitee.canceled`, `invitee_no_show.created`). Check `workflow webhook profiles` for signing.
2. List the interview event types (`__INTERVIEW_EVENT_SLUGS__`): the shared interview event and any personal interview links the team agreed.
3. Map each interviewer's scheduler email to their workspace user (`__INTERVIEWER_USERS__`).
4. If the same scheduler also feeds a CRM or a meetings App, make sure that Automation now skips the interview event types (interviews are internal: no lead research, no lead score, no customer pre-call card, no CRM write). That is a change to another Automation; its owner approves it.

## Steps

1. **Accept** booking and meeting events only. Log and stop on anything else.
2. **Normalise** the payload (Cal.com field names; adapt for other schedulers): `uid`; event slug (`type` or `eventType.slug`); `startTime`, `endTime`; host = `organizer` (then `team.members`); guests = `attendees` whose email is not on `__TEAM_DOMAINS__`; meeting link from `meetingUrl`, `metadata.videoCallUrl`, `videoCallData.url` or an `https` `location`; status (`cancelled` for cancel or reject events); the uid it was rescheduled from (`rescheduleUid`, `fromReschedule` or `rescheduledFromUid`). Booking form answers are kept; tracking fields (`utm_*`, click ids) are dropped.
3. **Filter:** event slug in `__INTERVIEW_EVENT_SLUGS__`, host on the team's domains, at least one outside guest. Otherwise stop.
4. **No-show events** (`BOOKING_NO_SHOW_UPDATED`, `AFTER_GUESTS_CAL_VIDEO_NO_SHOW`): if every outside guest is marked absent, set the interview's `status` to `no_show`; if the scheduler clears it, set it back to `scheduled` or `done`. Nothing else.
5. **Find the interview:** by `booking_uid`; else by the rescheduled-from uid; else an interview without a booking whose meeting link code matches and whose start is within 10 minutes. A cancel for an interview that does not exist: stop.
6. **Find the candidate:** the interview's own `candidate_id`; else the guest's email; else the guest's name, only when exactly one candidate matches. None: create one (`name`, `email`, `source: "booking_page"`, `stage: "scheduled"`, `owner` = the interviewer) and remember to say so (step 9).
7. **Write the interview** through the record API. New: `title` = `<candidate name> · <role label>`, `round: "r1"`, plus the booking facts. Existing: only the booking facts that changed. Booking facts: `booking_uid`, `start_at`, `end_at`, `status` (`scheduled`, `done` once held, `cancelled`, `no_show`), `interviewer` (if mapped), `meet_url`, `candidate_id`. A reschedule moves the same interview to the new uid. Read back.
8. **Move the stage forward only:** `scheduled` on a booking, `interviewed` once held, never backwards, never out of `on_hold` or `not_fit`.
9. **Unknown guest:** post one line in the hiring Room ("Interview booked by <name> (<email>), not matched to an application; created a new candidate. Link the application if there is one."). This is the only post.

## Never

- Write a title, prep notes, any interviewer score, the recommendation, review notes or the first-pass fields on an existing interview.
- Delete an interview. Cancelled stays as `cancelled`.
- Create a second interview for a reschedule.
- Email or message anyone.

## Rehearsal

Book a test slot on the interview event with an `@example.com` guest, reschedule it, then cancel it, with `DRY_RUN = true` and then for real. Check: one interview that moved and ended `cancelled`, one test candidate, no second row. Delete the test rows.

## Process text

> The scheduler's team webhook sends booking events here. Only interview event types (`<event types>`) hosted by a team member with an outside guest are kept. Each booking is one interview in the Interviews App, keyed by booking uid: time, status (scheduled, done, no show, cancelled), interviewer from the host email, meeting link and candidate link. A reschedule moves the existing interview to the new booking instead of creating a second one. An unknown guest becomes a new candidate (stage scheduled) and one line in `<hiring room>` asks the team to link the application. A candidate's stage only moves forward. Titles, prep notes, interviewer scores, recommendation, notes and first-pass reviews are never overwritten. No emails. Missed webhooks are caught by the recap check's 15-minute pass.
