"use client";

import { useSyncExternalStore } from "react";
import { type Item, itemKey, maxItems, readItem } from "./pricing";

/** The cart lives in the visitor's own browser, so it is still there when they come back. */
const KEY = "package-house-cart";
const CLEARED = "package-house-paid-order";
const none: Item[] = [];

let saved: string | null = null;
let items = none;
const listeners = new Set<() => void>();

function read() {
  let text: string | null = null;
  try { text = localStorage.getItem(KEY); } catch {}
  if (text === saved) return items;
  saved = text;
  try {
    const list: unknown = JSON.parse(text ?? "[]");
    items = Array.isArray(list) ? list.map(readItem).filter((i) => i !== null).slice(0, maxItems) : none;
  } catch { items = none; }
  return items;
}

function write(next: Item[]) {
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return false; }
  listeners.forEach((l) => l());
  return true;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

/** The cart, or null until the browser has read it. */
export const useCart = (): Item[] | null => useSyncExternalStore<Item[] | null>(subscribe, read, () => null);

/** Designs that belong to something in the cart. */
export const cartDesigns = () => read().map((i) => i.design).filter((d) => d !== undefined);

/** Adds an item. The same product with the same options goes on one line. Returns a problem, or null. */
export function addToCart(item: Item) {
  const list = [...read()];
  const at = list.findIndex((i) => itemKey(i) === itemKey(item));
  if (at >= 0) {
    const merged = readItem({ ...item, quantity: list[at].quantity + item.quantity });
    if (!merged) return "That is more than you can order online. Ask us for a price.";
    list[at] = merged;
  } else if (list.length >= maxItems) return `The cart holds ${maxItems} different items. Order these first, or ask us for a price.`;
  else list.push(item);
  return write(list) ? null : "Your browser is blocking the cart. Allow this site to store data, then try again.";
}

/** Puts a designed item in the cart, in place of the line it was made from if there is one. */
export function putDesigned(item: Item, replaces?: string) {
  const list = [...read()];
  const at = replaces ? list.findIndex((i) => i.design === replaces) : -1;
  if (at < 0) return addToCart(item);
  list[at] = item;
  return write(list) ? null : "Your browser is blocking the cart. Allow this site to store data, then try again.";
}

export const setQuantity = (key: string, quantity: number) => write(read().map((i) => (itemKey(i) === key ? { ...i, quantity } : i)));
export const removeItem = (key: string) => write(read().filter((i) => itemKey(i) !== key));

/** Empties the cart once for each paid order, so opening the receipt again leaves a new cart alone. */
export function clearAfter(order: string) {
  try {
    if (localStorage.getItem(CLEARED) === order) return;
    localStorage.setItem(CLEARED, order);
  } catch {}
  write([]);
}
