"use client";

import { useEffect, useState } from "react";
import { cartDesigns } from "@/lib/cart";
import { type Doc, newDoc, readDoc } from "@/lib/design";
import { type Item, isId, readItem } from "@/lib/pricing";

/** Designs and pictures are kept in the visitor's own browser until they order. */
export type Saved = {
  id: string;
  item: Item;
  doc: Doc;
  at: number;
  /** A small picture for the cart. */
  thumb?: string;
  /** Set on the copy that belongs to a cart line. That copy never changes. */
  inCart?: boolean;
  /** The cart line that this draft takes the place of. */
  replaces?: string;
};

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("package-house-designs", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("designs", { keyPath: "id" }); r.result.createObjectStore("files"); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });

async function run<T>(store: "designs" | "files", mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const t = db.transaction(store, mode);
      const r = work(t.objectStore(store));
      t.oncomplete = () => resolve(r.result);
      t.onerror = t.onabort = () => reject(t.error);
    });
  } finally { db.close(); }
}

export const newId = () => {
  // randomUUID only exists on secure pages, so make one the long way when testing on a phone over plain http.
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const h = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

export const saveDesign = (d: Saved) => run("designs", "readwrite", (s) => s.put(d));
export const saveFile = (id: string, file: Blob) => run("files", "readwrite", (s) => s.put(file, id));
export const loadFile = (id: string) => run<Blob | undefined>("files", "readonly", (s) => s.get(id));

export async function loadDesign(id: string): Promise<Saved | null> {
  if (!isId(id)) return null;
  const raw = await run<Saved | undefined>("designs", "readonly", (s) => s.get(id));
  if (!raw) return null;
  const item = readItem(raw.item), doc = readDoc(raw.doc);
  return item && doc ? { ...raw, item, doc } : null;
}

/** Clears out designs nobody has touched for 60 days unless they are in the cart, and pictures that no design uses any more. */
export async function tidy() {
  const all = await run<Saved[]>("designs", "readonly", (s) => s.getAll());
  const kept = cartDesigns();
  const old = all.filter((d) => !kept.includes(d.id) && d.at < Date.now() - 60 * 86_400_000);
  for (const d of old) await run("designs", "readwrite", (s) => s.delete(d.id));
  const used = new Set(all.filter((d) => !old.includes(d)).flatMap((d) => (d.doc.assets ?? []).map((a) => a.id)));
  for (const key of await run("files", "readonly", (s) => s.getAllKeys())) if (!used.has(String(key))) await run("files", "readwrite", (s) => s.delete(key));
}

/** The saved design for a cart line, or undefined while it loads. */
export function useSaved(id: string | undefined) {
  const [saved, setSaved] = useState<{ id: string; design: Saved | null }>();
  useEffect(() => {
    if (!id) return;
    let live = true;
    loadDesign(id).catch(() => null).then((design) => live && setSaved({ id, design }));
    return () => { live = false; };
  }, [id]);
  return saved && saved.id === id ? saved.design : undefined;
}

export const emptyDraft = (item: Item): Saved => ({ id: newId(), item, doc: newDoc(), at: Date.now() });
