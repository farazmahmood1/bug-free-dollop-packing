"use client";

import type { Item } from "@/lib/pricing";
import { loadDesign, loadFile } from "./store";

/** Designs already sent from this page, so trying again after a typing mistake does not send them twice. */
const sent = new Map<string, string>();

async function post(body: BodyInit, json = false): Promise<{ id?: string }> {
  const r = await fetch("/api/designs", { method: "POST", body, headers: json ? { "content-type": "application/json" } : undefined });
  const answer = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(answer.message ?? "We could not send your design. Check your connection and try again.");
  return answer;
}

/** Sends every design in the cart and returns the cart with the ids the shop knows them by. */
export async function sendDesigns(cart: Item[]): Promise<Item[]> {
  return Promise.all(cart.map(async (item) => {
    if (!item.design) return item;
    const done = sent.get(item.design);
    if (done) return { ...item, design: done };
    const saved = await loadDesign(item.design).catch(() => null);
    if (!saved) throw new Error("One of your designs is no longer in this browser. Go back to the cart and design that box again.");
    const { id } = await post(JSON.stringify(saved.doc), true);
    for (const asset of saved.doc.assets) {
      const file = await loadFile(asset.id);
      if (!file) throw new Error("A picture in one of your designs is missing. Go back to the cart, open the design and add it again.");
      const data = new FormData();
      data.set("design", id!); data.set("asset", asset.id); data.set("file", file, asset.name);
      await post(data);
    }
    sent.set(item.design, id!);
    return { ...item, design: id! };
  }));
}
