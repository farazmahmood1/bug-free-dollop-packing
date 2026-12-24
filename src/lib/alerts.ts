import "server-only";
import { after } from "next/server";
import { type Form, forms, type FormKind } from "@/content/forms";
import { query } from "./db";
import { methodNames } from "@/content/payments";
import { sendCustomerEmails } from "./customer-emails";
import { alertsOn, alertsTo, type Email, emailOn, sendEmail } from "./email";
import type { Order } from "./orders";
import { describe, number, rupees } from "./pricing";

/**
 * Emails the shop owner about paid orders and form messages, through Twilio SendGrid.
 * The database remembers what has been sent. If an email fails, it goes out with the next alert,
 * or the next time someone opens the admin page.
 */
const MESSAGES_PER_HOUR = 20; // so a flood of spam cannot use up the day's emails

const orderEmail = (o: Order): Email => ({
  to: alertsTo(),
  subject: `${o.test ? "[Test] " : ""}${o.status === "paid" ? "New order" : "Check a transfer for"} ${o.id}, ${rupees(o.status === "paid" ? o.total : o.due)}`,
  rows: [[
    ["Order", o.id],
    ["Total", rupees(o.total)],
    o.status === "paid"
      ? ["Paid", `${rupees(o.received)} by ${methodNames[o.method]}${o.test ? " (test, no money was taken)" : ""}`]
      : ["Look for", `${rupees(o.due)} in your ${methodNames[o.method]} account\nTransaction ID ${o.reference}\nThen open the order and say whether it arrived.`],
    ...(o.total > o.due ? [["Rest", `${rupees(o.total - o.due)} in cash`] as [string, string]] : []),
    ...(o.rush ? [["Rush", "The customer needs this sooner. Confirm the date and extra cost."] as [string, string]] : []),
    ...o.items.map((i): [string, string] => [`${number(i.quantity)} pieces`, `${i.name}\n${describe(i)}`]),
    ["Customer", `${o.name}\n${o.phone}\n${o.email}`],
    ["City", o.city],
    ["Artwork", o.items.some((i) => i.design) ? "Made in the box editor. Open the order in admin to see it." : o.file_id ? "Attached. Download it from the admin page." : "Not attached. Ask the customer for it."],
    ...(o.notes ? [["Notes", o.notes] as [string, string]] : []),
  ]],
  link: ["Open the order", `/admin/orders/${o.id}`],
  replyTo: o.email,
});

type Row = { id: string; form: FormKind; entry: Record<string, string>; file_id: string | null };
const formNames: Record<FormKind, string> = { contact: "message", waitlist: "waitlist sign-up", b2b: "B2B application" };

function messagesEmail(list: Row[]): Email {
  const [first] = list;
  const one = list.length === 1;
  return {
    to: alertsTo(),
    subject: one ? `New ${formNames[first.form]} from ${first.entry.firstName} ${first.entry.lastName}` : `${list.length} new messages`,
    rows: list.map((m) => [
      ["From", `${m.entry.firstName} ${m.entry.lastName}\n${m.entry.email}${m.entry.phone ? `\n${m.entry.phone}` : ""}`],
      ...(forms[m.form] as Form).fields
        .filter((f) => !["firstName", "lastName", "email", "phone"].includes(f.name) && m.entry[f.name])
        .map((f): [string, string] => [f.label, m.entry[f.name]]),
      ...(m.file_id ? [["File", "Attached. Download it from the admin page."] as [string, string]] : []),
    ]),
    link: ["Open messages", "/admin/messages"],
    replyTo: one ? first.entry.email : undefined,
  };
}

// Taking a row and marking it happen in one step, so two visitors at once cannot send the same alert.
// A row taken by a server that then stopped becomes free again after five minutes.
const free = "alerted_at IS NULL AND (alert_taken IS NULL OR alert_taken < now() - interval '5 minutes') AND at > now() - interval '3 days'";

async function finish(table: "orders" | "messages", ids: string[], problem: string | null) {
  await query(`UPDATE ${table} SET alert_taken = NULL, alerted_at = CASE WHEN $2 THEN now() END WHERE id::text = ANY($1::text[])`, [ids, !problem]);
  if (problem) console.error("Could not send an email alert.", problem);
}

export async function sendAlerts() {
  if (!alertsOn()) return;
  const orders = await query<Order>(
    `UPDATE orders SET alert_taken = now() WHERE id IN (SELECT id FROM orders WHERE status IN ('paid', 'checking payment') AND ${free} ORDER BY at LIMIT 5 FOR UPDATE SKIP LOCKED) RETURNING *`,
  );
  for (const o of orders) await finish("orders", [o.id], await sendEmail(orderEmail(o)));

  const messages = await query<Row>(
    `UPDATE messages SET alert_taken = now() WHERE id IN (SELECT id FROM messages WHERE NOT done AND ${free} ORDER BY id LIMIT 10 FOR UPDATE SKIP LOCKED)
     AND (SELECT count(DISTINCT alerted_at) FROM messages WHERE alerted_at > now() - interval '1 hour') < $1 RETURNING id, form, entry, file_id`,
    [MESSAGES_PER_HOUR],
  );
  if (messages.length) {
    messages.sort((a, b) => Number(a.id) - Number(b.id));
    await finish("messages", messages.map((m) => m.id), await sendEmail(messagesEmail(messages)));
  }
}

/** Sends anything that is waiting, once the visitor has their page. An email problem never affects them. */
export const queueEmails = () =>
  after(async () => {
    for (const job of [sendCustomerEmails, sendAlerts]) await job().catch((error) => console.error("Could not send emails", error));
  });

/** Emails that should have gone out but have not. */
export async function waitingEmails() {
  const [row] = await query<{ alerts: number; customers: number }>(
    `SELECT ((SELECT count(*) FROM orders WHERE status IN ('paid', 'checking payment') AND alerted_at IS NULL AND at > now() - interval '3 days')
            + (SELECT count(*) FROM messages WHERE NOT done AND alerted_at IS NULL AND at > now() - interval '3 days'))::int AS alerts,
            (SELECT count(*) FROM customer_emails WHERE sent_at IS NULL AND NOT skipped AND at > now() - interval '3 days')::int AS customers`,
  );
  return (alertsOn() ? row.alerts : 0) + (emailOn() ? row.customers : 0);
}

export const sendTestAlert = () =>
  sendEmail({ to: alertsTo(), subject: "Test email from your website", rows: [[["Email", "It is working. You will get one for each paid order, each transfer to check and each form message."]]], link: ["Open the admin page", "/admin"] });
