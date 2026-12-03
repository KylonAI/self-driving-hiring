# Look

Phase 2 reads; it changes nothing. Ask the owner of anything personal before you read it, and read under their own access. The output is one table in `hiring-brief.md`.

## The workspace

- **Rooms.** Is there a hiring or recruiting Room? Read its guideline and pinned files. Note who is in it.
- **Automations.** `workflow list`, then `workflow show` for anything with "hiring", "candidate", "application", "interview", "booking" or "recap" in its name or goal. For each: trigger, what it reads, where it writes, whether it is running. The design decides later whether to replace, keep or leave each one; you change nothing now.
- **Apps.** Any App with candidates or interviews. `app docs <app id>` shows its API. Note the fields and how many records it holds.
- **Files.** Spreadsheets of applicants, interview notes, scorecards.

## Careers form

Find out where submissions go today (an email, a form tool, a webhook). Ask the person for one test submission with made-up data (`Maya Chen`, `maya@example.com`). Record each field name and an example value: name, email, role, links, resume, location, free text. The careers intake template maps these; providers rename fields, so mapping from a real payload matters.

If the site cannot send a webhook, the form tool usually can. If neither can, applications can arrive by email and the inbox template covers them.

## Mailboxes

Only with the owner's yes (mailbox scan card), under their connection, headers only:

- the last 60 days, messages that look like applications (subjects with "application", "apply", "resume", "CV", a role name; senders from job boards);
- per sender kind: direct applicants, job boards, referrals forwarded by teammates;
- volume per week, and attachment names (to see how often a resume or a usage report comes attached).

Keep only the summary counts and the job board names. Discard the raw list once the table is agreed. Never quote a message or name an applicant in the brief.

## Scheduler

Under the owner's connection: the event types, their slugs, the host of each, and whether a webhook already exists. Mark which event types are interviews; those slugs fill `__INTERVIEW_EVENT_SLUGS__`. Note each interviewer's scheduler email for `__INTERVIEWER_USERS__`.

## Note taker

For each interviewer, in their own turn: is the note taker connected (`connection list --toolkit <note taker>`)? Does it join interviews on its own, and does it publish a summary? List the interviewers without one; their interviews will have no recap and no first-pass interview review until they connect.

## Existing candidates

Count rows and note columns and stages. Map stages to the Interviews App's stages (new, invited, scheduled, interviewed, next_round, offer, on_hold, not_fit) as a proposal for the design. Import nothing in this phase.

## The table

| Source | Owner | Personal or team | Volume | Connected | What it needs |
|---|---|---|---|---|---|
| Careers form | Priya (site owner) | team | about 40 a month | webhook possible | intake Automation |
| `hiring@example.com` | Sam | team mailbox, Sam's access | about 25 a month | yes | inbox Automation under Sam |
| Cal.com "Interview 30 min" | Sam | personal | 8 a month | yes | webhook to booking sync |
| Read AI | Sam, Priya | personal | | Sam yes, Priya no | Priya connects |

The people and numbers above are made up. Write the real table in the brief, not in any shared design file that leaves the workspace.
