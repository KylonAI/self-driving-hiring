# Building the Voice Screen App

Follow `voice-screen-template-source/SKILL.md` and its `source/TEMPLATE_GUIDE.md`, after the Interviews App is published. This page covers the outside services, the variables and the changes to **your copy** of the source. Never edit the files under `skills/voice-screen-template-source/source/` themselves.

## What the candidate gets

A public link. They sign in with the email they applied with (a 6-digit code by email, valid 10 minutes, 5 tries, at most 5 codes an hour), agree to recording, transcription and AI assessment, and talk to an AI interviewer for at most 10 minutes in English. The App writes a first-pass reading of English, clarity, responsiveness and technical basics for the team, writes a summary with strengths and concerns, and posts the result to the candidate's thread for the team. Its role-match reading (Strong match, Possible match, Weak match) is a reading aid for the team; a person decides.

Only emails on a candidate record in the Interviews App can sign in. A call with fewer than 2 candidate turns and under 90 seconds is saved as "Too short" and the candidate can try again.

## 1. Create and copy

1. Create a custom App named "Voice Screen" in the hiring Room with its first draft; provision its App database.
2. Copy everything inside `source/` into the draft checkout, keep the checkout's own `.git`, rename `gitignore.txt` to `.gitignore`, `pnpm install --frozen-lockfile`.
3. `KYLON_APP_ID=<voice screen app id> KYLON_APP_BASE_URL=<app url> pnpm validate:push`, commit, push, wait for the preview.

## 2. Changes in your copy

| Where | What is there | Change it to |
|---|---|---|
| `lib/screen/config.ts`, `ROLE_LABELS` | The original team's role ids and English labels | The same role ids as the Interviews App, with the English label the interviewer says aloud |
| `lib/screen/candidates.ts`, the test profile | Uses one of the original role ids for test sign-ins | One of your role ids |
| `lib/screen/scoring.ts` | Scoring dimensions that match the interviewer's questions | Change only if you changed what the interviewer asks |
| The interviewer's name (`Jamie` by default) | Read from `INTERVIEWER_NAME` (server: scoring prompt, transcripts) and `NEXT_PUBLIC_INTERVIEWER_NAME` (the candidate's screen) | Set both App secrets to the name in your Vapi assistant's first message and system prompt; no code change needed |
| `KYLON_ROOM_ID` | Not set in the template | The hiring Room's id, as an App secret. Without it the App cannot post results |

## 3. The AI interviewer (Vapi)

Create an assistant in the team's Vapi account from `voice-screen-template-source/references/interviewer-assistant.md`:

- Replace `<Company>` and the company sentence; keep the flow, the 10-minute limit and the rules, so screens stay comparable.
- It receives `{{candidateName}}` and `{{role}}`; the App passes them and a `screenId` in the call metadata.
- Max duration 600 seconds, English transcriber, recording on, Vapi's own summary and evaluation off.
- Server messages: `end-of-call-report` only, to `<app url>/api/vapi/events`.
- Adjust the role questions to the team's roles.

Note the assistant id, the public key and a private API key.

## 4. Sign-in email (Resend)

The App sends the sign-in code through Resend. The team needs a Resend account and a **verified sending domain** they own. `VOICE_MAIL_FROM` is an address on that domain (for example `Hiring <hiring@example.com>`); `VOICE_MAIL_REPLY_TO` is where candidate replies should go. The code email is the only email the App sends, and only when a candidate asks for a code.

## 5. Scoring

Scoring calls Gemini through the workspace model proxy (`PROXY_API_BASE` with the App's `KYLON_API_TOKEN`). No separate Gemini key is needed. `VOICE_SCORING_MODEL` is optional (default `gemini-2.5-pro`).

## 6. Variables

Set as App secrets, never in source or chat.

| Variable | Required | What it is |
|---|---|---|
| `INTERVIEWS_APP_ID` | yes | The Interviews App; sign-in looks candidates up there |
| `COMPANY_NAME`, `NEXT_PUBLIC_COMPANY_NAME` | yes | Shown to candidates and used in scoring |
| `HIRING_EMAIL`, `NEXT_PUBLIC_HIRING_EMAIL` | no | Where candidates can write with questions |
| `KYLON_API_BASE` | platform | Workspace API base |
| `KYLON_API_TOKEN` | platform | The App's credential (Interviews lookup, posting results, model proxy) |
| `KYLON_WORKSPACE_ID` | platform | This workspace |
| `KYLON_ROOM_ID` | yes | The hiring Room (result posts, recording files) |
| `KYLON_APP_ID`, `KYLON_APP_BASE_URL` | platform | This App and its public URL |
| `VAPI_PUBLIC_KEY`, `VAPI_ASSISTANT_ID` | yes | Start the browser call |
| `VAPI_API_KEY` | yes | Fetches the call and recording after it ends |
| `RESEND_API_KEY`, `VOICE_MAIL_FROM`, `VOICE_MAIL_REPLY_TO` | yes | The sign-in code email |
| `PROXY_API_BASE` | platform | Model proxy for scoring |
| `VOICE_SCORING_MODEL` | no | Scoring model |
| `VOICE_TEST_EMAILS` | recommended | Comma-separated addresses that may try the screen as a test profile |
| `VOICE_TEST_THREAD_ROOT` | recommended | The thread where test results go |
| `DATABASE_URL` | platform | The App database |
| `NEXT_PUBLIC_KYLON_*`, `KYLON_CHANNEL_ID` | platform | Set by the platform |

## 7. Test

Before any candidate: sign in with an address from `VOICE_TEST_EMAILS`, take one short call (under 90 seconds) and one full call. Check: the code email arrives from your domain; "Too short" appears for the short one and allows a retry; the full one shows ratings, a summary, strengths and concerns, a recording, and lands in the test thread. Check the Voice Screen relay Automation's rehearsal against these screens (`hiring-practice/code/automations/voice-screen-relay.md`).

## 8. Publish

After the person confirms, publish the App **public**: candidates open it from a link without a workspace account. Sign-in by email code and the Interviews App lookup keep it closed to anyone who did not apply. Put the public link in the screening email template and in `hiring-brief.md`. Note the App id for `__VOICE_SCREEN_APP_ID__`.
