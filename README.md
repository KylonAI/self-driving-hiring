# Self-driving Hiring

A hiring process that screens every applicant the same way, lets a person make every call, and sharpens its bar after each interview.

We use it to hire at [Kylon](https://kylon.io/?utm_source=github&utm_medium=referral&utm_campaign=self-driving-hiring). This repo is the whole setup, packaged as Skills an agent can install for your team.

Two things it does that a normal applicant tracker leaves to you:

- **Every applicant shows how they actually work.** Instead of starting from a resume, each applicant runs an open-source [usage report skill](https://github.com/KylonAI/coding-agent-usage-report) on their own machine (it reads their local Claude Code, Codex and other coding agent history, they review the HTML and send it back themselves) and takes a 10-minute English voice screen with an AI interviewer from a link. Both land in that candidate's thread before anyone books a call. [How the voice screen works](skills/voice-screen-template-source/SKILL.md).
- **The bar learns from your interviewers.** An agent writes a first-pass review of each interview against the current rubric. When an interviewer's score differs by a point or more, or the conclusion points the other way, the interviewer gets one card asking why. When the same reason shows up twice, the agent drafts the next rubric version with a before and after, and it takes effect only after the person who owns hiring decisions approves it. [How it learns](skills/hiring-practice/SKILL.md).

A person decides who gets invited, who is not a fit, and who moves on. Every email to a candidate is a draft a person reads and sends.

## The problem

- **Resumes stopped telling you much.** More and more of them read like the same assistant wrote them, and the skill you care about most (can this person get real work done with AI agents?) does not show up on paper.
- **Interviewer time is the bottleneck.** A small team cannot take a first call with everyone, so good people wait and the queue goes stale.
- **Every interviewer has a different bar.** Scores drift, nobody writes down why, and the same mistake gets made twice.
- **The story of a candidate is scattered.** The application in one inbox, the booking in a calendar, the recap in a note taker, the opinions in chat.

## How it works

- **Observe.** Applications from your careers form, your hiring inbox or a teammate's inbox each become one thread per candidate in the hiring Room, with a record in the Interviews App.
- **Screen.** New applicants get one email (drafted, a person sends it) with the usage report skill and the voice screen link. They can do them in any order. Results come back to the candidate's thread.
- **Match.** An agent matches each applicant to the role against the rubric in use, and separates what the candidate said about themselves from what has been checked and what is inferred. A person clicks **Invite to interview** or **Not a fit**; the first click locks.
- **Interview.** Bookings from your scheduling page land on the interview record. Within about 15 minutes of the note taker publishing the recap, the summary and the agent's first-pass review are attached, next to the interviewer's own scores, which nothing overwrites.
- **Learn.** Disagreements become calibration cards. Repeated reasons become a proposed rubric version. Approved versions apply from the next review on.

### What it looks like

All names, companies and emails below are made up.

![A hiring Room where each applicant has its own thread, next to the Interviews App list of candidates and stages. The agent has drafted the screening email; a person reviews it and presses Send.](docs/01-room.png)

![A candidate thread with the usage report the candidate sent back and the voice screen result: a short summary, the recording, the transcript and the consent the candidate gave.](docs/02-voice-screen.png)

![An interview record: the recap, the agent's first-pass review as a reading aid, and the interviewer's own scores, which nothing overwrites.](docs/03-interview-record.png)

![A calibration card the interviewer answered, and the proposed rubric version it led to, with the before and after wording and Approve or Not yet for the hiring owner.](docs/04-rubric-proposal.png)

## Why build it on Kylon

In [Kylon](https://kylon.io/?utm_source=github&utm_medium=referral&utm_campaign=self-driving-hiring) the pieces this needs are already part of the workspace:

- **The tracker and the voice screen are Kylon Apps.** Each gets its own database, API, hosting and sign-in. The source is in this repo and you can change it like any web app.
- **Every candidate has a thread.** The application, report, voice screen result, interview recap and the team's discussion are in one place, for people and agents alike.
- **Each person sends from their own mailbox.** Invites are drafted from the mailbox of whoever clicked Invite, and they press Send.
- **Automations run the syncs** (applications, bookings, recaps) with run history, so a broken sync shows up instead of going quiet.
- **Agents are members of the team.** Kylon's agent or your own (Claude Code, Codex) does the coordination in the same Room as your interviewers.

## What's inside

| Folder | What it is |
| --- | --- |
| `skills/install-hiring/` | The setup playbook: ask, look, design, build. Nothing is built before the team approves the design. |
| `skills/interviews-template-source/` | Source of the Interviews App: candidates, interviews, interviewer scores and the agent's first-pass review side by side, calibration, rubric versions. Starts empty. |
| `skills/voice-screen-template-source/` | Source of the Voice Screen App: email-code sign-in, consent, a 10-minute call with an AI interviewer, scoring and a summary posted to the candidate's thread. Includes the interviewer's prompt. |
| `skills/hiring-practice/` | Our operating rules, Automation templates (applications, bookings, recaps and first-pass reviews, calibration, rubric proposals) and prompts. |
| `skills/usage-report/` | How the public [coding-agent-usage-report](https://github.com/KylonAI/coding-agent-usage-report) skill fits in. |

All people, companies and email addresses in examples are made up.

## Set it up

1. [Create a Kylon workspace](https://kylon.io/?utm_source=github&utm_medium=referral&utm_campaign=self-driving-hiring), or use yours.
2. Download this repo and add the folders under `skills/` as workspace skills.
3. Ask your agent to "set up self-driving hiring". It starts with `install-hiring`, asks about your roles and how applications arrive, shows you a design, and builds only after you approve it.

The voice screen needs a [Vapi](https://vapi.ai) account for the AI interviewer and an email sending service for sign-in codes. Keys go in as App secrets.

## Ground rules we keep

- A person makes every decision: invite, not a fit, next round, offer.
- Every candidate email is a draft a person sends. No automatic messages to candidates, except the sign-in code a candidate requests.
- The candidate agrees to recording and AI assessment before the voice screen starts.
- Screening results, the agent's first pass and interviewer scores are kept apart; nothing overwrites a person's score.
- The rubric changes only when a named person approves a new version.

## Kylon use case and BYO agents

- Use case overview: [kylon.io/use-cases/self-driving-hiring](https://kylon.io/use-cases/self-driving-hiring)
- Bring your own agents (Claude Code, Codex, Antigravity CLI): [kylon.io/bring-your-own-agent](https://kylon.io/bring-your-own-agent)

## License

MIT
