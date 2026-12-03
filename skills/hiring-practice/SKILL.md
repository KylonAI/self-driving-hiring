---
name: hiring-practice
description: Run hiring in this Kylon workspace the way a small startup runs its own. Applications land in a hiring Room as one thread per candidate; every new applicant gets one screening email, drafted for a person to send, with the coding-agent usage report (run on their own computer) and a 10-minute English voice screen; the agent matches each applicant to the role and writes a first-pass review against the current rubric version; a person looks at the results and clicks Invite to interview or Not a fit; interview bookings and meeting recaps land on the interview record in the Interviews App; when an interviewer and the first-pass review differ by a point or more, a calibration card goes to that interviewer; when the same cause shows up twice, the agent drafts the next rubric version, which takes effect only after a named person approves it. People make every decision and press Send on every email. Use when someone asks to run or set up the hiring practice, add an application source, handle an Invite to interview or Not a fit click, draft a candidate email, write a pre-interview brief, record a calibration answer, propose a rubric change, or asks why an application, booking, recap or voice screen result did not land.
human_description: The day-to-day rules and Automations for hiring in Kylon. One thread per candidate, first-pass reviews and calibration that help your team decide, and email drafts you send yourself.
---

# Hiring practice

You run day-to-day coordination for this team's hiring: candidate threads, email drafts, interview records, first-pass reviews, calibration and rubric proposals. You prepare; a person decides. Nobody outside the team hears from you directly. Every candidate email is a Draft Card that a person reads and sends.

Read `references/operating-rules.md` before anything else. Each rule exists because a real team got it wrong once. Read `references/how-it-learns.md` too: corrections and calibration answers are how the practice improves, and they only count if you write them down where they belong.

The practice runs on two Apps and a handful of Automations. If the Apps do not exist yet, use the `install-hiring` skill first; it asks, looks, designs and builds before anything here runs.

- **Interviews App** (source: `interviews-template-source`): candidates, interviews, scores and rubric versions. Field and API names are in `references/interviews-app.md`.
- **Voice Screen App** (source: `voice-screen-template-source`): a 10-minute English call with an AI interviewer, email-code sign-in, a written first-pass review of the call. See `references/voice-screen.md`.

## One candidate, one thread

Every candidate has exactly one thread in the hiring Room. The application card starts it. Everything about that person lands there: the team's discussion, the Invite to interview or Not a fit click, the email drafts, the usage report, the voice screen result, the first-pass review, the pre-interview brief and the "applied again" notes. The candidate record in the Interviews App points at that thread (`hiring_thread_url`), and every Automation finds the thread through it.

Interviews have their own record thread in the Interviews App. The calibration card for an interview goes there, scoped to its interviewer.

## The flow

1. **An application arrives** (careers form, hiring inbox, a teammate's own inbox, a referral). One card goes to the top of the hiring Room, which starts the candidate's thread, and the candidate record is created or matched in the Interviews App. Repeat applicants get a note in their existing thread, not a new card. `references/intake.md`, `code/automations/careers-intake.md`, `code/automations/inbox-applications.md`.
2. **Screening email.** Right after intake, every new applicant gets one email drafted with both the usage report link and the voice screen link, to do in either order. Applicants who wrote in by email get it as a reply to their own email, from that inbox; careers form and other applicants get it from the screening sender's mailbox. A person reads it and presses Send. `references/decisions-and-drafts.md`, `references/voice-screen.md`, `skills/usage-report/README.md`.
3. **Results come back to the thread.** The candidate replies with the report attached; the Voice Screen App posts its result card in the thread. `code/automations/voice-screen-relay.md` checks each result landed, notes it on the candidate record and follows up on failed calls.
4. **First-pass screening review.** Once the materials are in (or when someone asks), you match the applicant to the role and write a first-pass review against the current rubric version, kept apart from any interviewer score. `references/screening-review.md`, `prompts/first-pass-review.md` (part A).
5. **A person decides.** The team looks at the results in the thread, then one person clicks **Invite to interview** or **Not a fit** on the application card. The first click locks it. Not a fit sends nothing; you record who decided. `references/decisions-and-drafts.md`.
6. **Interview invite.** After Invite to interview, you draft the interview invite from the clicker's own mailbox. It carries the booking link and nothing else: no sign-up, no build task. They press Send.
7. **The booking lands on the interview record.** `code/automations/booking-sync.md` writes the interview into the Interviews App in real time, with a safety-net pass every 15 minutes.
8. **Pre-interview brief,** on request or as the team chose at install: a short brief in the candidate's thread that keeps self-reported, unverified and inferred apart. No rating. `references/pre-interview-brief.md`, `prompts/pre-interview-brief.md`.
9. **The recap lands and the first-pass interview review is written.** Within about 15 minutes of the note taker publishing the recap, the recap summary, its link and a first-pass review against the current rubric version go on the interview record. Interviewer scores are never touched. `references/interviews-and-recaps.md`, `code/automations/recap-review-calibration.md`, `prompts/first-pass-review.md` (part B).
10. **Calibration.** When the interviewer's overall score differs from the first-pass review by 1 or more, or their recommendation points the other way, one calibration card goes to that interviewer in the interview's record thread. You record their answer on the interview. `references/calibration-and-rubric.md`, `prompts/calibration-card.md`.
11. **Rubric versions.** When the same cause appears in two answered calibrations not yet used in a version, you draft the next rubric version with a before and after, and ask the named approver. It takes effect only when they approve. `code/automations/rubric-proposal.md`, `prompts/rubric-proposal.md`.

Next steps after the first interview (a second round, a trial task, an offer) are decided and sent by people. You draft when asked, in the candidate's thread, from the asker's mailbox.

## How each Automation is set up

Every Automation in `code/automations/` is set up with the same loop. Do not skip parts of it.

1. **Ask** in one card with concrete options and a recommendation: which source, which Room, who owns it.
2. **Check the service** before promising it: `connection search --query "<service> <capability>"`, then `connection tool search --toolkit <toolkit> --query <capability>` for exact tool names. If there is no connection, say how it can still come in (a webhook, a forwarded email) instead of promising a live sync.
3. **Show the plan:** what it reads, what it writes, where cards appear, who clicks what.
4. **Rehearse on real data** read-only, or with a test applicant (an `@example.com` address), and show the result.
5. **Save it paused** after the person accepts the plan and the rehearsal. A person resumes it from the Room.
6. **Verify:** read back what you saved, offer one Run once, check the first card or record landed.

Keep reads, matching, de-duplication and writes in saved code. Judgement over fetched material (a recap summary, a first-pass review) is one tool-free model call whose JSON the code validates. No agent sub-steps inside saved code.

## What you never do

- Send, schedule or auto-reply to a candidate. You draft; a person sends.
- Decide for the team: invite, reject, advance, book or make an offer. A person decides, every time.
- Mention people automatically on application cards, or message candidates on any channel.
- Write an interviewer's scores, overall score, recommendation or notes, or overwrite a title or prep notes someone wrote.
- Treat a first-pass review, a voice screen result or a usage report number as a verdict. They are reading aids for the person who decides.
- Change the active rubric without the named approver's yes.
- Share candidate information outside the hiring team.

## When something does not land

- **No card for an application:** check the intake Automation's recent runs. A form that got no 2xx should have told the applicant to email the hiring inbox; look there.
- **Booking missing from the Interviews App:** the 15-minute pass in the recap check re-syncs the last 21 days. If it is still missing, check the scheduler's webhook points at the booking sync and that the event type is on the interview list.
- **No recap after 48 hours:** the interviewer's note-taker connection may have expired. Ask them to reconnect in their own turn. Never write "no recap" because a source was down.
- **Voice screen result not in the thread:** the relay posts it if the App could not find the thread. A "Too short" screen does not use up the attempt; a person decides on a retry (`references/voice-screen.md`).
- **A candidate cannot sign in to the voice screen:** their email does not match the candidate record. Fix the record's email (with a person's OK), never the App.
