---
name: voice-screen-template-source
description: Source code of the Voice Screen App (a Kylon custom App) and the steps to build it into a new App with an empty database. Candidates sign in with a one-time email code, agree to recording, and talk to an AI interviewer for up to 10 minutes in English; the App writes a first-pass reading of English, clarity, responsiveness and technical basics for the team, writes a short summary with strengths and concerns, and posts the result to the candidate's thread for the hiring team. Use together with install-hiring, after its design is approved. Use when someone asks to install, rebuild or fork the voice screen.
human_description: Builds the 10-minute AI voice screen your candidates take from a link, with results posted back to each candidate's thread.
---

# Voice Screen template source

The App source is in `source/` next to this file. Build it only after the install-hiring design is approved, and after the Interviews App exists (the voice screen looks candidates up through the Interviews App's API).

## What it needs

| Variable | What it is |
| --- | --- |
| `INTERVIEWS_APP_ID` | The Interviews App in the same workspace; sign-in only works for emails it knows |
| `KYLON_ROOM_ID` | The hiring Room's id; result cards are posted to candidate threads in this Room. Required: the App refuses to post without it |
| `KYLON_API_BASE`, `KYLON_API_TOKEN`, `KYLON_WORKSPACE_ID`, `PROXY_API_BASE` | Supplied by the Kylon App runtime. Check they are present before the first test; set nothing by hand unless deploy-app says so |
| `INTERVIEWER_NAME`, `NEXT_PUBLIC_INTERVIEWER_NAME` | Optional; the AI interviewer's first name (default `Jamie`). Use the same name in the assistant's first message and system prompt |
| `COMPANY_NAME`, `NEXT_PUBLIC_COMPANY_NAME` | Shown to candidates and used in the scoring prompt |
| `HIRING_EMAIL`, `NEXT_PUBLIC_HIRING_EMAIL` | Optional; where candidates can write with questions |
| `VAPI_PUBLIC_KEY`, `VAPI_API_KEY`, `VAPI_ASSISTANT_ID` | The AI interviewer; set it up from `references/interviewer-assistant.md` |
| `RESEND_API_KEY`, `VOICE_MAIL_FROM`, `VOICE_MAIL_REPLY_TO` | Sends the sign-in code email from a domain you own |
| `VOICE_SCORING_MODEL` | Optional; the model that writes the first-pass reading of the recording (default `gemini-2.5-pro`, called through the workspace model proxy) |
| `VOICE_TEST_EMAILS`, `VOICE_TEST_THREAD_ROOT` | Optional; emails that may try the screen as a test profile, and the thread where test results go |

Keys go in as App secrets, never in the source or in chat.

## Build

1. Read `source/TEMPLATE_GUIDE.md` and your build-app and deploy-app skills before changing anything.
2. Create a new custom App named "Voice Screen" in the hiring Room with its first draft, then provision its App database.
3. Copy everything inside `source/` into the draft checkout, keeping the checkout's own `.git`, and rename `gitignore.txt` to `.gitignore`. Run `pnpm install --frozen-lockfile`, then `validate:push` with this App's own id and URL. Commit and push, wait for the preview, and fix build errors without changing the data model.
4. The database starts empty: the migrations only create tables.
5. Set the variables above. Create the Vapi assistant and point its server URL at `<app url>/api/vapi/events`.
6. Try it with a test email from `VOICE_TEST_EMAILS` before any candidate does: sign in, finish a short call, check the result lands in the test thread with scores and a summary.
7. Publish after the person confirms. The App must be public so candidates can open it; sign-in is by email code, and only emails in the Interviews App can sign in.
8. Return to install-hiring.

## Rules that come with it

- The candidate agrees to recording and AI assessment before the call starts.
- The screen never decides. Its role-match reading (`strong`, `possible`, `weak`, shown as Strong match, Possible match, Weak match) is a reading aid for the hiring team, kept apart from interviewer scores.
- One screen per candidate; the team can reset a screen when a call failed for technical reasons.
