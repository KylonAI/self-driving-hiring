# Intake: where applications come from

Every application, wherever it arrives, ends the same way: one card at the top of the hiring Room (the candidate's thread), one candidate record in the Interviews App that points at it, and one screening email drafted for a person to send (`references/decisions-and-drafts.md`). Nothing goes to the applicant automatically, and nobody is mentioned on the card.

## Sources

| Source | How it comes in | Template |
|---|---|---|
| Careers form on the team's site | The form POSTs one JSON body per application to a webhook Automation | `code/automations/careers-intake.md` |
| A shared hiring inbox (for example `hiring@example.com`) | The inbox owner's mail connection, checked on a schedule, under the owner's access | `code/automations/inbox-applications.md` |
| A teammate's own inbox | Same template, one Automation per person who wants it, under their own access | `code/automations/inbox-applications.md` |
| Referral or a person dropping a CV in the Room | An agent turn in the Room: the person who brings it asks you to add the candidate | by hand, same steps |
| A job board that emails applications | Usually lands in the hiring inbox; recognised by sender in the inbox template | `code/automations/inbox-applications.md` |

## The card

Lead with what the team needs to read the application:

- Name, role applied for, email.
- Where based, and any role facts the form asks (study level and graduation for internships, time zone, work authorisation if the role needs it), all as the applicant wrote them.
- Links: LinkedIn, X, GitHub, personal site or resume, a project they built.
- What they use day to day (for roles that need it: AI tools and plans, how many coding agents).
- Submitted time and campaign source (from UTM fields), in one line.
- Their own words (anything else, what they built with agents) folded, so the card stays short.

Card status: `New application`, `Already in Interviews: <stage>`, `Possible repeat applicant`, or `TEST`.

Buttons: **Invite to interview** (primary) and **Not a fit**, single choice (`interaction_mode: "single"`), so the first click locks the card. A person normally clicks after the screening results are in the thread and they have looked at them. No buttons on a card for someone already in Interviews by email.

The card's fallback text is a contract: later steps read it. Keep its line format stable (`New application for <role>: <name> (<email>) ...`).

## The candidate record

Right after the card posts, create the candidate in the Interviews App through the record API (`references/interviews-app.md`):

- `name`, `email` (lowercase, exactly as the applicant gave it), `role`, `source`, `stage: "new"`.
- `location`, `education`, `background` from what they wrote, if the form asks.
- `resume_url` if given.
- `hiring_thread_url`: the new card's thread URL.

The record has to exist with the right email before the screening email goes out: the Voice Screen App only lets a candidate sign in if their email matches a candidate record. If creating the record fails, the card still stands; post one line in the thread saying the record is missing, hold the screening draft, and retry on the next run.

## The screening email

Once the record exists, the intake Automation schedules one turn in the candidate's thread that drafts the screening email (usage report link and voice screen link, in either order): as a reply in the applicant's own email for email applications, or from the screening sender's mailbox for the careers form and other paths. A person reads it and presses Send. Details: `references/decisions-and-drafts.md`.

## Repeat applicants

Look the email up in the Interviews App before posting (`GET /api/candidates`):

- **Same email, has a thread:** no new top-level card. Post a short "applied again" card in their thread (role, date, the key answers, current stage), and append one line to the candidate's `notes` (`<date>: applied again through <source> for <role>.`), unless that line is already there.
- **Same email, no thread:** post the card marked `Already in Interviews: <stage>`, no buttons, and set `hiring_thread_url` to it.
- **Same name, different email:** post the normal card with a warning that links the earlier thread. Do not merge records; a person decides whether it is the same person.
- **Lookup failed:** post the normal card with one line asking the team to search Interviews first.

Name matching uses all name words in any order (and both scripts if names come in two), and only when there are at least two words. A single first name is never a match.

## De-duplication

- Careers form: the key is a hash of the whole sorted body. A retried or replayed delivery posts nothing. Keep the last 1,000 keys in the Automation's state with the card id.
- Email: the key is the message id. A forwarded copy of an application already carded from the form is a repeat applicant (same email), not a new card.

## Tests

`test: true` in the body, or an `@example.com` email: post the same card marked TEST, create the candidate with a `TEST` prefix in `notes`, and never draft a real email. Use these for rehearsals.

## If the form hand-off fails

The careers page should show its thank-you only when the webhook answers 2xx, and otherwise ask the applicant to email the hiring inbox. Then the inbox template picks it up. Check this with the person who owns the careers page at install; it is their page, not yours.
