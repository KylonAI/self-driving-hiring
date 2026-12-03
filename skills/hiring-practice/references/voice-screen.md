# Voice screen

A 10-minute English conversation between the candidate and an AI interviewer, run by the Voice Screen App (source: `voice-screen-template-source`). It tells the team how a candidate speaks and explains their work before anyone spends 30 minutes on a call. It is one input for the person who decides, never a gate on its own.

## What the candidate sees

1. They open the voice screen link from the screening email and enter the email they applied with.
2. The App looks the email up in the Interviews App (`GET /api/candidates`). No match: "We couldn't find an application with this email." A match: a 6-digit code goes to that address (through Resend), valid for 10 minutes, at most 5 tries and 5 codes an hour.
3. They check their microphone and tick a consent box: the call is recorded, transcribed and assessed with AI, and shared with the hiring team.
4. The call starts with the AI interviewer (named in the Vapi assistant; the template uses "Jamie"), who greets them by first name and knows the role. It ends on its own at 10 minutes.
5. One screen per candidate. A call that never connected can be resumed.

## What the team gets

When the call ends, the App collects the transcript and recording (from Vapi, or from what the candidate's browser captured), writes a first-pass review of the call, saves the recording in the hiring Room's files, and posts one result card in the candidate's thread (found through `hiring_thread_url`). No agent is woken by that post.

The card shows:

- The candidate, role and call length.
- Four 1 to 5 ratings with the review's reasons: **English** (grammar, vocabulary, fluency), **Clarity** (how easily a distributed team understands them; accent itself never counts), **Responsiveness** (answers what was asked, handles follow-ups and the on-the-spot scenario), **Technical** (hands-on basics for the role, especially real use of coding agents).
- An overall view, a two or three sentence summary, up to three strengths and three concerns, each tied to something the candidate said.
- Integrity notes, only when something stood out (long silences then recited answers, another voice).
- A **role-match reading**: **Strong match**, **Possible match** or **Weak match**, how well what the candidate showed in the call fits the role. It is a reading aid that tells a person where to listen first, not a decision, and it is never repeated to the candidate. (Stored as `strong`, `possible` and `weak`.)
- The recording and a link to the full transcript record.

The rating guide lives in the App's source (`lib/screen/scoring.ts`). Changing it is an App change, published by whoever owns the App, not a rubric version.

## The `screens` record

One row per screen in the Voice Screen App: `candidate_name`, `email`, `role`, `status` (`started`, `in_call`, `scoring`, `done`, `failed` shown as "Too short", `reset`), `recommendation` (the role-match reading: stored as `strong`, `possible`, `weak`, shown as Strong match, Possible match, Weak match), `score_overall`, `score_english`, `score_clarity`, `score_responsiveness`, `score_technical`, `summary`, `strengths`, `concerns`, `integrity_notes`, `duration_seconds`, `started_at`, `transcript`, `recording_url`, `recording_file_id`, `ended_reason`, `hiring_message_id` (the result card), `is_test`, `error`.

People change only `status`, and only to `reset`.

## Retries

- **Too short.** A call where the candidate spoke fewer than two turns and lasted under 90 seconds (microphone, audio or network trouble) is saved as `failed` and does not use up their attempt. They can sign in and try again.
- **Another attempt after a finished screen.** Only a person decides that. They set the screen's status to Reset in the App; then you may draft a short note from their mailbox inviting the candidate to try again.
- **Scoring failed.** The card says so and the transcript and recording are saved. Tell the App owner; a person can listen to the recording meanwhile.

## The relay

The App posts its own card, but some screens need a hand. `code/automations/voice-screen-relay.md` runs every 15 minutes and:

- Checks each finished screen's card landed in the candidate's thread. If the App could not find the thread (no `hiring_thread_url`, or the email matched no record), it posts a short result card in the right thread, or one line in the hiring Room naming the email when there is no candidate.
- Adds one dated line to the candidate's `notes` in the Interviews App: `<date>: voice screen done, overall <n>/5 (role match: <Strong match | Possible match | Weak match>), see thread.` The voice screen's numbers stay in the Voice Screen App and on its card; they are never copied into interview scores or the screening review's own rating.
- For a "Too short" screen, posts one line to the thread owner: the candidate can retry by signing in again; nothing is sent.
- For a screen stuck in `scoring` for over an hour, or with an `error`, posts one line to the App owner.
- When both the report and the voice screen are in, schedules the screening review in the candidate's thread (`references/screening-review.md`).

## Testing

`VOICE_TEST_EMAILS` (comma-separated) lets team members sign in as a test candidate; their results go to the thread named by `VOICE_TEST_THREAD_ROOT` and are marked test. Use these for every rehearsal. Never test with a real candidate's email.

## Privacy

The candidate agrees to recording and AI assessment before the call starts. Recordings are kept in the hiring Room's files, readable by the hiring team only. How long they are kept is the team's retention rule from install; delete on that schedule or when a candidate asks, after a person confirms.
