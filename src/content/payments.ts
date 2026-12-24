/** Ways to pay, as customers see them. The JazzCash and Easypaisa accounts are set in .env.local. */
export type Method = "card" | "jazzcash" | "easypaisa";

export const methodNames: Record<Method, string> = { card: "Card", jazzcash: "JazzCash", easypaisa: "Easypaisa" };
export const methodTexts: Record<Method, string> = {
  card: "Visa or Mastercard, on Stripe's secure page",
  jazzcash: "Send it from your JazzCash app",
  easypaisa: "Send it from your Easypaisa app",
};
