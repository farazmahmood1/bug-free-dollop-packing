import "server-only";
import Stripe from "stripe";
import { priceBook } from "@/content/prices";
import { queueEmails } from "./alerts";
import { findOrder, finishPayment } from "./orders";

/**
 * off: no key in .env.local yet. sample: a live key, but the prices are still examples, so we
 * refuse to charge anyone. test: Stripe test mode, no money moves. live: real payments.
 */
export type PaymentMode = "off" | "sample" | "test" | "live";

export function paymentMode(): PaymentMode {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return "off";
  if (/^(sk|rk)_test_/.test(key)) return "test";
  return priceBook.sample ? "sample" : "live";
}

export const canPay = (mode: PaymentMode) => mode === "test" || mode === "live";

export const stripe = () => new Stripe(process.env.STRIPE_SECRET_KEY!.trim());

/**
 * Marks an order as paid or failed. Stripe's message and the customer's return to the site can both
 * call this, in any order and more than once, so an order that is already paid is left alone.
 */
export async function recordPayment(session: Stripe.Checkout.Session, failed = false) {
  const id = session.client_reference_id ?? "";
  const order = await findOrder(id);
  if (!order) throw new Error(`No order ${id} for this payment`);
  if (order.stripe_session && order.stripe_session !== session.id) throw new Error(`${id} belongs to another payment`);
  if (!failed && session.payment_status === "unpaid") return;
  const payment = session.payment_intent;
  const changed = await finishPayment(id, session.id, typeof payment === "string" ? payment : (payment?.id ?? null), !failed);
  if (changed && !failed) queueEmails();
}
