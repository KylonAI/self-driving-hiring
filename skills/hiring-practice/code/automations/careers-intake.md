# Careers intake

**Goal:** Every application from the careers form lands once in the hiring Room as its own thread, with the applicant's answers and links, a matching candidate record in the Interviews App, and one screening email drafted for `<screening sender>` to read and send.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Webhook (`workflow create --trigger webhook`) | the hiring agent | top level of the hiring Room, or an existing candidate's thread | Interviews App `candidates` |

Guide: `references/intake.md`.

## Setup

1. Create the webhook Automation and give the careers page owner its URL. They add it to the form's submit handler (server side, so the URL is not public in the page) and send one JSON body per application.
2. Ask them to show the thank-you message only when the webhook answers 2xx, and otherwise ask the applicant to email the hiring inbox.
3. Agree the payload. Required: `type: "job_application"`, `name` (or `firstName` and `lastName`), `email`, and `role` (the Interviews App role id) or `roleName`. Everything else is optional and mapped if present:

```json
{
  "type": "job_application",
  "role": "founding_engineer",
  "roleName": "Founding Engineer",
  "name": "Maya Chen",
  "email": "maya.chen@example.com",
  "location": "Lisbon, Portugal",
  "studyLevel": "Bachelor's",
  "graduation": "2027-06",
  "linkedin": "https://www.linkedin.com/in/example",
  "x": "@example",
  "github": "https://github.com/example",
  "resume": "https://example.com/maya-cv.pdf",
  "project": "https://example.com/project",
  "labels": { "aiSpend": "$100 to $200", "subscriptions": "Two coding agent plans", "agentCount": "3 or more" },
  "agentProducts": "What they use and for what, in their words",
  "note": "Anything else",
  "sourcePage": "/careers/founding-engineer",
  "utmSource": "newsletter", "utmMedium": "email", "utmCampaign": "launch",
  "submittedAt": "2026-11-24T09:12:00Z",
  "test": false
}
```

## Steps

1. **Accept only** a webhook run whose body is `type: "job_application"` with a name and a valid email. Anything else: log and stop.
2. **Normalise:** clean every text field (`clean()`), lowercase the email, cap lengths, turn links into safe `https` links, and an X handle into a profile link.
3. **Key:** SHA-256 of the body with keys sorted. If state already has this key with a card id, stop: a retry or replay posts nothing.
4. **Test?** `test: true` or an `@example.com` email: carry on, but mark the card and the record TEST, and run the repeat lookup against TEST records only (an `@example.com` email or a name starting `TEST`), so a test never lands in a real candidate's thread.
5. **Repeat lookup:** `GET /api/candidates` on the Interviews App. Match by email; else by all name words in any order when there are at least two. Lookup failure is not fatal.
6. **Same email with a thread:** post a short "applied again" card in that thread (role, date, email, location, key answers, link to resume or project, current stage; their note folded). Append `<date>: applied again through the careers form for <role>.` to the candidate's `notes` (`PATCH /api/candidates/{id}`) unless already there. Save the key. Done.
7. **Otherwise post one card** at the top of the hiring Room:
   - `item`: title the name (prefixed `TEST · ` for tests), subtitle `Applied: <role>`, status `New application`, `Already in Interviews: <stage>`, `Possible repeat applicant` or `TEST`.
   - `alert` for a name match (link the earlier thread and show the other email) or a failed lookup ("search Interviews before acting").
   - `key_values`: email, based in, study level and graduation (internship roles), LinkedIn and X, other accounts, AI spend and plans, agent products used, website or resume, project, submitted (UTC, with the campaign as a hint).
   - `markdown`, collapsed: their words on agent products, then anything else.
   - Actions, unless the email is already in Interviews: `invite_to_interview` (**Invite to interview**, primary) and `not_a_fit` (**Not a fit**), each with `value` = `{ name, email, role }`; `interaction_mode: "single"` so the first click locks.
   - `fallback_text`: `New application for <role>: <name> (<email>), based in <location>. ... Screening email drafted for <screening sender>. Buttons, after the screening results are in: Invite to interview (drafts the interview invite from the clicker's own mailbox) or Not a fit.`
   - No mentions.
8. **Save the key** with the card id at once (keep the newest 1,000). Fail the run if state does not save.
9. **Create the candidate** through the record API: `name`, `email`, `role`, `source: "careers_form"`, `stage: "new"`, `location`, `education` (study level and graduation), `resume_url`, `hiring_thread_url` (the card's thread URL). For a same-email match without a thread, set only `hiring_thread_url` on the existing record. Read back. If this fails, post one line in the new thread ("Candidate record not created yet; retrying") and record the key as pending so the next delivery or a manual Run once retries only this step.
10. **Schedule the screening draft** once the record exists (new applicants only; not for TEST, repeats, or roles the team chose not to screen): a one-shot agent turn in the new thread, due in a minute, under `__SCREENING_SENDER__`: "Draft the screening email (`references/decisions-and-drafts.md`, email 1) from `<screening sender mailbox>` to the applicant only, in `__CANDIDATE_LANGUAGE__`. Check the usage report and voice screen links load. Mention the sender when it is ready. Send nothing." Key `draft:<card id>` in state, so a retry never schedules two.

## Never

- Send anything to the applicant, or mention anyone on the card. (The scheduled turn mentions only the screening sender, once, when the draft is ready.)
- Post twice for the same body.
- Merge two candidate records, or change an existing record's email.

## Rehearsal

Send two test bodies with `@example.com` emails (one new, one repeating the first email) with `DRY_RUN = true`, then for real. Check: one TEST card with buttons, one "applied again" card and notes line in that card's thread (the second body matched the first TEST record by email), one candidate record with the thread URL. For the screening draft, run one non-TEST body with your own address as the applicant and yourself as the screening sender; check the Draft Card, then discard it unsent. Then delete the test record by hand.

## Process text

> Trigger: the careers form POSTs one JSON body (`type: job_application`) per application to this webhook. The form shows its thank-you only on a 2xx answer, and otherwise asks the applicant to email `<hiring inbox>`.
>
> Steps: ignore anything that is not a job application with a name and a valid email. De-duplicate on a hash of the body; a retry never posts twice. Look the email up in the Interviews App: someone already there with a thread gets a short "applied again" card in that thread and one line on their notes, no new card. Otherwise post one card at the top of `<hiring room>` (one thread per applicant) with the answers and links, and two single-click buttons, Invite to interview and Not a fit; the first click locks. Then create the candidate record with the card's thread link, and schedule one turn in that thread that drafts the screening email (usage report link and voice screen link, in either order) from `<screening sender>`'s mailbox for them to read and send. Test submissions (`test: true` or an `@example.com` email) are marked TEST.
>
> A person clicks after the screening results are in the thread and they have looked at them. The click wakes the agent in that applicant's thread under the clicker. Invite to interview: draft the interview invite (booking link only) as a Draft Card from the clicker's own mailbox; the clicker presses Send. Not a fit: nothing is sent; record who decided.
>
> Nothing is sent to the applicant automatically and nobody is mentioned.
