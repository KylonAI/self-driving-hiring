# First-pass screening review

Before an interview is offered, the agent matches each applicant to the role and writes a first-pass review against the current rubric version. It saves the team from re-reading four sources for every candidate. It is a reading aid: a person decides whether to interview.

Prompt: `prompts/first-pass-review.md`, part A.

## When it runs

- When the voice screen relay sees both the usage report and the voice screen in for a candidate (`code/automations/voice-screen-relay.md` schedules a turn in the thread).
- When someone asks in the candidate's thread.
- Once per candidate per rubric version. If new material arrives later (the missing report), update the same review and say what changed.

## What it reads

1. The application card in the thread (answers, links).
2. The usage report HTML the candidate attached (in their email reply, forwarded or dropped into the thread). Read its numbers: active days in the last 30, prompts, agent steps, models, complexity signals, which agents. Note that agents the candidate named themselves are marked self-reported in the report.
3. The voice screen result: the card, and the `screens` record (summary, strengths, concerns, the four ratings, integrity notes).
4. The role's requirements as the team wrote them at install.
5. The active rubric version (`GET /api/rubric-versions`, the one with status `active`).

It does not research the candidate on the web. That is the pre-interview brief's job, and only when asked.

## What it writes

One message in the candidate's thread, and the same text appended to the candidate's `notes` in the Interviews App as a dated block:

- **Role match:** which role, and how the application lines up with what the role needs, in two or three lines.
- **Usage report:** what it shows in one or two lines (for example, "active 24 of the last 30 days, mostly long agent sessions with sub-agents"), or "not received".
- **Voice screen:** where it came from (the Voice Screen App result on `<date>`) and the review's own overall view as it was given, quoted, never re-scored. Or "not taken".
- **First-pass level:** `<n>/5 against rubric <version>`, with the reasons tied to evidence. Or `pending` when material is missing, or `provisional <n>/5` with the limits stated ("no report yet; based on the application and voice screen only").
- **Evidence, tagged:** each point marked self-reported, checked (with the source), or inferred.
- **Questions for an interview:** two or three things a person would want to confirm.

## Rules

- **Separate records.** The first-pass level, the usage report, the voice screen's own ratings and any interviewer score stay apart. Do not average them, do not copy the voice screen's overall number as the level, and do not write any of them into the interview's score fields.
- **Not just a summary of materials.** Read them against the rubric and say what they add up to, with reasons. A review that only restates the voice card is not done.
- **Self-report caps the level.** With only the applicant's own account and nothing checkable, the level stays at 3 or below.
- **No invented numbers.** Missing material is `pending`; a provisional level says what it lacks.
- **No decision words.** Never "reject", "advance", "hire" or "should not". Use the rubric's own wording for what a level usually means, and leave the decision to the team.
- **No gate you were not given.** Background, country, school and prior AI jobs are not criteria unless the role says so.
- **Never contact the candidate,** and never change stage, book or draft because of a review.

## Optional: dedicated fields

The template has no screening fields on the candidate, so the review lives in the thread and in `notes`. If the team wants to sort or filter by it, add a migration (`db/migrations/0002_screening.sql`) with `screening_level`, `screening_review` and `screening_rubric_version` on `candidates`, declare them in `definition.ts` as read-only, and have the review write them through the record API. That is an App change the App owner approves.
