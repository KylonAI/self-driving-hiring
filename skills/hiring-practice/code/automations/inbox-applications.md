# Inbox applications

**Goal:** Every new application that arrives by email in `<mailbox>` lands once in the hiring Room as its own thread with a candidate record, and gets one screening email draft in reply to the applicant's own email for `<mailbox owner>` to read and send. Usage reports that candidates send back land in their thread.

| Trigger | Runs as | Posts to | Writes |
|---|---|---|---|
| Cron, every 15 minutes | the mailbox owner's delegation (created in their own turn) | top level of the hiring Room, or the candidate's thread | Interviews App `candidates` |

One Automation per mailbox: the shared hiring inbox (for example `hiring@example.com`, owned by one named person), and any teammate who receives applications in their own inbox and wants them carded. Guide: `references/intake.md`, `references/decisions-and-drafts.md`.

## Setup

1. In the mailbox owner's own turn: `connection list --toolkit <gmail or outlook>`; if none, `connection create --toolkit ...` and wait for the sign-in card to come back authorised. Never grant their mailbox to the App or to yourself.
2. Agree what counts as an application with the owner: messages to the hiring address; messages from job boards the team uses (by sender); messages with a CV attached and a subject that names a role. Agree a skip list (recruiters, agencies, vendors).
3. Agree the start: only mail that arrives after the Automation is turned on. No reaching back.

## Steps

1. **List new messages** since the saved cursor (15-minute overlap), Inbox only, headers and snippet first.
2. **Usage report replies:** a message from an address that matches a candidate record, carrying an attachment named `coding-agent-report*.html`:
   - Save the attachment to the hiring Room's files.
   - Post one short card in the candidate's thread: "Usage report received from <name>, <date>", with the file.
   - Append `<date>: usage report received.` to the candidate's `notes`.
   - Key: the message id. Then continue to the next message.
3. **Classify the rest** with the agreed rules. Only when the rules cannot tell, read that one message body in memory and make one tool-free model call: `{ is_application, name, email, role_guess, links, summary }`. Never store the body.
4. **Repeat lookup** by sender email in the Interviews App, same rules as the careers intake. A known candidate with a thread gets an "applied again by email" note there and a line on `notes`; no new card, no new draft.
5. **New applicant:**
   - Post one card at the top of the hiring Room: name, email, role (the team's role id if clear, else "to confirm"), source (`email_hr` for the shared inbox, `email_team` for a personal one), links found in the email, a three-line summary in the team's language, the attachment names. Buttons **Invite to interview** and **Not a fit**, single choice; a person clicks after the screening results are in. No mentions.
   - Create the candidate through the record API with `hiring_thread_url` set to the card's thread and the sender's email exactly.
   - Schedule a one-shot agent turn in that thread, due in a minute, under the mailbox owner: "Draft the screening email (`references/decisions-and-drafts.md`, email 1) as a reply in the applicant's own email thread, from `<mailbox>`, to the applicant only, in `__CANDIDATE_LANGUAGE__`. Check the voice screen link and usage report link load. Never send. Then mention `<mailbox owner>` in one line."
6. **Key** every handled message id in state (keep the newest 2,000). Move the cursor after a clean run.

## Never

- Send or queue any email.
- Read or store bodies beyond the one in-memory classification call.
- Card mail that is not an application (newsletters, recruiters, vendors, interview bookings).
- Touch candidates who already have a booking or a decision.
- Run under anyone's access except the mailbox owner's.

## Rehearsal

With `DRY_RUN = true`, list the last 3 days and show the owner what would have been carded and which report replies would have been attached. Adjust the rules. Then send a test application from a test address you control with `TEST` at the start of the subject (the Automation marks those TEST, like `@example.com` addresses in the careers intake) and check: one TEST card, one record, one Draft Card in the owner's mailbox thread, nothing sent.

## Process text

> Every 15 minutes, under `<mailbox owner>`'s own access: new applications that arrive in `<mailbox>` get one card at the top of `<hiring room>` (one thread per applicant, buttons Invite to interview and Not a fit for a person to click once the screening results are in, no mentions) and a candidate record in the Interviews App with the thread link. Then a turn in that thread drafts one reply in the applicant's own email thread with the usage report link and the voice screen link, from `<mailbox>`, for `<mailbox owner>` to read and send. Replies carrying `coding-agent-report.html` are attached to the candidate's thread. Repeat applicants get a note in their existing thread. Only mail that arrives after this was turned on; nothing is ever sent automatically.
