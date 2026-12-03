# Coding agent usage report

The usage report is a separate, public, open-source repo: https://github.com/KylonAI/coding-agent-usage-report

It is one of the two screening steps; the other is the voice screen, and the candidate can do them in any order. The screening email every new applicant gets links to it; the candidate does the rest on their own computer.

## What the candidate does

1. Clones the repo, or installs it as a skill for their own coding agent (for example by cloning it into `~/.claude/skills/coding-agent-usage-report` or `~/.codex/skills/coding-agent-usage-report`).
2. Runs it locally: `python3 scripts/scan_usage.py --out-dir ./report`. It needs Python 3.9 or newer and only the standard library. Agents it does not detect can be added by name with `--other-agents "Agent A,Agent B"`; those are marked self-reported in the report.
3. Opens `report/coding-agent-report.html` and reads it. A `.json` copy sits next to it.
4. Replies to the screening email with the HTML attached. The script also prints ready-made compose links for Gmail and Outlook; the candidate still attaches the file and presses Send themselves.

## Privacy

- The script makes no network requests and nothing is uploaded automatically. The report reaches you only when the candidate sends it.
- The report counts usage (which agents, how often, how much, over what period). It does not include prompts, code, file paths, repo names, usernames or email addresses.
- The candidate can read every line before sending. If they have concerns about sending it, they can say so in their reply, and a person on the team answers.

## What the hiring practice does with it

The inbox Automation (`skills/hiring-practice/code/automations/inbox-applications.md`) notices replies with a `coding-agent-report*.html` attachment, posts them in the candidate's thread and adds a line to the candidate record's notes. The first-pass screening review treats the numbers as a checked count of usage, not as proof of skill (`skills/hiring-practice/references/screening-review.md`).

## Before you link it: fork and change two things

The script ships with the original team's details. In your own fork:

- **`DEFAULT_RECIPIENT`** in `scripts/scan_usage.py`: set it to your hiring address (for example `hiring@example.com`). Or tell candidates to run it with `--recipient hiring@example.com`.
- **The greeting** in the generated email text ("Hi ... team", near the end of the HTML template in `scripts/scan_usage.py`): change it to your team's name.

Then link your fork in the screening email.
