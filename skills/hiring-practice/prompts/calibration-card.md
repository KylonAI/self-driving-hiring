# Calibration card

Posted by the recap check, in saved code, when an interviewer and the first-pass review disagree (`references/calibration-and-rubric.md`). Not a model call: the code fills the template. It goes in the interview's own record thread, scoped to that interviewer, after one short message that mentions them.

## Thread opener (one message, mentions the interviewer)

> {title}: you gave {h}/5, the first-pass review gave {orig}/5. Could you calibrate it below?

When the interviewer gave only a recommendation and no overall score, use `you recommended {recommendation_label}` instead of `you gave {h}/5`.

## The card

```json
{
  "parent_id": "{thread root id}",
  "fallback_text": "Calibration: {title}. {first_name} gave {h}/5{rec_part}; the first-pass review gave {orig}/5. {dim_line} Pick where the review was off and add one line, or choose Exception. Answers are recorded on the interview; when the same cause comes up twice, a new rubric version is drafted for {approver_first_name} to approve. Until then the rubric does not change. key=calibration:{interview_id}",
  "blocks": [
    {
      "type": "markdown",
      "content": "{first_name}, for {candidate_name} you gave {h}{rec_part}; the first-pass review gave {orig}. Where was the review off? If you skip this, it waits and the rubric stays as is.\n{dim_line}"
    },
    {
      "type": "field_group",
      "fields": [
        {
          "type": "radio_group",
          "fieldId": "cause",
          "label": "Where the review was off",
          "options": [
            { "label": "Took a self-reported claim as a verified result", "value": "self_report" },
            { "label": "Missed that the experience was junior or dated", "value": "junior_or_dated" },
            { "label": "Missed a blocker (location, hours, visa)", "value": "blocker" },
            { "label": "Missed a highlight, rated too low", "value": "missed_highlight" }
          ]
        },
        {
          "type": "textarea",
          "fieldId": "why",
          "label": "One line why",
          "placeholder": "For example: the growth internship was execution only, no result they led",
          "maxLength": 500,
          "minRows": 2,
          "maxRows": 4
        }
      ]
    }
  ],
  "actions": [
    { "type": "button", "actionId": "calib_submit", "label": "Submit", "style": "primary", "value": "{value}" },
    { "type": "button", "actionId": "calib_exception", "label": "Exception, keep the rubric", "value": "{value}" }
  ],
  "interaction_mode": "scoped_per_user",
  "target_user_ids": ["{interviewer user id}"]
}
```

Fill-ins:

- `{rec_part}`: `, recommendation {Strong yes | Yes | Undecided | No}` when set, else empty.
- `{dim_line}`: the dimension with the biggest gap between the interviewer's and the review's ratings, when both are filled: `The biggest gap is {dimension}: you gave {a}, the review gave {b}.` Else empty.
- `{value}`: `{"kind":"interview_calibration","app_id":"<interviews app id>","interview_id":"...","rubric_version":"...","ai_original":<orig>,"human":<h or null>}`.

## Handling the answer (agent turn)

The click starts a turn in the same thread, under the interviewer.

- **Submit:** write `calibration_cause` = the picked value (or `other` if none was picked but a reason was written), `calibration_note` = their line as written, `calibration_status: "answered"`. Read back. Reply: `Recorded: {cause label}. "{note}". The rubric does not change until the same cause comes up again and {approver_first_name} approves a new version.`
- **Exception:** write `calibration_cause: "exception"`, the note if any, `calibration_status: "exception"`. Reply: `Recorded as an exception; it will not count toward a rubric change.`
- Submit with neither a cause nor a reason: ask for one in a single line and leave it pending.

Never re-rate the interview, never argue with the answer, and never touch the interviewer's own fields.
