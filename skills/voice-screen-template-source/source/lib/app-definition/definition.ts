import type { AppDefinition, ManifestField } from "@/lib/app-definition/types";

const score = (key: string, label: string, description: string): ManifestField => ({
  key,
  label,
  type: "number",
  sortable: true,
  readOnly: true,
  width: 110,
  description,
});

export const appDefinition: AppDefinition = {
  dataViewer: { mode: "required" },
  app: {
    id: "replace_with_real_kylon_app_id",
    name: "Voice Screen",
    description:
      "10-minute English voice screens for candidates: email-code sign-in, a call with an AI interviewer, and a first-pass reading of English, clarity, responsiveness and technical basics for the team. A person decides.",
    version: "1.0.0",
    baseUrl: "https://replace-with-real-kylon-app-url.invalid",
  },
  entities: [
    {
      id: "screens",
      label: "Voice screen",
      pluralLabel: "Voice screens",
      description:
        "One row per candidate voice screen. Set Status to Reset to let a candidate take the screen again; every other field is written by the App.",
      titleField: "candidate_name",
      table: "screens",
      createdAtColumn: "created_at",
      updatedAtColumn: "updated_at",
      fields: [
        { key: "candidate_name", label: "Candidate", type: "text", sortable: true, readOnly: true, width: 200 },
        { key: "email", label: "Email", type: "email", sortable: true, readOnly: true, width: 220 },
        { key: "role", label: "Role", type: "text", sortable: true, readOnly: true, width: 200 },
        {
          key: "status",
          label: "Status",
          type: "select",
          sortable: true,
          width: 120,
          description: "Started, In call and Scoring are set by the App. Choose Reset to allow another attempt.",
          config: {
            options: [
              { id: "started", label: "Started", color: "gray" },
              { id: "in_call", label: "In call", color: "blue" },
              { id: "scoring", label: "Scoring", color: "purple" },
              { id: "done", label: "Done", color: "green" },
              { id: "failed", label: "Too short", color: "orange" },
              { id: "reset", label: "Reset", color: "gray" },
            ],
          },
        },
        {
          key: "recommendation",
          label: "Role match",
          description: "How well the screen matches the role. A reading aid for the team; a person decides.",
          type: "select",
          sortable: true,
          readOnly: true,
          width: 130,
          config: {
            options: [
              { id: "strong", label: "Strong match", color: "green" },
              { id: "possible", label: "Possible match", color: "amber" },
              { id: "weak", label: "Weak match", color: "red" },
            ],
          },
        },
        score("score_overall", "Overall", "Overall reading of the screen, 1-5. A reading aid, not a decision."),
        score("score_english", "English", "Spoken English: grammar, vocabulary, fluency. 1-5."),
        score("score_clarity", "Clarity", "How easily a distributed team understands them on a call; accent itself never counts. 1-5."),
        score("score_responsiveness", "Responsiveness", "Answers what was asked, handles follow-ups and the scenario. 1-5."),
        score("score_technical", "Technical", "Technical basics for the role, especially hands-on use of coding agents. 1-5."),
        { key: "summary", label: "Summary", type: "text", readOnly: true, width: 360 },
        { key: "strengths", label: "Strengths", type: "json", readOnly: true, width: 240 },
        { key: "concerns", label: "Concerns", type: "json", readOnly: true, width: 240 },
        { key: "integrity_notes", label: "Integrity notes", type: "text", readOnly: true, width: 240 },
        { key: "duration_seconds", label: "Length (s)", type: "number", sortable: true, readOnly: true, width: 110 },
        {
          key: "started_at",
          label: "Started",
          type: "date",
          sortable: true,
          readOnly: true,
          width: 170,
          config: { include_time: true, date_format: "MMM D, YYYY" },
        },
        { key: "transcript", label: "Transcript", type: "text", readOnly: true, width: 360 },
        { key: "recording_url", label: "Recording (Vapi)", type: "url", readOnly: true, width: 200 },
        { key: "recording_file_id", label: "Recording file", type: "text", readOnly: true, width: 140 },
        { key: "ended_reason", label: "Ended because", type: "text", readOnly: true, width: 180 },
        { key: "candidate_id", label: "Candidate id", type: "text", readOnly: true, width: 160, description: "The candidate record in the Interviews App." },
        { key: "hiring_message_id", label: "Result message", type: "text", readOnly: true, width: 160, description: "The result card posted to the candidate's thread. Empty until it is posted." },
        { key: "is_test", label: "Test", type: "checkbox", readOnly: true, width: 80 },
        { key: "error", label: "Error", type: "text", readOnly: true, width: 200 },
      ],
      relationships: [],
    },
  ],
};
