# Decisions and drafts

A person decides; you draft. This page covers the screening email every new applicant gets, what happens after a click on the application card, and the three candidate emails the practice drafts.

## The order

1. **Intake.** The application card posts, the candidate record is created (`references/intake.md`), and a turn drafts the **screening email** for a person to send.
2. **Screening.** The candidate runs the usage report and takes the voice screen, in either order. Both land in their thread, and the first-pass screening review follows (`references/screening-review.md`).
3. **A person looks** at the results in the thread, then clicks **Invite to interview** or **Not a fit** on the card. The first click locks it.

## The screening email (every new applicant)

Every new applicant, from any intake path, gets one screening email drafted right after intake. Nobody clicks anything for it. The intake Automation schedules a one-shot turn in the candidate's thread, under the sender:

- **Applied by email** (hiring inbox or a teammate's inbox): the draft is a **reply in the applicant's own email thread**, from that inbox, under its owner (`code/automations/inbox-applications.md`).
- **Applied through the careers form or another path:** a new email from the **screening sender's** mailbox, the person (or shared hiring inbox they own) the team named at install (`__SCREENING_SENDER__`), under their access (`code/automations/careers-intake.md`).

In that turn:

1. Check the candidate record: it exists, its email is exactly the one the applicant used, and `hiring_thread_url` points here. Fix a missing record now (`references/intake.md`); ask a person before changing an email.
2. Check you can draft from the sender's mailbox. If you cannot, say so in one line and stop; the sender connects it in their own turn. Never fall back to another person's mailbox.
3. Draft **email 1** (below) as a Draft Card, to the applicant only. Check the usage report link and the voice screen link load.
4. Mention the sender in one line: the draft is ready for them to read and send. Append `<date>: screening email drafted for <sender>.` to the candidate's `notes`. The `stage` stays `new`.

Skip the draft for: TEST applicants, repeat applicants who already have a thread, candidates who already have a booking or a decision, and roles the team chose not to screen (say so in one line in the thread instead; the card stays open for a person to decide). Do not reach back into old mail: only applications that arrive after the Automation is turned on.

## Invite to interview or Not a fit

The card carries both buttons from the start, but the click normally comes after the screening results are in the thread and a person has looked at them. The click starts your turn in that candidate's thread, under the clicker.

**Not a fit**

1. Send nothing. No email unless a person asks for one in the thread.
2. Post one line: `Not a fit, decided by <name> on <date>.`
3. Set the candidate's `stage` to `not_fit` (`PATCH /api/candidates/{id}`), and append the same line to `notes`.
4. If the screening email is still an unsent draft, tell its sender in the same line so they can discard it.

**Invite to interview**

1. Check the record as above.
2. Check you can draft from the clicker's mailbox (their company address, or a send-as alias). If you cannot, say so in one line and stop: the clicker connects their mailbox in their own turn, or another person clicks. Never fall back to another person's mailbox.
3. Draft the **interview invite** (email 2) as a Draft Card from the clicker's mailbox, to the candidate only. Booking link only.
4. Mention the clicker in one line: the draft is ready for them to read and send.
5. After they send it, set `stage` to `invited`.

If a person clicks before the screening results are in, do what they clicked; it is their call. If both buttons somehow get clicked (two people at once), the first click stands. Tell both people in one line and do nothing else until a person settles it.

## The three emails

Write them in the team's candidate language (English by default), short, signed with the sender's first name, as HTML paragraphs with links as hyperlinks. Check each link loads before the draft goes out. Fill names from the record; never guess a name the application spells unclearly.

### 1. Screening email (every new applicant)

One email carries both steps. The candidate can do them in either order.

> Subject: Next steps for the <role> role at <company>
>
> Hi Maya,
>
> Thanks for applying for the <role> role. Two short steps before we schedule a conversation:
>
> 1. Run our coding agent usage report on your own computer: <usage report repo link>. It runs offline and only counts usage; nothing leaves your machine until you send it. Look it over, then reply to this email with `coding-agent-report.html` attached.
> 2. Take a 10-minute voice screen in English: <voice screen link>. Sign in with this email address. You will get a code by email.
>
> Once both are in, we will get back to you about next steps.
>
> Sam

Rules: the sign-in note matters (the Voice Screen App signs in by the email on the candidate record). No promise of an interview. No deadline unless the team set one.

### 2. Interview invite (first round)

Only after a person clicks **Invite to interview** (or says so in the thread). It carries the booking link and nothing else: no product sign-up, no credits, no build task.

> Subject: Interview with <company>
>
> Hi Maya,
>
> Thanks for the report and the voice screen. We would like to talk. Please pick a 30-minute slot here: <booking link>.
>
> Sam

Which booking link: the team's shared interview link (round robin), unless the person sending has their own link the team agreed to use for their invites (their own calendar, their own time zone). Those per-person exceptions are written in the Room's guideline at install; read them before drafting.

### 3. Next step after an interview

Written only when a person asks, from their mailbox, after they decided what the next step is (a second round, a trial task, product access). Follow their words; this is where sign-up links, credits or a task go, if they are part of it.

### Asking for a missing report

If the voice screen is in but the report is not (or the other way round) for more than a few days, ask the thread owner whether to send a reminder. If they say yes, draft a two-line reminder in reply to the screening email, from the same mailbox. Same language rule.

## Never

- Send, schedule or queue anything.
- Add cc or Bcc on your own.
- Put internal notes, rubric language, review numbers or other candidates in a candidate email.
- Draft from a turn outside the candidate's thread (the Draft Card would land in the wrong place).
