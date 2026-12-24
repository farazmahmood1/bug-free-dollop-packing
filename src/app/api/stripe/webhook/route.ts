import type Stripe from "stripe";
import { recordPayment, stripe } from "@/lib/stripe";

/**
 * Stripe calls this after a payment, even if the customer closes the page before returning here.
 * Set it up in Stripe under Developers, Webhooks, and put its signing secret in STRIPE_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret || !process.env.STRIPE_SECRET_KEY) return new Response("Payments are not set up", { status: 503 });

  let event: Stripe.Event;
  try {
    // The signature covers the exact text Stripe sent, so read it before parsing.
    event = await stripe().webhooks.constructEventAsync(await request.text(), request.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") await recordPayment(event.data.object);
    if (event.type === "checkout.session.async_payment_failed") await recordPayment(event.data.object, true);
  } catch (error) {
    // An error answer makes Stripe try again later.
    console.error("Could not record a payment", error);
    return new Response("Could not record the payment", { status: 500 });
  }
  return new Response("OK");
}
