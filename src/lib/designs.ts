import "server-only";
import { randomUUID } from "node:crypto";
import { query } from "./db";
import { type Doc, readDoc } from "./design";
import { isId, type Item, readItem } from "./pricing";

/** Designs made in the box editor. A design is sent when someone goes to pay, first the layout and then its files. */
const inAnOrder = "EXISTS (SELECT 1 FROM orders o, jsonb_array_elements(o.items) i WHERE i->>'design' = d.id::text)";

export async function createDesign(raw: unknown): Promise<string | null> {
  const doc = readDoc(raw);
  if (!doc) return null;
  // Clears out designs that never became an order. Their files go with them.
  await query(`DELETE FROM designs d WHERE at < now() - interval '2 days' AND NOT ${inAnOrder}`);
  const id = randomUUID();
  await query("INSERT INTO designs (id, doc) VALUES ($1, $2)", [id, JSON.stringify(doc)]);
  return id;
}

/** Adds one of the files a design is waiting for. Returns false if it is not waiting for it. */
export async function addDesignFile(design: string, asset: string, file: File) {
  if (!isId(design)) return false;
  const rows = await query(
    `INSERT INTO files (id, name, bytes, design, asset)
     SELECT $1, a->>'name', $4, d.id, $3 FROM designs d, jsonb_array_elements(d.doc->'assets') a
     WHERE d.id = $2 AND a->>'id' = $3 AND d.at > now() - interval '1 hour'
     ON CONFLICT (design, asset) DO NOTHING RETURNING id`,
    [randomUUID(), design, asset, Buffer.from(await file.arrayBuffer())],
  );
  return rows.length > 0;
}

/** True if every design is here with all of its files. */
export async function designsReady(ids: string[]) {
  if (!ids.length) return true;
  const rows = await query(
    `SELECT d.id FROM designs d WHERE d.id = ANY($1::uuid[])
     AND jsonb_array_length(d.doc->'assets') = (SELECT count(*) FROM files f WHERE f.design = d.id)`,
    [ids],
  );
  return rows.length === new Set(ids).size;
}

/** Deletes designs that no order uses. */
export const dropDesigns = (ids: string[]) => query(`DELETE FROM designs d WHERE d.id = ANY($1::uuid[]) AND NOT ${inAnOrder}`, [ids]);

export type OrderedDesign = { order: string; item: Item; name: string; doc: Doc; files: Record<string, string> };
export async function findDesign(id: string): Promise<OrderedDesign | null> {
  if (!isId(id)) return null;
  const [row] = await query<{ order: string; item: Item & { name: string }; doc: unknown; files: Record<string, string> | null }>(
    `SELECT o.id AS "order", i AS item, d.doc, (SELECT jsonb_object_agg(f.asset, f.id) FROM files f WHERE f.design = d.id) AS files
     FROM designs d, orders o, jsonb_array_elements(o.items) i WHERE d.id = $1 AND i->>'design' = d.id::text ORDER BY o.at DESC LIMIT 1`,
    [id],
  );
  const doc = readDoc(row?.doc), item = readItem(row?.item);
  return doc && item ? { order: row.order, item, name: row.item.name, doc, files: row.files ?? {} } : null;
}
