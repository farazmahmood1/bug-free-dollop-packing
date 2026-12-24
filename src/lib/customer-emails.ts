import "server-only";
import { methodNames } from "@/content/payments";
import { priceBook } from "@/content/prices";
import { contact } from "@/content/site";
import { query } from "./db";
import { alertsTo, type Email, emailOn, sendEmail } from "./email";
import type { CustomerEmail, Order } from "./orders";
import { invoiceLink, payLink } from "./order-links";
import { describe, number, rupees } from "./pricing";
import { siteUrl } from "./site-url";

/** What each email to a customer says. "details" is for a new date or courier without a new step. */
const words: Record<CustomerEmail, { subject: string; name: string; intro: string[] }> = {
  confirmation: {
    subject: "We have your order",
    name: "Order confirmation",
    intro: ["Thank you for your order. We have your payment.", "Next, we check your size and artwork. Then we send you a proof, and we print only after you approve it."],
  },
  proof: {
    subject: "Your proof is ready to check",
    name: "Proof ready",
    intro: ["Your proof is ready, and we are sending it to you separately.", "Check the size, spelling, phone numbers, position and colours, then tell us if it is right. We print only after you approve it."],
  },
  printing: { subject: "Your order is being printed", name: "Printing", intro: ["You approved the proof, and we are now making your order."] },
  sent: { subject: "Your order is on its way", name: "On its way", intro: ["Your order has left us and is with the courier.", "Please check the parcel when it arrives. Boxes come flat."] },
  delivered: { subject: "Your order was delivered", name: "Delivered", intro: ["Your order has been delivered. Thank you for choosing us.", "If anything is faulty or damaged, tell us within 5 days. Reply with photos and the number of pieces affected."] },
  cancelled: { subject: "Your order was cancelled", name: "Cancelled", intro: ["Your order was cancelled.", "Any refund goes back the way you paid. If you did not expect this, reply to this email."] },
  pay: { subject: "Finish paying for your order", name: "How to pay", intro: ["Thank you for your order. We start as soon as your payment reaches us.", "Open the page below to see where to send it, then type in the transaction ID. If you have already done this, there is nothing more to do."] },
  missing: { subject: "We could not find your payment", name: "Payment not found", intro: ["We looked for your transfer but could not find it, so we have not started your order.", "Check the transaction ID in your app and send it to us again on the page below. If money has left your account, reply to this email with a screenshot."] },
  details: { subject: "New delivery details for your order", name: "New delivery details", intro: ["The delivery details for your order have changed. Here is the latest."] },
};
export const emailName = (kind: CustomerEmail) => words[kind].name;

const pickup = priceBook.delivery.find((d) => d.id === "pickup")?.name;

const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function build(kind: CustomerEmail, o: Order): Email {
  const collect = o.area === pickup;
  const { subject, intro } =
    collect && kind === "sent" ? { subject: "Your order is ready to collect", intro: ["Your order is ready.", "Reply to this email or message us to agree a time to collect it."] }
    : collect && kind === "delivered" ? { subject: "Thank you for collecting your order", intro: ["You have your order. Thank you for choosing us.", "If anything is faulty, tell us within 5 days. Reply with photos and the number of pieces affected."] }
    : words[kind];
  const first = kind === "confirmation", unpaid = kind === "pay" || kind === "missing";
  const rest = o.total - o.received;
  const rows: [string, string][] = [["Order number", o.id]];
  for (const i of o.items) rows.push([`${number(i.quantity)} pieces`, `${i.name}\n${describe(i)}${first ? `\n${rupees(i.total)}, including setup` : ""}`]);
  if (unpaid) rows.push(["Order total", rupees(o.total)], ["To pay now", `${rupees(o.due)} by ${methodNames[o.method]}`]);
  if (first) rows.push(...(o.discount ? [["Business discount", `-${rupees(o.discount)}`] as [string, string]] : []), ["Delivery", rupees(o.delivery)], ["Total", rupees(o.total)], ["Paid", rupees(o.received)]);
  if (rest > 0 && (first || kind === "sent")) rows.push([collect ? "To pay when you collect" : "To pay on delivery", `${rupees(rest)} in cash`]);
  if (first && o.rush) rows.push(["Rush", "You asked for a rush order. We will confirm the date and any extra cost before we print."]);
  if (first) rows.push(collect ? ["Collecting", "You are collecting this order. We will tell you where and when it is ready."] : ["Deliver to", `${o.name}\n${o.address}\n${o.city}`], ["Artwork", o.items.every((i) => i.design) ? "We have the design you made." : o.file_id ? "We have your file." : "Not attached. Reply to this email with your logo or design."]);
  if (!unpaid && kind !== "delivered" && kind !== "cancelled") {
    if (o.expected) rows.push(["Expected delivery", day(o.expected)]);
    if (o.courier_name) rows.push(["Courier", `${o.courier_name}${o.courier_number ? `\nTracking number ${o.courier_number}` : ""}`]);
  }
  const parcel = (kind === "sent" || kind === "details") && o.courier_link;
  return {
    to: [o.email],
    subject: `${o.test ? "[Test] " : ""}${subject}: ${o.id}`,
    intro: [`Hello ${o.name},`, ...(o.test ? ["This is a test order. No money was taken."] : []), ...intro],
    rows: [rows],
    link: unpaid ? ["Pay for this order", payLink(o)] : first && o.key ? ["See your invoice", invoiceLink(o)] : parcel ? ["Follow the parcel", o.courier_link] : ["Track your order", `/track-order?order=${o.id}`],
    outro: [...(first ? [`Follow your order at any time: ${siteUrl()}/track-order?order=${o.id}`] : []), "Questions? Reply to this email.\nThe Package House"],
    replyTo: contact.email || alertsTo()[0],
  };
}

export async function sendCustomerEmails() {
  if (!emailOn()) return;
  // Taking a row and marking it happen in one step, so the same email is not sent by two visits at once.
  const list = await query<{ id: string; order_id: string; kind: CustomerEmail }>(
    `UPDATE customer_emails SET taken = now() WHERE id IN (
       SELECT id FROM customer_emails WHERE sent_at IS NULL AND NOT skipped AND (taken IS NULL OR taken < now() - interval '5 minutes') AND at > now() - interval '3 days'
       ORDER BY id LIMIT 10 FOR UPDATE SKIP LOCKED) RETURNING id, order_id, kind`,
  );
  list.sort((a, b) => Number(a.id) - Number(b.id));
  for (const { id, order_id, kind } of list) {
    const [order] = await query<Order>("SELECT * FROM orders WHERE id = $1", [order_id]);
    if (!order) continue;
    // After a delay the order may have moved on. Old news would only confuse the customer.
    const now = order.status === "cancelled" ? "cancelled" : order.stage;
    const old =
      kind === "pay" ? order.status !== "waiting for payment"
      : kind === "missing" ? order.status !== "payment failed"
      : kind === "details" ? now === "cancelled"
      : kind !== "confirmation" && kind !== now;
    if (old) {
      await query("UPDATE customer_emails SET skipped = true, taken = NULL WHERE id = $1", [id]);
      continue;
    }
    const problem = await sendEmail(build(kind, order));
    if (problem) {
      console.error("Could not send an email to a customer.", problem);
      await query("UPDATE customer_emails SET taken = NULL, problem = $2 WHERE id = $1", [id, problem]);
    } else {
      await query(
        "WITH e AS (UPDATE customer_emails SET taken = NULL, problem = '', sent_at = now() WHERE id = $1 RETURNING order_id) INSERT INTO order_events (order_id, text) SELECT order_id, $2 FROM e",
        [id, `Emailed the customer: ${words[kind].name}`],
      );
    }
  }
}

/** Emails for one order that have not gone out, with the reason if there is one. */
export const unsentEmails = (orderId: string) =>
  query<{ kind: CustomerEmail; problem: string; late: boolean }>(
    "SELECT kind, problem, at < now() - interval '3 days' AS late FROM customer_emails WHERE order_id = $1 AND sent_at IS NULL AND NOT skipped ORDER BY id",
    [orderId],
  );
