import "server-only";
import { siteUrl } from "./site-url";

/** Sends email through Twilio SendGrid. Needs SENDGRID_API_KEY and EMAIL_FROM, a sender you verified there. */
const setting = (name: string) => process.env[name]?.trim() ?? "";

/** Reads "The Package House <orders@example.com>" or just the address. */
function sender() {
  const [, name, email] = setting("EMAIL_FROM").match(/^(?:(.*?)\s*<)?([^\s<>]+@[^\s<>]+)>?$/) ?? [];
  return email ? { email, name: name || "The Package House" } : null;
}

export const emailOn = () => Boolean(setting("SENDGRID_API_KEY") && sender());
export const alertsTo = () => setting("ALERT_EMAIL").split(",").map((e) => e.trim()).filter(Boolean);
export const alertsOn = () => emailOn() && alertsTo().length > 0;

export type Email = {
  to: string[];
  subject: string;
  /** Paragraphs above the details. */
  intro?: string[];
  /** Groups of label and value. */
  rows: [string, string][][];
  /** Button text, and a path on this site or a full address. */
  link: [string, string];
  outro?: string[];
  replyTo?: string;
};

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Returns a problem in plain words, or null when SendGrid accepted the email. */
export async function sendEmail({ to, subject, intro = [], rows, link, outro = [], replyTo }: Email): Promise<string | null> {
  const from = sender();
  if (!from || !setting("SENDGRID_API_KEY")) return "Email is not set up.";
  const url = link[1].startsWith("/") ? siteUrl() + link[1] : link[1];
  const details = rows.map((group) => group.map(([k, v]) => `${k}: ${v}`).join("\n")).join("\n\n----\n\n");
  const text = [...intro, details, `${link[0]}: ${url}`, ...outro].filter(Boolean).join("\n\n");
  const cell = "padding:8px 16px 8px 0;border-bottom:1px solid #ddd;vertical-align:top;";
  const paragraph = (p: string) => `<p style="margin:0 0 16px">${escape(p).replace(/\n/g, "<br>")}</p>`;
  const table = (group: [string, string][]) =>
    `<table style="border-collapse:collapse;width:100%;margin-bottom:24px">${group.map(([k, v]) => `<tr><td style="${cell}color:#666;width:150px">${escape(k)}</td><td style="${cell}">${escape(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1c1b19;max-width:600px">${intro.map(paragraph).join("")}${rows.map(table).join("")}<p style="margin:0 0 24px"><a href="${escape(url)}" style="display:inline-block;background:#1c1b19;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">${escape(link[0])}</a></p>${outro.map(paragraph).join("")}</div>`;
  const body = JSON.stringify({
    personalizations: [{ to: to.map((email) => ({ email })) }],
    from,
    ...(replyTo && { reply_to: { email: replyTo } }),
    subject: subject.replace(/\s+/g, " ").slice(0, 150),
    content: [{ type: "text/plain", value: text }, { type: "text/html", value: html }],
    // The privacy policy says we do not track people, so SendGrid must not add tracking links or images.
    tracking_settings: { click_tracking: { enable: false, enable_text: false }, open_tracking: { enable: false }, subscription_tracking: { enable: false } },
  });

  let problem = "";
  for (const wait of [0, 1000, 3000]) {
    if (wait) await new Promise((r) => setTimeout(r, wait));
    try {
      const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: { Authorization: `Bearer ${setting("SENDGRID_API_KEY")}`, "Content-Type": "application/json" },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      if (response.ok) return null;
      const answer = (await response.json().catch(() => null)) as { errors?: { message?: unknown }[] } | null;
      problem = `SendGrid answered ${response.status}. ${answer?.errors?.map((e) => e.message).join(" ") ?? ""}`.trim().slice(0, 300);
      if (response.status < 500 && response.status !== 429) break; // trying again would not help
    } catch {
      problem = "SendGrid could not be reached.";
    }
  }
  return problem;
}
