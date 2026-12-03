# Calibration and rubric versions

The first-pass review is only useful if it reads candidates the way the team does. Calibration is how it learns that: each real disagreement becomes a recorded cause, and a cause that repeats becomes a proposed rubric change that a named person approves.

Templates: `code/automations/recap-review-calibration.md` (detects and posts), `code/automations/rubric-proposal.md` (drafts versions). Prompts: `prompts/calibration-card.md`, `prompts/rubric-proposal.md`. The starting rubric: `references/rubric.md`.

## The loop

1. The recap arrives; the first-pass review rates four dimensions and an overall level against the active rubric version, and records which version it used.
2. The interviewer fills their scores and recommendation.
3. The recap check compares them on every run.
4. **Consistent:** `calibration_status = consistent`. Nothing is posted.
5. **Disagreement:** one calibration card goes to that interviewer in the interview's record thread. `calibration_status = pending`.
6. The interviewer picks a cause and writes one line, or marks it an exception. You record it on the interview.
7. When one cause appears in **two** answered calibrations not yet used in a version, you draft the next rubric version with a before and after.
8. The named approver approves it, and only then it becomes active. The old version is retired.

## What counts as a disagreement

Agreement means the scores differ by less than 1 point and the conclusion points the same way. Anything else is a disagreement:

- The interviewer's overall score differs from the first-pass review's original number (`ai_score_original`) by 1 or more; or
- The recommendation points the other way: Yes or Strong yes while the first-pass level was 2 or below, or No while it was 4 or above.

Interviews with no interviewer overall score and no recommendation are not compared yet. Interviews already `answered` or `exception` are never compared again.

## When there is a disagreement

The recap check, in saved code:

1. Writes `calibration_status = pending` and, if it is still empty, copies the first-pass number into `ai_score_original`.
2. Changes nothing else. The first-pass review (`ai_score`, `ai_review` and the other `ai_*` fields) and the interviewer's own fields stay as written, side by side; the gap is recorded only in the `calibration_*` fields.
3. Opens the interview's record thread with one short message mentioning the interviewer (`<title>: you gave <h>/5, the first-pass review gave <orig>/5. Could you calibrate it below?`), then posts the card in that thread, scoped to that interviewer (`interaction_mode: "scoped_per_user"`, `target_user_ids: [<interviewer>]`).
4. Saves the thread URL in `calibration_thread_url`. That is the receipt: a card is never posted twice for one interview. If posting failed, the next run retries.

The card (`prompts/calibration-card.md`) names the dimension with the biggest gap, and asks which way the review was off:

- Took a self-reported claim as a verified result (`self_report`)
- Missed that the experience was junior or dated (`junior_or_dated`)
- Missed a blocker such as location, hours or visa (`blocker`)
- Missed a highlight and rated too low (`missed_highlight`)

plus one line of reason, and a second button: **Exception, keep the rubric** (`exception`). If the interviewer does not answer, it waits. The rubric does not change.

## Recording the answer

The card submission starts your turn in the interview's thread. In that turn:

1. Write `calibration_cause` (the picked cause, or `exception`), `calibration_note` (their line, in their words), and `calibration_status = answered` (or `exception`) through the record API. Read back.
2. Reply in one line: what you recorded, and that nothing changes in the rubric until a cause repeats and the approver signs off.
3. If they wrote something that does not fit the four causes, record `other` with their note.

Do not argue with the answer and do not re-rate the interview.

## Drafting the next version

The rubric proposal check (`code/automations/rubric-proposal.md`) counts answered calibrations by cause where `calibration_used_in` is empty. Exceptions never count. When a cause reaches two:

1. **Draft** with `prompts/rubric-proposal.md`: the active rubric text, the calibrations for that cause (the interview title, both numbers, the cause, the interviewer's note, the recap summary), and the rest of the calibration history for context. The draft changes only what the cause demands.
2. **Before and after:** re-run the first-pass review in memory, under both the active version and the draft, over the most recent interviews that have an interviewer score (up to 12). Never write those results to the interviews. Count how often the first-pass conclusion agrees with the interviewer's (same rule as above, in reverse) under each version.
3. **Save the draft** as a new `rubric_versions` record: `version` (next number), `status = draft`, `rubric`, `change_reason`, `calibrations_used`, `agreement` (`old v<n>: 5 of 9 agree; draft v<n+1>: 8 of 9 agree`).
4. **Ask the approver** in the rubric thread in the hiring Room (named at install): one card with the change in before and after form, the calibrations it came from, the agreement numbers, and **Approve** and **Not yet** buttons scoped to the approver. Mention them once.

## Approval

Only the named approver's click makes a version active. In that turn:

1. Set the draft's `status = active`, `approved_by` = the approver, `approved_at` = now.
2. Set the previous active version to `retired`.
3. Write the new version id into `calibration_used_in` on each calibration it used.
4. Reply in the rubric thread: the new version is active from the next review; past reviews keep the version they were written under.

**Not yet** leaves the draft as a draft. Ask what to change, revise the same draft, and ask again. If the approver rejects it outright, set it to `retired` with their reason in `change_reason`, and mark the calibrations used so the same pair does not trigger the same draft again.

Never activate a version yourself, and never edit the active version's text in place. Every change is a new version.

## Past reviews

Reviews already written keep the version they used (`rubric_version`). Do not re-review past interviews under a new version unless a person asks; the agreement numbers in the draft are the comparison.
