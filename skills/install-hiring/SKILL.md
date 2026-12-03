---
name: install-hiring
description: Design, then install, a self-driving hiring process in this Kylon workspace. Works in a fixed order. First interview the person about roles, hiring volume, where applications arrive (careers form, hiring inbox, personal inboxes), who interviews and who decides, the booking tool, the note taker, languages and compliance limits. Then look at what the workspace and their tools already have. Then write a design page (sources, one thread per candidate, the Apps, the Automations, who approves what) and get it approved on a card. Only after that build the Interviews App, the Voice Screen App, the Automations from hiring-practice (saved paused) and a first rubric version the team approves. Never sends anything to candidates; every candidate email is a draft a person sends. Use when someone wants to set up hiring, an applicant tracker, a voice screen or interview scorecards in Kylon, installs this repo, or asks why applications, bookings or recaps are not landing.
human_description: Guides an Agent through designing your hiring process with you, getting your sign-off, then building the interview tracker, the voice screen and the Automations, with every decision and every email left to your team.
---

# Install hiring

This skill takes a team from a first conversation to a working hiring setup in four phases: **ask, look, design, build**. What gets built:

- a **hiring Room** where every applicant has one thread;
- the **Interviews App** (candidates, interviews, interviewer scores beside the agent's first pass, calibration, rubric versions), from `interviews-template-source`;
- the **Voice Screen App** (a 10-minute English AI voice screen candidates take from a link), from `voice-screen-template-source`, if the team wants it;
- the **Automations** from `hiring-practice` (applications, bookings, recaps and first-pass reviews, calibration, rubric proposals, voice screen relay), each saved paused;
- a **first rubric version** that the team's approver approves.

After install, day-to-day work follows `hiring-practice`. Candidates also use the public usage report (`skills/usage-report/README.md`).

## Ground rules

- **Design before build.** Phases 1 to 3 only ask, read and write a design. No Room, App, Automation, connection grant or import is created before the person approves the design on the approval card (step 5). Anything that later changes the design goes back through that card.
- **Nothing outbound.** This skill never emails, messages or posts to a candidate. Every candidate email in the practice is a Draft Card from a person's own mailbox, and that person presses Send. No Automation you save sends anything to a candidate.
- **A person decides.** The agent matches each applicant to the role and writes a first-pass review; a person looks at the screening results and clicks Invite to interview or Not a fit, and a person decides every next step. Say it that way in the design, the guideline and every card. Never describe the setup as AI deciding, ranking out or rejecting anyone.
- **Each person's own account.** Mailboxes, calendars and note takers are connected by their owner and read under that owner's own access. Never grant a personal connection to an App or to yourself, and never read one person's mailbox with another person's access. Where an Automation needs a personal account (a note taker for interview recaps, a mailbox for drafts), the account's owner creates that Automation in their own turn, so it runs on their own delegation.
- **Nothing moves without a yes.** Show what you plan to read, import or change and wait for the OK.
- **Stay on topic.** When you look through mail or the workspace, mention only what touches hiring. Never quote private email content back, and never copy candidate data into the design page: use made-up examples (`Maya Chen`, `hiring@example.com`).
- **Ask with cards, never with a list of questions in chat.** Every question goes out as a Kylon card (`ui send`) with clickable options, a recommended option, and a submit button. The cards are in `references/interview-cards.md`. Prefill what you already know. Keep each message short.

## Phase 1: Ask

### 1. Interview the person

Before reading anything, send three card rounds from `references/interview-cards.md`. Send one, wait for the submission, play it back in one line, send the next.

1. **Roles and people:** the open roles and what each needs; how many applicants a month; who reads screening results and clicks Invite to interview or Not a fit; who sends the screening email for careers form applicants; who interviews (and their scheduler email); who approves rubric versions (one named person).
2. **Sources and tools:** where applications arrive (careers form on their site, a shared hiring inbox, teammates' personal inboxes, referrals, job boards); the booking tool (Cal.com, Calendly, Google Calendar booking pages, none); the meeting note taker (Read AI, another, none); mail provider (Google Workspace, Microsoft 365).
3. **Screening, language and limits:** whether to run the usage report and the voice screen, for which roles; the language of candidate email and of team summaries (the voice screen itself is English); compliance limits: where they hire, how long to keep recordings, transcripts and rejected applicants' data, who may see voice recordings, and any local rules on using AI tools in hiring that their counsel has flagged. You do not give legal advice; you record what they tell you and design to it.

Write the answers into a short brief file in the Room (`hiring-brief.md`) and confirm it in one message.

## Phase 2: Look

### 2. Read what the workspace already has

Read only, change nothing. Details in `references/look.md`.

- Rooms: is there already a hiring Room, and does it have a guideline?
- Automations (`workflow list`, then `workflow show` for likely ones) that already touch applications, bookings or meeting notes.
- Apps or files that hold a candidate list or interview notes.

### 3. Read the sources

With each owner's OK, and under their own access:

- **Careers form:** where it posts today, and one real (or test) submission's fields, so the intake mapping is right.
- **Mailboxes** that receive applications: a header-only scan of recent mail (sender domains, subjects, attachment names; no bodies) to see the volume, which job boards send mail, and whether applications land in personal inboxes the team did not mention. Ask with the mailbox scan card. A no is fine; say what that may miss.
- **Scheduler:** the event types, which of them are interviews, and who hosts each (`connection list --toolkit <scheduler>` under the owner).
- **Note taker:** which interviewers have it, and whether it is connected (`connection list --toolkit <note taker>` under each interviewer).
- **Existing candidates:** a sheet, an old tracker, or a list in chat. Count rows and note the columns; import nothing yet.

Write the result as a short table in the brief: source, owner, volume, connected or not, what it would take. Discard raw header data once the table is agreed.

## Phase 3: Design

### 4. Write the design page

One page the person can read in five minutes. Follow `references/design.md`. It covers:

1. **The flow** in the team's words: application, one thread and record, screening email (report and voice screen), first-pass screening review, Invite to interview or Not a fit, interview invite, booking, recap and first-pass interview review, calibration, rubric versions.
2. **Sources:** each, its owner, personal or team, and how it reaches the hiring Room.
3. **Kylon mapping:** the hiring Room, the two Apps, each Automation (trigger, runs as, writes), the Connections and who owns each, the agent, the Skills.
4. **People and approvals:** who clicks Invite to interview and Not a fit, who sends the screening email, who interviews, who approves rubric versions, who maintains the Voice Screen App, who resumes Automations.
5. **Roles and options:** the role ids and labels, the source options, the languages. Option ids never change once records use them.
6. **What candidates see:** the three draft emails, the voice screen consent text, the usage report's privacy note.
7. **Data and retention:** what is stored where, who can see recordings, how long things are kept, and what the team decided on compliance.
8. **Open questions and what is out of scope.**

### 5. Get it approved

Upload the design page and send the approval card from `references/interview-cards.md` (a preview of the page plus **Approve as is**, **Approve with changes**, **Not yet**). Revise and resend until approved. The approval is the authorization for everything in Phase 4; record it in the brief with the date and the approver's name.

## Phase 4: Build

Build in this order. Each step ends with a one-line check posted in the Room.

### 6. The hiring Room

Create or reuse the Room the design names. Write its guideline from `hiring-practice/references/operating-rules.md`, trimmed to this team (roles, who decides, languages, the never list). Open one thread called "Rubric versions" for proposals and approvals; its id fills `__RUBRIC_THREAD_ID__`.

### 7. The Interviews App

Follow `interviews-template-source`, with the changes in `references/interviews-app-build.md`: leave the placeholder App id and base URL (the Kylon build supplies the real ones), the team's role and source options, labels in the team's language, an empty database, preview checks, then publish private to the hiring Room after the person confirms. Leave the template's rubric step for step 11.

### 8. The screening tools (if the design includes them)

**Voice Screen App.** 
Follow `voice-screen-template-source`, with `references/voice-screen-build.md`: the Vapi assistant (from the template's `references/interviewer-assistant.md`), Resend with a verified sending domain for the sign-in code email, scoring through the workspace model proxy, every variable set as an App secret, a test with an address in `VOICE_TEST_EMAILS`, then publish public (candidates open it from a link; only emails in the Interviews App can sign in).

**Usage report.** Fork the public [coding-agent-usage-report](https://github.com/KylonAI/coding-agent-usage-report) repo into the team's own GitHub account (or ask the person to). In the fork, set `DEFAULT_RECIPIENT` in `scripts/scan_usage.py` to the team's hiring address and change the greeting in the generated email text to the team's name (`../usage-report/README.md`). Open the fork's README to check it loads, then put the fork's link in the screening email template (`hiring-practice/references/decisions-and-drafts.md`, email 1) in place of `<usage report repo link>`. Never link the original repo: its ready-made reply links address the original team, not yours.

### 9. Connect each person

For each source in the design, open or reuse a thread in the hiring Room and mention the owner: which account, why, and what will be read. Their reply starts a turn under their own access:

1. `connection list --toolkit <toolkit>`; use an existing one if it is theirs.
2. Otherwise `connection create --toolkit <toolkit>` sends them the sign-in card. Wait until it comes back authorized.
3. Note the connection id for that person's Automation only.

Team accounts (the scheduler's webhook, a shared inbox) are connected once by the person who owns them.

### 10. The Automations

From `hiring-practice/code/automations/`, only the ones the design lists, in this order: careers intake, inbox applications (one per mailbox, under its owner), booking sync, recap review and calibration (created by the note-taker owner, one copy per note-taker account), rubric proposal, voice screen relay, and translate content (only if the team works in two languages). For each:

1. Fill the placeholders (`README.md` lists them) from the design and the connections.
2. Write the saved code with the shared helpers; show the person the trigger, what it reads, what it writes and posts, and confirm nothing reaches a candidate.
3. Webhooks: `workflow create --trigger webhook`, then give the owner the URL and the event list for their scheduler or form (`workflow webhook profiles` for the payload format).
4. Rehearse with `DRY_RUN = true` as the template says, and show the result.
5. Save it **paused**. The person resumes it from the Room after step 12.

### 11. The first rubric version

Draft v1 from `hiring-practice/references/rubric.md`, adapted to the team's roles (keep the five-level bar, the four dimensions and the calibration causes). Save it in the Interviews App as `rubric_versions` with `status: "draft"`. Post it in the Rubric versions thread with **Approve v1** and **Change**, scoped to the approver. Only after they approve: `status: "active"`, `approved_by`, `approved_at`. Until a version is active, no first-pass review is written.

### 12. End-to-end test

With a made-up applicant (`TEST Maya Chen`, an address in `VOICE_TEST_EMAILS`), walk the whole flow with the person watching: the application card and record, the screening email draft (not sent), a voice screen in test mode, an Invite to interview click and its draft (not sent), a test booking, a test recap, a first-pass review, and a calibration card to yourself. Delete the test records afterwards and say so. Then the person resumes the Automations.

### 13. Wrap up

Post one checklist card: the Room and guideline, both Apps with links, each Automation with its owner and state, each connection with who connected it, the active rubric version and who approved it, and who still has to connect. Point the team to `hiring-practice` for the day-to-day.

## When something does not land

- **No application card:** the intake Automation's recent runs; a form that changed its fields; a mailbox connection that expired (the owner reconnects in their own turn).
- **No booking on the record:** the webhook's recent deliveries; the event type missing from `__INTERVIEW_EVENT_SLUGS__`; the recap check's safety net re-syncs recent bookings.
- **No recap or first-pass review:** the interviewer's note taker connection; the recap may not be published yet; no active rubric version.
- **A candidate cannot sign in to the voice screen:** their email is not on a candidate record, or differs from the one they used; fix the record (a person confirms an email change).

Fix code in the Automation, never by writing records by hand.
