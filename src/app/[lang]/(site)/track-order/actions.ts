"use server";

import { priceBook } from "@/content/prices";
import { stages } from "@/content/tracking";
import { findOrder, type Order, type OrderStatus } from "@/lib/orders";
import { describe } from "@/lib/pricing";

/** Only what the page shows. The address, phone number and notes never leave the server. */
export type Tracked = {
  id: string;
  placed: string;
  status: OrderStatus;
  /** Position in the list of stages. */
  stage: number;
  test: boolean;
  city: string;
  total: number;
  received: number;
  pickup: boolean;
  items: { name: string; quantity: number; details: string }[];
  expected: string;
  courier: { name: string; number: string; link: string } | null;
};

export type TrackState = { order?: Tracked; message?: string; errors?: { order?: string; email?: string } };

export async function trackOrder(_previous: TrackState, data: FormData): Promise<TrackState> {
  const text = (name: string) => {
    const value = data.get(name);
    return typeof value === "string" ? value.trim().slice(0, 200) : "";
  };
  // Accepts "ph-abcd 2345" and "ABCD2345" as well as the exact number.
  const code = text("order").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^PH(?=.{8}$)/, "");
  const email = text("email").toLowerCase();
  const errors: TrackState["errors"] = {};
  if (!code) errors.order = "Enter your order number.";
  else if (code.length !== 8) errors.order = "Enter the full number, such as PH-ABCD2345.";
  if (!email) errors.email = "Enter your email.";
  if (errors.order || errors.email) return { errors };

  let order: Order | null;
  try {
    order = await findOrder(`PH-${code}`);
  } catch (error) {
    console.error("Could not read an order", error);
    return { message: "We could not check your order just now. Please try again, or contact us." };
  }
  // The same answer for both, so nobody can find out which order numbers exist.
  if (!order || order.email.toLowerCase() !== email) return { message: "We could not find an order with that number and email. Check both and try again." };

  return {
    order: {
      id: order.id,
      placed: order.at.toISOString(),
      status: order.status,
      stage: Math.max(0, stages.findIndex((s) => s.id === order.stage)),
      test: order.test,
      city: order.city,
      total: order.total,
      received: order.received,
      pickup: order.area === priceBook.delivery.find((d) => d.id === "pickup")?.name,
      items: order.items.map((i) => ({ name: i.name, quantity: i.quantity, details: describe(i) })),
      expected: order.expected,
      courier: order.courier_name ? { name: order.courier_name, number: order.courier_number, link: order.courier_link } : null,
    },
  };
}
