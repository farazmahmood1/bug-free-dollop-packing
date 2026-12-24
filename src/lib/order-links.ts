import type { Order } from "./orders";

/** Private pages for one order. The key in the address is what lets the customer open them. */
type Linked = Pick<Order, "id" | "key">;
export const payLink = (o: Linked) => `/checkout/pay?order=${o.id}&key=${o.key}`;
export const invoiceLink = (o: Linked) => `/invoice/${o.id}?key=${o.key}`;
