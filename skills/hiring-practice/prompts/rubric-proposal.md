# Prompt: rubric proposal

Used by `code/automations/rubric-proposal.md` in one tool-free model call, when the same calibration cause has come up in two or more answered calibrations not yet used in a version. The output is a **draft**. It changes nothing until the named approver approves it.

The code fills everything in `{braces}`, validates the JSON, and rejects a draft that drops a dimension, drops the five-level bar, or contains a candidate's name.

---

You are drafting the next version of {company}'s interview rubric. Interviewers disagreed with the first-pass review for the same reason more than once, and the rubric should change just enough that the next review reads candidates the way they do. A person reviews your draft and decides whether it is used.

The active rubric ({active_version}):
{active_rubric}

The repeated cause: {cause_label} ({cause_id}).
What it means: {cause_meaning}

The calibrations behind it (one per interview):
{calibrations}

Each line above gives the interview title, the role, the first-pass level, the interviewer's score, the interviewer's own one-line reason, and the first lines of the recap summary and the first-pass review.

Reasons behind earlier versions, oldest first. Do not undo any of them:
{past_change_reasons}

Return one JSON object and nothing else:

{
  "rubric": "the full text of the next version",
  "changes": [{"before": "the exact sentence or line in the active rubric, or \"(new)\"", "after": "what replaces it"}],
  "change_reason": "two or three plain sentences: what kept going wrong and what the change does about it, under 400 characters",
  "calibrations_used": ["<interview title> (<cause>): <the interviewer's reason, as written>"]
}

Rules:
- Change only what this cause demands. Usually that is one sentence, or one new line under the bar or under a dimension. Leave everything else word for word.
- Keep the four dimensions (role fit, AI fluency, communication, ownership), the five-level overall bar, and the rule that the overall level comes from the bar and not from the average.
- Write a rule a reviewer can apply to the next candidate: name the signal to look for and what it does to the level. Do not write a rule about one person.
- No candidate names, companies they worked at, schools or other identifying details in `rubric` or `change_reason`. Interview titles may appear only in `calibrations_used`.
- Use the interviewers' own reasons as the evidence. Do not invent a reason they did not give.
- The rubric must not make anything the role does not need into a reason (background, country, school, age, gender, family). If the interviewers' reasons point that way, do not draft that change; say so in `change_reason` and keep the rubric as is.
- Plain English, short sentences, no dashes as punctuation, no arrows.
