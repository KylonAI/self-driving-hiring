# The design page

One HTML or Markdown page, readable in five minutes, uploaded to the hiring Room (or the Room where the install started). It is the thing the person approves; Phase 4 builds exactly what it says. Use the team's own words for roles and stages. Use made-up people in every example (`Maya Chen`, `Sam`, `Priya`, `hiring@example.com`), never real applicants.

## Sections

### 1. The flow

A numbered list, one line per step, with who does it. For a team that runs everything:

1. An application arrives (careers form, `hiring@example.com`, or a teammate's inbox). One card at the top of the hiring Room starts that applicant's thread, and a candidate record is created in the Interviews App. **Agent.**
2. Every new applicant gets one screening email drafted (usage report link, voice screen link, in either order): a reply in their own email thread from the inbox they wrote to, or from `<screening sender>`'s mailbox for careers form applicants. A person reads it and presses Send. **Agent drafts, person sends.**
3. The candidate runs the usage report on their computer and replies with the HTML; they take the 10-minute English voice screen from the link. Both land in their thread. **Candidate.**
4. The agent matches the applicant to the role and writes a first-pass screening review against the active rubric version. **Agent.**
5. A person looks at the results in the thread and clicks **Invite to interview** or **Not a fit** on the card; the first click locks. Not a fit sends nothing and records who decided. **Person.**
6. Invite to interview: the agent drafts the interview invite from the clicker's own mailbox, booking link only (no sign-up, no build task). The clicker sends it. **Agent drafts, person sends.**
7. The booking lands on the interview record. **Automation.**
8. After the call, the note taker's recap and a first-pass interview review land on the record, beside the interviewer's own scores. **Automation.**
9. When the interviewer's score and the first-pass review differ by a point or more, the interviewer gets one calibration card. **Automation, person answers.**
10. When the same cause comes up twice, the agent drafts the next rubric version; it takes effect only when `<approver>` approves. **Agent drafts, person approves.**

Drop the steps the team does not run (no voice screen, no note taker) and say what replaces them.

### 2. Sources

The table from `look.md`, trimmed to what the design uses: source, owner, personal or team, how it reaches the Room (webhook, inbox Automation under the owner, a person forwarding to the thread).

### 3. Kylon mapping

| Piece | What it is here |
|---|---|
| Room | `<hiring room>`: one thread per candidate; a "Rubric versions" thread |
| App | Interviews (private to the Room); Voice Screen (public link, email-code sign-in) |
| Automations | One row each: name, trigger, runs as, reads, writes, posts. All start paused. |
| Connections | Each with its owner: mailbox, scheduler, note taker |
| Agent | The hiring agent, a member of the Room |
| Skills | `hiring-practice`, `install-hiring`, the two template sources |

### 4. People and approvals

| Who | Does what |
|---|---|
| `<deciders>` | Look at screening results; click Invite to interview or Not a fit; decide every next step; send drafts from their own mailbox |
| `<screening sender>` | Reads and sends the screening email for careers form applicants (email applicants get it from the inbox they wrote to) |
| `<interviewers>` | Interview; fill their own scores; answer calibration cards |
| `<approver>` | Approves each rubric version, starting with v1 |
| `<voice app owner>` | Maintains the Voice Screen App and its keys; gets processing alerts |
| `<automation owner>` | Resumes and pauses the Automations |

### 5. Roles and options

The role ids and labels (lower_snake_case ids, never changed once records use them), the source options, the candidate stages, the candidate email language and the team summary language.

### 6. What candidates see

- The screening email, the interview invite and the next-step email (from `hiring-practice/references/decisions-and-drafts.md`), filled for this team with a made-up candidate.
- The voice screen's consent line (recording, transcription and AI assessment) and what the candidate sees after the call.
- The usage report's privacy note: it runs on their computer, makes no network requests, and reaches the team only when they send it.

State plainly: nothing is sent to a candidate without a person pressing Send, and a person makes every decision.

### 7. Data and retention

Where each kind of data lives (application in the thread and the record; report in the thread; voice recording and transcript in the Voice Screen App and the hiring Room's files; recaps on the interview record), who can see each, how long it is kept, how a candidate's data is deleted on request, and the compliance points the team gave in round 3.

### 8. Open questions and out of scope

For example: job board integrations, offer letters, background checks, onboarding.

## Approval

Send the design approval card (`interview-cards.md`). Record in `hiring-brief.md`: approved by, date, and the page version. A later change to sources, Automations, people or retention goes back through the card.
