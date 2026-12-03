import "server-only";

import { CODE_TTL_MINUTES, companyName, env, hiringEmail } from "@/lib/screen/config";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function sendCodeEmail(to: string, code: string, name: string): Promise<void> {
  const key = env("RESEND_API_KEY");
  if (!key) throw new Error("Email sending is not configured.");
  const company = companyName();
  const from = env("VOICE_MAIL_FROM");
  if (!from) throw new Error("VOICE_MAIL_FROM is not configured.");
  const greeting = name ? `Hi ${name},` : "Hi,";
  const text = [
    greeting,
    "",
    `Your ${company} voice screen sign-in code is ${code}.`,
    `It expires in ${CODE_TTL_MINUTES} minutes. If you did not request it, you can ignore this email.`,
    "",
    `${company} Hiring`,
  ].join("\n");
  const html = `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#090e00;font-size:15px;line-height:1.5">
<p>${esc(greeting)}</p>
<p>Your ${esc(company)} voice screen sign-in code is</p>
<p style="font-size:28px;font-weight:600;letter-spacing:6px;margin:8px 0 16px">${code}</p>
<p style="color:#4f4f4f">It expires in ${CODE_TTL_MINUTES} minutes. If you did not request it, you can ignore this email.</p>
<p>${esc(company)} Hiring</p></div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `${code} is your ${company} voice screen code`,
      text,
      html,
      reply_to: env("VOICE_MAIL_REPLY_TO") ?? hiringEmail(),
    }),
  });
  if (!res.ok) {
    console.warn(JSON.stringify({ at: "sendCodeEmail", status: res.status, body: (await res.text()).slice(0, 300) }));
    throw new Error(`Email provider returned ${res.status}`);
  }
}
