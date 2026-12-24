import "server-only";
import { randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { StageId } from "@/content/tracking";
import { query } from "./db";
import { dropDesigns } from "./designs";
import type { Method } from "./payments";
import type { Item, Plan } from "./pricing";

/** Emails a customer can get. They wait in the customer_emails table until they are sent. */
export type CustomerEmail = "confirmation" | Exclude<StageId, "artwork"> | "cancelled" | "details" | "pay" | "missing";

/** "checking payment" means the customer says they have sent a transfer, and someone here has to look for it. */
export type OrderStatus = "waiting for payment" | "checking payment" | "paid" | "payment failed" | "cancelled";

export type Order = {
  id: string;
  at: Date;
  status: OrderStatus;
  /** How far a paid order has got. See src/content/tracking.ts. */
  stage: StageId;
  /** True when it was made with Stripe test keys, so no money was taken. */
  test: boolean;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  notes: string;
  items: (Item & { name: string; each: number; setup: number; total: number })[];
  delivery: number;
  total: number;
  file_id: string | null;
  file_name?: string | null;
  paid_at: Date | null;
  stripe_session: string | null;
  stripe_payment: string | null;
  method: Method;
  plan: Plan;
  /** What is paid before we start, and what has come in so far, in rupees. */
  due: number;
  received: number;
  /** Taken off for a business account. */
  discount: number;
  rush: boolean;
  /** Secret part of the customer's payment and invoice links. */
  key: string;
  /** Transaction ID of a JazzCash or Easypaisa transfer. */
  reference: string;
  invoice: number | null;
  /** Expected delivery, like 2027-01-15, or empty. */
  expected: string;
  courier_name: string;
  courier_number: string;
  courier_link: string;
};

export type NewOrder = Pick<Order, "id" | "test" | "name" | "email" | "phone" | "address" | "city" | "area" | "notes" | "items" | "delivery" | "total" | "file_id" | "method" | "plan" | "due" | "discount" | "rush" | "key">;

// No 0, O, 1 or I, which are easy to mix up on the phone.
const letters = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const newOrderId = () => `PH-${Array.from({ length: 8 }, () => letters[randomInt(letters.length)]).join("")}`;

export const newKey = () => randomBytes(18).toString("base64url");

export async function createOrder(o: NewOrder) {
  await query(
    `WITH o AS (
       INSERT INTO orders (id, status, test, name, email, phone, address, city, area, notes, items, delivery, total, file_id, method, plan, due, discount, rush, key)
       VALUES ($1, 'waiting for payment', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19) RETURNING id, method
     ), e AS (
       INSERT INTO customer_emails (order_id, kind) SELECT id, 'pay' FROM o WHERE method <> 'card'
     ) INSERT INTO order_events (order_id, text) SELECT id, 'Order placed' FROM o`,
    [o.id, o.test, o.name, o.email, o.phone, o.address, o.city, o.area, o.notes, JSON.stringify(o.items), o.delivery, o.total, o.file_id, o.method, o.plan, o.due, o.discount, o.rush, o.key],
  );
}

/** For the customer's own links, which hold the order's secret key. */
export async function openOrder(id: unknown, key: unknown) {
  if (typeof id !== "string" || typeof key !== "string" || key.length < 20) return null;
  const order = await findOrder(id);
  if (!order?.key) return null;
  const [a, b] = [Buffer.from(order.key), Buffer.from(key)];
  return a.length === b.length && timingSafeEqual(a, b) ? order : null;
}

/** The customer says a transfer has been sent. The owner gets an alert and checks it. */
export async function claimTransfer(id: string, reference: string) {
  const rows = await query(
    `WITH o AS (
       UPDATE orders SET status = 'checking payment', reference = $2, alerted_at = NULL
       WHERE id = $1 AND method <> 'card' AND status IN ('waiting for payment', 'payment failed') RETURNING id
     ) INSERT INTO order_events (order_id, text) SELECT id, $3 FROM o RETURNING id`,
    [id, reference, `Customer sent transaction ID ${reference}`],
  );
  return rows.length > 0;
}

/** The owner has looked for a transfer. Only orders that are not paid by card can be settled by hand. */
export async function settleTransfer(id: string, arrived: boolean) {
  const rows = await query(
    `WITH o AS (
       UPDATE orders SET status = $2, paid_at = CASE WHEN $3 THEN now() END, received = CASE WHEN $3 THEN due ELSE 0 END,
         invoice = CASE WHEN $3 THEN coalesce(invoice, nextval('invoice_numbers')::int) ELSE invoice END
       WHERE id = $1 AND method <> 'card' AND status IN ('waiting for payment', 'checking payment', 'payment failed') AND status <> $2 RETURNING id
     ), e AS (
       INSERT INTO customer_emails (order_id, kind) SELECT id, $4 FROM o
     ) INSERT INTO order_events (order_id, text) SELECT id, $5 FROM o RETURNING id`,
    [id, arrived ? "paid" : "payment failed", arrived, arrived ? "confirmation" : "missing", arrived ? "Transfer received" : "Transfer not found"],
  );
  return rows.length > 0;
}

/** The rest of an order that was started with an advance. */
export async function collectRest(id: string) {
  const rows = await query(
    `WITH o AS (UPDATE orders SET received = total WHERE id = $1 AND status = 'paid' AND received < total RETURNING id)
     INSERT INTO order_events (order_id, text) SELECT id, 'Rest of the payment received' FROM o RETURNING id`,
    [id],
  );
  return rows.length > 0;
}

/** Other orders that gave the same transaction ID, which should never happen. */
export const sameReference = (o: Pick<Order, "id" | "reference">) =>
  o.reference ? query<{ id: string }>("SELECT id FROM orders WHERE reference = $2 AND id <> $1 LIMIT 5", [o.id, o.reference]) : Promise.resolve([]);

export const setSession = (id: string, session: string) => query("UPDATE orders SET stripe_session = $2 WHERE id = $1", [id, session]);

export async function findOrder(id: string): Promise<Order | null> {
  const [row] = await query<Order>("SELECT o.*, f.name AS file_name FROM orders o LEFT JOIN files f ON f.id = o.file_id WHERE o.id = $1", [id]);
  return row ?? null;
}

/** Records the result of a payment. Returns false, and does nothing, if the order is already paid or cancelled. */
export async function finishPayment(id: string, session: string, payment: string | null, paid: boolean) {
  const rows = await query(
    `WITH o AS (
       UPDATE orders SET status = $2, stripe_session = $3, stripe_payment = $4, paid_at = CASE WHEN $2 = 'paid' THEN now() END,
         received = CASE WHEN $2 = 'paid' THEN due ELSE 0 END, invoice = CASE WHEN $2 = 'paid' THEN coalesce(invoice, nextval('invoice_numbers')::int) ELSE invoice END
       WHERE id = $1 AND status IN ('waiting for payment', 'payment failed') AND status <> $2 RETURNING id
     ), e AS (
       INSERT INTO customer_emails (order_id, kind) SELECT id, 'confirmation' FROM o WHERE $2 = 'paid'
     ) INSERT INTO order_events (order_id, text) SELECT id, $5 FROM o RETURNING id`,
    [id, paid ? "paid" : "payment failed", session, payment, paid ? "Payment received" : "Payment failed"],
  );
  return rows.length > 0;
}

/** The orders of a signed-in business. Its email was checked with a code, so these are its own. */
export const ordersOf = (email: string) => query<Order>("SELECT * FROM orders WHERE lower(email) = $1 ORDER BY at DESC LIMIT 50", [email]);

/* ---------- Admin ---------- */

export const orderPageSize = 25;

/** `show` is a stage, "checking", "unpaid", "cancelled", or empty for everything. */
export const listOrders = (show: string, search: string, page: number) =>
  query<Order>(
    `SELECT * FROM orders WHERE
       CASE $1 WHEN '' THEN true WHEN 'unpaid' THEN status IN ('waiting for payment', 'payment failed') WHEN 'checking' THEN status = 'checking payment' WHEN 'cancelled' THEN status = 'cancelled' ELSE status = 'paid' AND stage = $1 END
       AND ($2 = '' OR position(lower($2) IN lower(concat_ws(' ', id, name, email, phone, city))) > 0)
     ORDER BY at DESC, id LIMIT $3 OFFSET $4`,
    [show, search, orderPageSize + 1, (page - 1) * orderPageSize],
  );

/** How many orders are in each group, and how many messages are not dealt with. */
export async function counts() {
  const rows = await query<{ key: string; n: number }>(
    `SELECT CASE WHEN status = 'paid' THEN stage WHEN status = 'cancelled' THEN 'cancelled' WHEN status = 'checking payment' THEN 'checking' ELSE 'unpaid' END AS key, count(*)::int AS n FROM orders GROUP BY 1
     UNION ALL SELECT 'messages', count(*)::int FROM messages WHERE NOT done`,
  );
  return Object.fromEntries(rows.map((r) => [r.key, r.n])) as Record<string, number | undefined>;
}

export const listEvents = (id: string) => query<{ id: string; at: Date; text: string }>("SELECT id, at, text FROM order_events WHERE order_id = $1 ORDER BY id DESC", [id]);

export type Progress = Pick<Order, "stage" | "expected" | "courier_name" | "courier_number" | "courier_link"> & { cancelled: boolean };

/** Only paid orders can move on. A cancelled order can be put back by choosing a step. */
export async function updateProgress(id: string, p: Progress, note: string, email: CustomerEmail | null) {
  const rows = await query(
    `WITH o AS (
       UPDATE orders SET status = $2, stage = $3, expected = $4, courier_name = $5, courier_number = $6, courier_link = $7
       WHERE id = $1 AND status IN ('paid', 'cancelled') RETURNING id
     ), e AS (
       INSERT INTO customer_emails (order_id, kind) SELECT id, $9::text FROM o WHERE $9::text IS NOT NULL
     ) INSERT INTO order_events (order_id, text) SELECT id, $8 FROM o RETURNING id`,
    [id, p.cancelled ? "cancelled" : "paid", p.stage, p.expected, p.courier_name, p.courier_number, p.courier_link, note, email],
  );
  return rows.length > 0;
}

/** Stripe's payment page stays open for a day, so an unpaid order can only be deleted after that. */
export async function deleteUnpaid(id: string) {
  const [row] = await query<{ file_id: string | null; items: Order["items"] }>(
    "DELETE FROM orders WHERE id = $1 AND status IN ('waiting for payment', 'payment failed') AND at < now() - interval '25 hours' RETURNING file_id, items",
    [id],
  );
  if (row?.file_id) await query("DELETE FROM files WHERE id = $1", [row.file_id]);
  if (row) await dropDesigns(row.items.map((i) => i.design).filter((d) => d !== undefined));
  return Boolean(row);
}
