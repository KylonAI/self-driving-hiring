# Interview cards

Every question in install goes out as a card (`ui send`), one card per round. Each card has a short markdown intro, a `field_group` of fields, a recommended option marked "(recommended)", and a **Submit** button. Use radio groups for single choices, multi-select fields where your `ui send` supports them (otherwise a radio group plus a textarea "Anything else"), and textareas for names and free text. Prefill from what you already know (the workspace's members, an existing Room, a connected scheduler).

After each submission, play the answers back in one line and send the next card. Write everything into `hiring-brief.md`.

## Round 1: roles and people

Intro: "A few questions about who you are hiring and who decides. About two minutes."

| Field | Type | Options or hint |
|---|---|---|
| `roles` | textarea | "One line per open role: name, and what it needs most. For example: Founding engineer: ships with coding agents daily, owns features end to end." |
| `volume` | radio | Under 20 a month / 20 to 100 a month (recommended starting point) / 100 to 500 a month / More |
| `deciders` | textarea | "Who looks at screening results and clicks Invite to interview or Not a fit?" Prefill with workspace members as mentions. |
| `screening_sender` | radio of members | "Whose mailbox sends the screening email to careers form applicants?" Recommend the owner of the hiring inbox. |
| `interviewers` | textarea | "Who interviews, and the email their scheduler uses." |
| `approver` | radio of members | "One person who approves rubric versions." Recommend the person who owns hiring decisions. |

## Round 2: sources and tools

Intro: "Where applications come from and the tools around interviews."

| Field | Type | Options |
|---|---|---|
| `sources` | multi-select | Careers form on our site / Shared hiring inbox (for example `hiring@example.com`) / Teammates' personal inboxes / Referrals in chat / Job boards / Other |
| `form_tool` | radio | Our own site sends a webhook / A form tool (Tally, Typeform, Google Forms) / Not sure (recommended: we will look) |
| `mail` | radio | Google Workspace / Microsoft 365 / Other |
| `scheduler` | radio | Cal.com / Calendly / Google Calendar booking page / None yet |
| `note_taker` | radio | Read AI / Another note taker / None |
| `existing` | radio | No candidate list yet / A spreadsheet / Another tracker / Scattered in mail and chat |

## Round 3: screening, language and limits

Intro: "How applicants are screened, which language you write in, and your limits."

| Field | Type | Options |
|---|---|---|
| `usage_report` | radio | Yes, for every role (recommended for technical roles) / Only some roles / No |
| `voice_screen` | radio | Yes, a 10-minute English voice screen (recommended) / Only some roles / No |
| `candidate_language` | radio | English (recommended) / Other: name it |
| `team_language` | radio | English / Other: name it |
| `where_hiring` | textarea | "Countries or regions you hire in." |
| `retention` | radio | Keep candidate data 12 months (recommended) / 6 months / 24 months / Our policy says: write it |
| `recordings` | radio | Hiring team only (recommended) / Interviewers of that candidate only / Do not keep recordings |
| `compliance` | textarea | "Anything your counsel or policy requires: consent wording, notices, rules on AI tools in hiring, data location." |

Below the fields, one line: "The voice screen asks every candidate to agree to recording, transcription and AI assessment before it starts. A person makes every hiring decision."

## Mailbox scan card

Send to the mailbox owner, in their own thread.

> To see how many applications land in `<mailbox>` and from where, may I read the **headers only** (sender domain, subject, date, attachment names) of the last 60 days, under your own access? I keep no message bodies and discard the raw list once we agree on the summary.

Buttons: **Yes, read headers** (primary) / **Not now**. Single choice, scoped to the owner.

## Design approval card

A preview of the uploaded design page (an `item` block linking the file), then:

> This is the hiring setup I propose. Nothing is built until you approve it.

Radio `decision`: **Approve as is** / **Approve with changes** / **Not yet**. Textarea `changes`: "What to change". Button **Submit**. Scoped to the person who asked for the install, plus anyone they name.

On **Approve with changes**, make the changes, post the revised page, and send the card again. Record the final approval in the brief: date, who, which version of the page.

## Rubric v1 card

In the Rubric versions thread, scoped to the approver:

- `markdown`: the v1 text, collapsed after the bar.
- `markdown`: "This is the first version. First-pass reviews start only after you approve it. Later versions are proposed when interviewers' calibration answers repeat, and each needs your approval."
- Buttons: **Approve v1** (primary) / **Change**. **Change** opens a textarea for what to change; revise and send again.
