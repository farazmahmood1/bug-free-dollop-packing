import "server-only";
import { type Method, methodNames } from "@/content/payments";
import { priceBook } from "@/content/prices";
import { canPay, paymentMode } from "./stripe";

export type { Method };

/**
 * JazzCash and Easypaisa work by transfer: the customer sends the money to your account, types the
 * transaction ID, and you confirm it on the admin page. Put the accounts in .env.local.
 */
const setting = (name: string) => process.env[name]?.trim() ?? "";
export type Wallet = { name: string; number: string };
export function wallet(method: Method): Wallet | null {
  if (method === "card") return null;
  const [name, number] = [setting(`${method.toUpperCase()}_NAME`), setting(`${method.toUpperCase()}_NUMBER`)];
  return name && number ? { name, number } : null;
}

export type Available = { id: Method; name: string; /** No real money: Stripe test keys, or example prices while developing. */ test: boolean };

/** The ways to pay that are set up right now. Nobody can send real money while the prices are examples. */
export function available(): Available[] {
  const mode = paymentMode();
  const list: Available[] = [];
  if (canPay(mode)) list.push({ id: "card", name: methodNames.card, test: mode === "test" });
  if (!priceBook.sample || process.env.NODE_ENV === "development")
    for (const id of ["jazzcash", "easypaisa"] as const) if (wallet(id)) list.push({ id, name: methodNames[id], test: priceBook.sample });
  return list;
}
