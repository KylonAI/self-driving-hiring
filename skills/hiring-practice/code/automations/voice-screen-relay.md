# Voice screen relay

**Goal:** Every finished voice screen shows up in the candidate's own thread and as one line on their candidate record; calls that were too short or failed to process are flagged to the right person; and the first-pass screening review is started once both the usage report and the voice screen are in.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Cron, every 15 minutes (`10-59/15 * * * *`) | the hiring agent | the candidate's thread; the hiring Room only when no thread exists | Interviews App `candidates.notes` |

Guide: `references/voice-screen.md`. The Voice Screen App posts its own result card; this Automation catches what it could not do.

## Steps

1. **List screens** from the Voice Screen App (`GET /api/kylon/entities/screens/records`, paged) updated since the saved cursor minus 15 minutes. Skip `is_test`.
2. **For each screen with `status: "done"`** not yet handled (state key `screen:<id>:done`):
   1. Find the candidate in the Interviews App by `email`.
   2. **Card check:** if the candidate has a `hiring_thread_url`, look in that thread's replies for the App's message (`hiring_message_id`). Not there (the candidate had no thread when they signed in, or the post failed): post a short result card in the thread: the role, length, the four ratings and overall as the App gave them, the role-match reading (Strong match, Possible match or Weak match), the summary, and a link to the screen record. No thread at all: post one line at the top of the hiring Room naming the candidate and email, so a person can link the application.
   3. **Notes line:** append `<date>: voice screen done, overall <n>/5 (role match: <label>, <length>). See thread.` to the candidate's `notes` (`PATCH /api/candidates/{id}`), unless that line is there. Do not copy the ratings into any other field.
   4. **Scoring failed** (`error` set, no ratings): the card already says so; post one line in the candidate's own thread naming the App owner (`__VOICE_APP_OWNER__`) without a mention, so the problem stays with that candidate; with no candidate thread, post it at the top of the hiring Room.
   5. **Both in?** If the candidate's `notes` (or the thread) shows a usage report received, schedule a one-shot agent turn in the candidate's thread, due in a minute: "Write the first-pass screening review (`references/screening-review.md`, `prompts/first-pass-review.md` part A) against the active rubric version. Post it in this thread and append it to the candidate's notes. Do not change stage, draft or contact anyone." Key `screen:<id>:review`.
3. **For each screen with `status: "failed"`** (Too short) not yet handled: post one line in the candidate's thread: `Voice screen attempt on <date> was too short to assess (<length>). The candidate can sign in and try again; nothing was sent.` Key `screen:<id>:failed`.
4. **Stuck:** a screen in `scoring` for more than an hour, or `in_call` for more than 30 minutes: one line in the candidate's own thread naming the App owner (the hiring Room when there is no thread), once per screen.
5. **Report arrived later.** For candidates whose report was noted after their voice screen was handled, schedule the screening review the same way (state key per candidate).
6. Save state and the cursor; fail visibly on errors.

## Never

- Contact the candidate, or reset a screen. Reset is a person's choice in the Voice Screen App.
- Write voice screen numbers into interview scores or into the screening review's own level.
- Mention people on result posts unless the team chose that at install.
- Post twice for one screen.

## Rehearsal

Sign in to the Voice Screen App with an address from `VOICE_TEST_EMAILS`, take a short call (under 90 seconds) and a full one. Run once with `DRY_RUN = true` and `INCLUDE_TEST = true` (test screens are handled, and every post goes to the test thread in `VOICE_TEST_THREAD_ROOT` instead of a candidate thread). Check the "too short" line, the notes line on a test candidate, and the scheduled review. Save it with `INCLUDE_TEST = false`.

## Process text

> Every 15 minutes: for each finished voice screen, check the Voice Screen App's result card is in the candidate's thread and post a short one if not; add one dated line to the candidate's notes in the Interviews App. Too-short calls get one line in the thread saying the candidate can retry; nothing is sent. Failed or stuck processing is flagged to `<voice app owner>`. When both the usage report and the voice screen are in, a turn in the candidate's thread writes the first-pass screening review against the active rubric version. Voice screen numbers stay separate from interview scores and the screening review; no candidate is contacted.
