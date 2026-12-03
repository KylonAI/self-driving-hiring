# Rubric proposal

**Goal:** When the same calibration cause shows up in two answered calibrations not yet used in a rubric version, the next rubric version is drafted with a before and after and put to `<approver>` in the rubric thread. Nothing changes until they approve.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Cron, hourly (`20 * * * *`) | the hiring agent | the rubric thread in the hiring Room | Interviews App `rubric_versions` (drafts only) |

Guide: `references/calibration-and-rubric.md`. Prompts: `prompts/rubric-proposal.md`, `prompts/first-pass-review.md` (part B, for the before and after).

## Steps

1. **Open draft?** If a `rubric_versions` record has `status: "draft"`, do nothing new: if new calibrations arrived since it was posted, post one line under the approval card listing them, once. Stop.
2. **Count causes.** Interviews with `calibration_status: "answered"`, empty `calibration_used_in`, and `calibration_cause` other than `exception`. Group by cause. No cause with 2 or more: stop.
3. **Pick the cause** with the most answers (ties: the oldest first answer). Take all its unused calibrations.
4. **Gather:** the active version (text, version); for each calibration, the interview title, role, `ai_score_original`, interviewer `overall_score`, the cause, `calibration_note`, the first lines of `meeting_summary` and `ai_review`; and the list of every earlier version's `change_reason`, so the draft does not undo a past decision.
5. **Draft:** one `modelJson` call with `prompts/rubric-proposal.md`. Validate: `rubric` non-empty and keeps the four dimensions and the five-level bar; `changes` lists at least one before and after pair; `change_reason` under 400 characters; no candidate names in `rubric`.
6. **Before and after.** Take the most recent interviews (up to 12) that have an interviewer `overall_score` and a recap summary. For each, call `prompts/first-pass-review.md` part B twice in memory, once with the active rubric and once with the draft (no anchors, so the rubric text is what differs). Count agreement with the interviewer under each (agree = scores differ by less than 1 point and the recommendation does not point the other way). Never write these results anywhere but the draft's `agreement` field.
7. **Save the draft** through the record API: `version` (next number), `status: "draft"`, `rubric`, `change_reason`, `calibrations_used` (`<interview title> (<cause>): <note>` per line), `agreement` (`active v<n>: <a> of <k> agree; draft v<n+1>: <b> of <k> agree`). Read back.
8. **Ask the approver** in the rubric thread (`__RUBRIC_THREAD_ID__`): one card with
   - `markdown`: what repeated (the cause, in plain words, and the two or more interviews with both numbers and the interviewers' notes);
   - `markdown`: each change as **Before** and **After**;
   - `key_values`: agreement under the active version and under the draft, on how many interviews;
   - actions `rubric_approve` (**Approve v<n+1>**, primary) and `rubric_not_yet` (**Not yet**), value `{ rubric_version_id, version }`, scoped to `__APPROVER_USER_ID__`;
   - one mention of the approver in the text above the card.
   Key: the draft's id, in state and in the fallback text.

## What the click does (agent turn, not this code)

- **Approve:** set the draft `active` with `approved_by` and `approved_at`; set the previous active version `retired`; write the new version into `calibration_used_in` on each calibration used; reply in the thread that it is active from the next review.
- **Not yet:** ask what to change, revise the same draft (new before and after), post a fresh card. If the approver rejects it outright, set it `retired` with their reason added to `change_reason`, and mark the calibrations used (`calibration_used_in: "declined v<n+1>"`) so the same pair does not trigger the same draft again.

Only the approver named at install can make a version active. Anyone else's click on a scoped card is not possible; a request in the thread from anyone else gets the answer that only the approver can approve.

## Never

- Activate a version, or edit the active version's text.
- Count exceptions toward a change.
- Re-review past interviews for real under the draft.
- Put candidate names in the rubric text.

## Rehearsal

With `DRY_RUN = true` and two test interviews calibrated with the same cause, show the draft, the before and after, and the card it would post. Then post the card for real with yourself as the approver on a test thread, approve it, and check that the versions and `calibration_used_in` changed as expected. Restore the real active version afterwards.

## Process text

> Every hour: when one calibration cause (not Exception) appears in two answered calibrations not yet used in a version, draft the next rubric version from the active one, changing only what that cause demands. Compare the active version and the draft on up to 12 recent interviews (in memory, nothing written to the interviews) and record how often each agrees with the interviewers. Save it as a draft and ask `<approver>` in `<rubric thread>` with Approve and Not yet. Only their approval makes it active; the old version is then retired and the calibrations are marked as used. One draft at a time.
