"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { isLang, localLink } from "@/lib/lang";
import { fileProblem } from "@/content/forms";
import { priceBook } from "@/content/prices";
import { designsReady } from "@/lib/designs";
import { currentAccount } from "@/lib/account";
import { queueEmails } from "@/lib/alerts";
import { payLink } from "@/lib/order-links";
import { claimTransfer, createOrder, newKey, newOrderId, type NewOrder, openOrder, setSession } from "@/lib/orders";
import { available } from "@/lib/payments";
import { advancePercent, cartTotal, describe, discountOn, dueNow, maxItems, number, type Plan, priceOf, productOf, readItem } from "@/lib/pricing";
import { siteUrl } from "@/lib/site-url";
import { stripe } from "@/lib/stripe";
import { saveUpload } from "@/lib/submissions";

export type CheckoutState = { message?: string; errors?: Partial<Record<string, string>> };

const required = {
  name: ["Enter your name.", 100],
  email: ["Enter your email.", 150],
  phone: ["Enter your phone number.", 20],
  address: ["Enter the delivery address.", 300],
  city: ["Enter the city.", 80],
} as const;

export async function startCheckout(_previous: CheckoutState, data: FormData): Promise<CheckoutState> {
  const page = data.get("lang"), lang = isLang(page) ? page : "en";
  const text = (name: string) => {
    const value = data.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  // Hidden field that people never see. Only automated spam fills it in.
  if (text("website")) return { message: "Something went wrong. Please try again." };

  const methods = available();
  if (!methods.length) return { message: "Online payment is not available yet. Please contact us to place this order." };

  const errors: Record<string, string> = {};
  const method = methods.find((m) => m.id === text("method"));
  if (!method) errors.method = "Choose how to pay.";
  const plan = text("plan") as Plan;
  if (plan !== "full" && plan !== "advance") errors.plan = "Choose how much to pay now.";
  const area = priceBook.delivery.find((d) => d.id === text("area"));
  if (!area) errors.area = "Choose how to get your order.";
  const pickup = area?.id === "pickup";
  const customer = { name: "", email: "", phone: "", address: "", city: "" };
  for (const field of Object.keys(required) as (keyof typeof required)[]) {
    if (pickup && (field === "address" || field === "city")) { customer[field] = field === "city" ? "Pickup" : "Collected by the customer"; continue; }
    const [message, longest] = required[field];
    const value = text(field);
    if (!value) errors[field] = message;
    else if (value.length > longest) errors[field] = `Use ${longest} characters or fewer.`;
    customer[field] = value;
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(customer.email)) errors.email = "Enter a full email address, such as name@example.com.";
  if (!errors.phone && !/^\+?[\d\s()-]{7,20}$/.test(customer.phone)) errors.phone = "Enter a phone number using digits only.";
  const notes = text("notes");
  if (notes.length > 500) errors.notes = "Use 500 characters or fewer.";
  if (data.get("terms") !== "on") errors.terms = "Tick this box to continue.";
  const picked = data.get("file");
  const artwork = picked instanceof File && picked.size > 0 ? picked : undefined;
  const wrongFile = artwork && fileProblem(artwork);
  if (wrongFile) errors.file = wrongFile;
  if (Object.keys(errors).length || !area || !method) return { message: "Check the highlighted fields.", errors };

  // The browser only says what is in the cart. Prices are always worked out here.
  let raw: unknown;
  try { raw = JSON.parse(text("cart")); } catch {}
  const items = Array.isArray(raw) && raw.length <= maxItems ? raw.map(readItem) : [];
  if (!items.length || !items.every((i) => i !== null)) return { message: "Something in your cart has changed. Go back to the cart and check it." };

  let account: Awaited<ReturnType<typeof currentAccount>>;
  try { account = await currentAccount(); } catch (error) {
    console.error("Could not read a business account", error);
    return { message: "Something went wrong and you have not been charged. Please try again." };
  }
  // The portal finds a business's orders by its email, so a signed-in customer always orders with that one.
  if (account) customer.email = account.email;
  const discount = account ? discountOn(cartTotal(items), account.discount) : 0;
  const total = cartTotal(items) - discount + area.fee;
  if (text("total") !== String(total)) return { message: "Our prices have changed since you opened this page. Refresh it to see the new total." };

  let url: string | null = null;
  try {
    if (!(await designsReady(items.map((i) => i.design).filter((d) => d !== undefined)))) return { message: "Your design did not reach us. Refresh this page and try again." };
    const order: NewOrder = {
      id: newOrderId(),
      key: newKey(),
      test: method.test,
      method: method.id,
      plan,
      due: dueNow(total, plan),
      discount,
      rush: data.get("rush") === "on",
      ...customer,
      area: area.name,
      notes,
      items: items.map((i) => {
        const { each, setup, total } = priceOf(i);
        return { ...i, name: productOf(i).name, each, setup, total };
      }),
      delivery: area.fee,
      total,
      file_id: artwork ? await saveUpload(artwork) : null,
    };
    await createOrder(order);

    if (order.method !== "card") {
      queueEmails();
      url = payLink(order);
    } else {
    // Also kept with the payment, so an order can be read in the Stripe dashboard.
    const metadata = { order: order.id, name: customer.name, phone: customer.phone, address: customer.address, city: customer.city, area: area.name, notes };
    const line = (name: string, rupees: number, description?: string) => ({
      quantity: 1,
      // Stripe counts in paisa.
      price_data: { currency: "pkr", unit_amount: rupees * 100, product_data: { name, description } },
    });
    const session = await stripe().checkout.sessions.create(
      {
        mode: "payment",
        allowed_payment_method_types: ["card"],
        client_reference_id: order.id,
        customer_email: customer.email,
        // An advance or a discount cannot be split over the items, so those orders show as one line.
        line_items: plan === "advance" || discount
          ? [line(`Order ${order.id}${plan === "advance" ? `, ${advancePercent}% advance` : ""}`, order.due, order.items.map((i) => `${number(i.quantity)} x ${i.name}`).join(", ").slice(0, 500))]
          : [
            ...order.items.map((i) => line(`${i.name}, ${number(i.quantity)} pieces`, i.total, `${describe(i)}. Includes one-time setup.`)),
            ...(area.fee ? [line(area.name, area.fee)] : []),
          ],
        metadata,
        payment_intent_data: { metadata, description: `The Package House order ${order.id}` },
        success_url: `${siteUrl()}${localLink(lang, "/checkout/success")}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl()}${localLink(lang, "/checkout")}?payment=cancelled`,
      },
      { idempotencyKey: order.id },
    );
    await setSession(order.id, session.id);
    url = session.url;
    }
  } catch (error) {
    console.error("Could not start a payment", error);
  }
  if (!url) return { message: "We could not open the payment page. You have not been charged. Please try again." };
  redirect(localLink(lang, url));
}

export type TransferState = { message?: string };

/** The customer has sent a JazzCash or Easypaisa transfer and gives its transaction ID. */
export async function claimAction(_previous: TransferState, data: FormData): Promise<TransferState> {
  const reference = String(data.get("reference") ?? "").replace(/\s/g, "").toUpperCase();
  if (!/^[A-Z0-9-]{6,40}$/.test(reference)) return { message: "Enter the transaction ID from your app. It is a long number, usually 11 or 12 digits." };
  try {
    const order = await openOrder(data.get("id"), data.get("key"));
    if (!order || !(await claimTransfer(order.id, reference))) return { message: "This order is no longer waiting for a payment. Refresh the page to see where it is." };
  } catch (error) {
    console.error("Could not save a transaction ID", error);
    return { message: "We could not save that just now. Please try again." };
  }
  queueEmails();
  refresh();
  return {};
}
