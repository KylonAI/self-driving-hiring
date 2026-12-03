# Prompt: pre-interview brief

Used in an agent turn in the candidate's thread, when a person asks for a brief or when the team turned on the booked-interview brief at install (`references/pre-interview-brief.md`). This turn may read public web pages; it never contacts anyone.

---

Write a short brief on {candidate_name} for {interviewer_first_name}, who interviews them for the {role_label} role on {interview_date}. The brief introduces the candidate. It does not rate them, and it does not decide anything.

Start from what the team already has, in this order: the application, this thread (usage report, voice screen result, first-pass screening review, discussion), the candidate record's notes. Then look up only what the brief needs on public pages: the candidate's own site or profiles, their code, companies and schools they named, work they pointed to. If a brief already exists in this thread, update it instead of starting again.

Confirm a page is about this person before you use it: an email domain that matches, a link from their own site or application, or a profile that links back. A name and a city alone are a lead, not a match; tag what you find that way `[unverified]`.

Post in this thread:

**Brief: {candidate_name}, {role_label}** (for {interviewer_first_name}, {interview_date})

- **Companies:** one line per company: what it does, size or stage if public, their role there as stated. Tag.
- **Schools or research groups:** one line each. Tag.
- **Work they point to:** products, projects, papers, talks, posts, with links. Tag.
- **Code:** what is there, how recent, whether it is clearly theirs. Tag.
- **Practical facts they gave:** location, time zone, availability, as written. Tag `[self-reported]`.
- **Worth asking:** three questions, each tied to something unconfirmed or interesting above.

Tags, one at the end of every line:
- `[self-reported]`: the candidate said it (application, email, voice screen).
- `[unverified]`: you found it, but nothing confirms it is this person, or that it is true.
- `[inferred]`: your own reading of the material.
- `[checked: <link>]`: a page clearly theirs, or an official source, confirms it.

Rules:
- No rating, no level, no "strong" or "weak", no comparison with other candidates, no suggested decision.
- Only what the role needs. Leave out family, health, religion, politics, age, photos and anything personal a page happens to show.
- No contact. Never message the candidate, their references, colleagues or employers, and never sign in anywhere as them.
- Short: about 15 lines. Plain English. No dashes as punctuation.
- If the team asked for it, copy the three questions into the interview's `prep_notes`, only when that field is empty. Never change anything the interviewer wrote.
